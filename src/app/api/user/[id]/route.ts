/**
 * User profile API routes
 * Handles user profile operations
 */

import { NextRequest, NextResponse } from 'next/server';
import { getOne, getMany, executeQuery } from '@/lib/database';
import type { User, ApiResponse } from '@/types';

/**
 * Get user profile with statistics
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id);

    // Get user basic info
    const user = await getOne(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Get user statistics
    const stats = await getOne(
      `SELECT 
        COUNT(DISTINCT q.id) as questions_count,
        COUNT(DISTINCT a.id) as answers_count,
        COUNT(DISTINCT r.id) as replies_count,
        COALESCE(u.total_points, 0) as total_points
       FROM users u
       LEFT JOIN questions q ON u.id = q.user_id
       LEFT JOIN answers a ON u.id = a.user_id
       LEFT JOIN replies r ON u.id = r.user_id
       WHERE u.id = ?
       GROUP BY u.id`,
      [userId]
    );

    // Get user's active badge
    const activeBadge = await getOne(
      `SELECT b.name, b.emoji, b.description, b.rarity
       FROM user_badges ub
       JOIN badges b ON ub.badge_id = b.id
       WHERE ub.user_id = ? AND ub.is_active = 1`,
      [userId]
    );

    // Get recent questions
    const recentQuestions = await getMany(
      `SELECT id, text, category, created_at,
              (SELECT COUNT(*) FROM answers WHERE question_id = q.id) as answers_count
       FROM questions q
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT 5`,
      [userId]
    );

    // Get recent answers
    const recentAnswers = await getMany(
      `SELECT a.id, a.text, a.created_at, q.text as question_text, q.id as question_id
       FROM answers a
       JOIN questions q ON a.question_id = q.id
       WHERE a.user_id = ?
       ORDER BY a.created_at DESC
       LIMIT 5`,
      [userId]
    );

    const response: ApiResponse<{
      user: User;
      stats: any;
      activeBadge?: any;
      recentQuestions: any[];
      recentAnswers: any[];
    }> = {
      success: true,
      data: {
        user,
        stats: stats || { questions_count: 0, answers_count: 0, replies_count: 0, total_points: 0 },
        activeBadge,
        recentQuestions,
        recentAnswers
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching user profile:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch user profile' },
      { status: 500 }
    );
  }
}

/**
 * Update user profile
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id);
    const { displayName, isAnonymous } = await request.json();

    const updates: string[] = [];
    const values: any[] = [];

    if (displayName !== undefined) {
      if (displayName && displayName.length > 50) {
        return NextResponse.json(
          { success: false, error: 'Display name must be less than 50 characters' },
          { status: 400 }
        );
      }
      updates.push('display_name = ?');
      values.push(displayName);
    }

    if (isAnonymous !== undefined) {
      updates.push('isAnonymous = ?');
      values.push(isAnonymous);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields to update' },
        { status: 400 }
      );
    }

    values.push(userId);

    await executeQuery(
      `UPDATE users SET ${updates.join(', ')}, updated_at = NOW() WHERE id = ?`,
      values
    );

    // Get updated user
    const user = await getOne(
      'SELECT * FROM users WHERE id = ?',
      [userId]
    );

    const response: ApiResponse<User> = {
      success: true,
      data: user
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error updating user profile:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update user profile' },
      { status: 500 }
    );
  }
}
