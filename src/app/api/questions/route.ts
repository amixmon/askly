/**
 * Questions API routes
 * Handles CRUD operations for questions
 */

import { NextRequest, NextResponse } from 'next/server';
import { getMany, getOne, executeQuery } from '@/lib/database';
import type { Question, ApiResponse, PaginatedResponse } from '@/types';

/**
 * Get questions with pagination
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const category = searchParams.get('category');
    const userId = searchParams.get('userId');
    
    const offset = (page - 1) * limit;

    let query = `
      SELECT q.*, u.username, u.display_name, u.isAnonymous,
             COUNT(a.id) as answers_count
      FROM questions q
      LEFT JOIN users u ON q.user_id = u.id
      LEFT JOIN answers a ON q.id = a.question_id
    `;
    
    const params: any[] = [];
    const conditions: string[] = [];

    if (category) {
      conditions.push('q.category = ?');
      params.push(category);
    }

    if (userId) {
      conditions.push('q.user_id = ?');
      params.push(parseInt(userId));
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += `
      GROUP BY q.id
      ORDER BY q.created_at DESC
      LIMIT ? OFFSET ?
    `;
    
    params.push(limit, offset);

    const questions = await getMany(query, params);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM questions q';
    const countParams: any[] = [];

    if (conditions.length > 0) {
      countQuery += ' WHERE ' + conditions.join(' AND ');
      // Add the same conditions parameters (excluding limit/offset)
      countParams.push(...params.slice(0, -2));
    }

    const countResult = await getOne(countQuery, countParams);
    const total = countResult?.total || 0;

    const response: PaginatedResponse<Question> = {
      success: true,
      data: questions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}

/**
 * Create a new question
 */
export async function POST(request: NextRequest) {
  try {
    const { text, category, userId, mediaType, mediaFileId, mediaJson } = await request.json();

    if (!text || !userId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (text.length < 5) {
      return NextResponse.json(
        { success: false, error: 'Question must be at least 5 characters long' },
        { status: 400 }
      );
    }

    if (text.length > 1000) {
      return NextResponse.json(
        { success: false, error: 'Question must be less than 1000 characters' },
        { status: 400 }
      );
    }

    // Create question
    const result = await executeQuery(
      `INSERT INTO questions (user_id, text, category, media_type, media_file_id, media_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [
        userId,
        text.trim(),
        category || null,
        mediaType || null,
        mediaFileId || null,
        mediaJson ? JSON.stringify(mediaJson) : null
      ]
    );

    // Get the created question with user info
    const question = await getOne(
      `SELECT q.*, u.username, u.display_name, u.isAnonymous
       FROM questions q
       LEFT JOIN users u ON q.user_id = u.id
       WHERE q.id = ?`,
      [(result as any).insertId]
    );

    const response: ApiResponse<Question> = {
      success: true,
      data: question
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Error creating question:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create question' },
      { status: 500 }
    );
  }
}
