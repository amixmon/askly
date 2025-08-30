/**
 * Individual question API routes
 * Handles operations for specific questions
 */

import { NextRequest, NextResponse } from 'next/server';
import { getOne, getMany } from '@/lib/database';
import type { Question, Answer, ApiResponse } from '@/types';

/**
 * Get a specific question with its answers
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const questionId = parseInt(id);

    // Get question with user info
    const question = await getOne(
      `SELECT q.*, u.username, u.display_name, u.isAnonymous
       FROM questions q
       LEFT JOIN users u ON q.user_id = u.id
       WHERE q.id = ?`,
      [questionId]
    );

    if (!question) {
      return NextResponse.json(
        { success: false, error: 'Question not found' },
        { status: 404 }
      );
    }

    // Get answers for this question
    const answers = await getMany(
      `SELECT a.*, u.username, u.display_name, u.isAnonymous,
              COUNT(r.id) as replies_count
       FROM answers a
       LEFT JOIN users u ON a.user_id = u.id
       LEFT JOIN replies r ON a.id = r.answer_id
       WHERE a.question_id = ?
       GROUP BY a.id
       ORDER BY a.created_at ASC`,
      [questionId]
    );

    question.answers = answers;

    const response: ApiResponse<Question> = {
      success: true,
      data: question
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching question:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch question' },
      { status: 500 }
    );
  }
}
