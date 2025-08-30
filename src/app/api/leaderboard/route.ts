/**
 * Leaderboard API route
 * Provides leaderboard data for different time periods
 */

import { NextRequest, NextResponse } from 'next/server';
import { getMany, getOne } from '@/lib/database';
import type { LeaderboardEntry, ApiResponse } from '@/types';

/**
 * Get leaderboard data
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'all_time'; // weekly, monthly, all_time
    const limit = parseInt(searchParams.get('limit') || '10');
    const userId = searchParams.get('userId'); // To get user's position

    let dateCondition = '';
    const params: any[] = [];

    // Add date filtering based on period
    switch (period) {
      case 'weekly':
        dateCondition = 'AND u.created_at >= DATE_SUB(NOW(), INTERVAL 1 WEEK)';
        break;
      case 'monthly':
        dateCondition = 'AND u.created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)';
        break;
      case 'all_time':
      default:
        // No date condition for all time
        break;
    }

    // Get leaderboard data
    const leaderboardQuery = `
      SELECT 
        u.id as user_id,
        u.username,
        u.display_name,
        u.isAnonymous,
        COALESCE(u.total_points, 0) as total_points,
        COUNT(DISTINCT q.id) as questions_count,
        COUNT(DISTINCT a.id) as answers_count,
        ROW_NUMBER() OVER (ORDER BY COALESCE(u.total_points, 0) DESC) as rank
      FROM users u
      LEFT JOIN questions q ON u.id = q.user_id ${dateCondition.replace('u.created_at', 'q.created_at')}
      LEFT JOIN answers a ON u.id = a.user_id ${dateCondition.replace('u.created_at', 'a.created_at')}
      WHERE COALESCE(u.total_points, 0) > 0 ${dateCondition}
      GROUP BY u.id
      ORDER BY total_points DESC
      LIMIT ?
    `;

    params.push(limit);
    const leaderboard = await getMany(leaderboardQuery, params);

    // Get user's position if userId provided
    let userPosition = null;
    if (userId) {
      const userPositionQuery = `
        SELECT 
          rank_table.rank,
          rank_table.total_points,
          rank_table.questions_count,
          rank_table.answers_count
        FROM (
          SELECT 
            u.id as user_id,
            COALESCE(u.total_points, 0) as total_points,
            COUNT(DISTINCT q.id) as questions_count,
            COUNT(DISTINCT a.id) as answers_count,
            ROW_NUMBER() OVER (ORDER BY COALESCE(u.total_points, 0) DESC) as rank
          FROM users u
          LEFT JOIN questions q ON u.id = q.user_id ${dateCondition.replace('u.created_at', 'q.created_at')}
          LEFT JOIN answers a ON u.id = a.user_id ${dateCondition.replace('u.created_at', 'a.created_at')}
          WHERE COALESCE(u.total_points, 0) > 0 ${dateCondition}
          GROUP BY u.id
        ) as rank_table
        WHERE rank_table.user_id = ?
      `;

      userPosition = await getOne(userPositionQuery, [parseInt(userId)]);
    }

    // Get insights
    const insightsQuery = `
      SELECT 
        COUNT(DISTINCT u.id) as total_participants,
        COUNT(DISTINCT CASE WHEN (q.id IS NOT NULL OR a.id IS NOT NULL) THEN u.id END) as active_contributors,
        ROUND(AVG(COALESCE(u.total_points, 0)), 1) as average_points,
        MAX(COALESCE(u.total_points, 0)) as top_score
      FROM users u
      LEFT JOIN questions q ON u.id = q.user_id ${dateCondition.replace('u.created_at', 'q.created_at')}
      LEFT JOIN answers a ON u.id = a.user_id ${dateCondition.replace('u.created_at', 'a.created_at')}
      WHERE 1=1 ${dateCondition}
    `;

    const insights = await getOne(insightsQuery, []);

    const response: ApiResponse<{
      leaderboard: LeaderboardEntry[];
      userPosition?: any;
      insights: any;
      period: string;
    }> = {
      success: true,
      data: {
        leaderboard,
        userPosition,
        insights,
        period
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}
