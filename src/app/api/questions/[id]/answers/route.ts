/**
 * Answers API routes for specific questions
 * Handles CRUD operations for answers to questions
 */

import { NextRequest, NextResponse } from 'next/server';
import { getMany, getOne, executeQuery } from '@/lib/database';
import type { Answer, ApiResponse } from '@/types';

/**
 * Get answers for a specific question
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const questionId = parseInt(id);
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '10');

    const answers = await getMany(
      `SELECT a.*, u.username, u.display_name, u.isAnonymous,
              COUNT(r.id) as replies_count
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN replies r ON a.id = r.answer_id
       WHERE a.question_id = ?
       GROUP BY a.id
       ORDER BY a.created_at ASC
       LIMIT ?`,
      [questionId, limit]
    );

    const response: ApiResponse<Answer[]> = {
      success: true,
      data: answers
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching answers:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch answers' },
      { status: 500 }
    );
  }
}

/**
 * Create a new answer for a question
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const questionId = parseInt(id);
    const { text, userId, mediaType, mediaFileId, mediaJson } = await request.json();

    if (!text || !userId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (text.length < 1) {
      return NextResponse.json(
        { success: false, error: 'Answer cannot be empty' },
        { status: 400 }
      );
    }

    if (text.length > 2000) {
      return NextResponse.json(
        { success: false, error: 'Answer must be less than 2000 characters' },
        { status: 400 }
      );
    }

    // Create answer
    const result = await executeQuery(
      `INSERT INTO answers (question_id, user_id, text, media_type, media_file_id, media_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        questionId,
        userId,
        text.trim(),
        mediaType || null,
        mediaFileId || null,
        mediaJson ? JSON.stringify(mediaJson) : null
      ]
    );

    // Get the created answer with user info
    const answer = await getOne(
      `SELECT a.*, u.username, u.display_name, u.isAnonymous
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       WHERE a.id = ?`,
      [(result as any).insertId]
    );

    // Award points for answering (from bot logic)
    await executeQuery(
      'UPDATE users SET total_points = COALESCE(total_points, 0) + 10 WHERE id = ?',
      [userId]
    );

    const response: ApiResponse<Answer> = {
      success: true,
      data: answer
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error creating answer:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create answer' },
      { status: 500 }
    );
  }
}
