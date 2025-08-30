/**
 * Authentication API route for Telegram Mini App
 * Validates Telegram init data and manages user sessions
 */

import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getOne, executeQuery } from '@/lib/database';
import type { User, TelegramWebAppInitData } from '@/types';

// Import shared configuration
const appConfig = require('../../../../config.js');

/**
 * Validate Telegram Mini App init data
 */
function validateTelegramData(initData: string, botToken: string): boolean {
  const urlParams = new URLSearchParams(initData);
  const hash = urlParams.get('hash');
  urlParams.delete('hash');
  
  const dataCheckString = Array.from(urlParams.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calculatedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  return calculatedHash === hash;
}

/**
 * Parse Telegram init data
 */
function parseTelegramInitData(initData: string): TelegramWebAppInitData | null {
  try {
    const urlParams = new URLSearchParams(initData);
    const userData = urlParams.get('user');
    
    if (!userData) return null;

    const user = JSON.parse(userData);
    const authDate = parseInt(urlParams.get('auth_date') || '0');
    const hash = urlParams.get('hash') || '';

    return {
      user,
      auth_date: authDate,
      hash,
      chat_instance: urlParams.get('chat_instance') || undefined,
      chat_type: urlParams.get('chat_type') || undefined,
      start_param: urlParams.get('start_param') || undefined,
    };
  } catch (error) {
    console.error('Error parsing Telegram init data:', error);
    return null;
  }
}

/**
 * Get or create user from Telegram data
 */
async function getOrCreateUser(telegramUser: any): Promise<User> {
  try {
    // First try to find existing user
    let user = await getOne(
      'SELECT * FROM users WHERE telegram_id = ?',
      [telegramUser.id]
    );

    if (!user) {
      // Create new user
      const displayName = telegramUser.first_name + 
        (telegramUser.last_name ? ` ${telegramUser.last_name}` : '');

      await executeQuery(
        `INSERT INTO users (telegram_id, username, display_name, first_name, last_name, isAnonymous, created_at)
         VALUES (?, ?, ?, ?, ?, ?, NOW())`,
        [
          telegramUser.id,
          telegramUser.username || null,
          displayName,
          telegramUser.first_name,
          telegramUser.last_name || null,
          false // Mini app users are not anonymous by default
        ]
      );

      // Get the created user
      user = await getOne(
        'SELECT * FROM users WHERE telegram_id = ?',
        [telegramUser.id]
      );
    } else {
      // Update user info if needed
      const displayName = telegramUser.first_name + 
        (telegramUser.last_name ? ` ${telegramUser.last_name}` : '');

      await executeQuery(
        `UPDATE users SET username = ?, display_name = ?, first_name = ?, last_name = ? 
         WHERE telegram_id = ?`,
        [
          telegramUser.username || null,
          displayName,
          telegramUser.first_name,
          telegramUser.last_name || null,
          telegramUser.id
        ]
      );

      // Get updated user
      user = await getOne(
        'SELECT * FROM users WHERE telegram_id = ?',
        [telegramUser.id]
      );
    }

    return user;
  } catch (error) {
    console.error('Error in getOrCreateUser:', error);
    throw error;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { initData, mockUser } = await request.json();

    if (!initData) {
      return NextResponse.json(
        { success: false, error: 'Missing init data' },
        { status: 400 }
      );
    }

    // In development, allow mock authentication
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    if (isDevelopment && initData === 'development_mode' && mockUser) {
      // Development mode with mock user
      console.log('Development mode authentication with mock user');
      const user = await getOrCreateUser(mockUser);
      
      return NextResponse.json({
        success: true,
        data: {
          user,
          sessionToken: crypto.randomBytes(32).toString('hex')
        }
      });
    }
    
    if (!isDevelopment) {
      const botToken = appConfig.botToken;
      if (!botToken || botToken === 'your_bot_token_here') {
        return NextResponse.json(
          { success: false, error: 'Bot token not configured. Please update config.js with your actual bot token.' },
          { status: 500 }
        );
      }

      // Validate Telegram data
      const isValid = validateTelegramData(initData, botToken);
      if (!isValid) {
        return NextResponse.json(
          { success: false, error: 'Invalid Telegram data' },
          { status: 401 }
        );
      }
    }

    // Parse init data
    const parsedData = parseTelegramInitData(initData);
    if (!parsedData?.user) {
      return NextResponse.json(
        { success: false, error: 'Invalid user data' },
        { status: 400 }
      );
    }

    // Get or create user
    const user = await getOrCreateUser(parsedData.user);

    return NextResponse.json({
      success: true,
      data: {
        user,
        sessionToken: crypto.randomBytes(32).toString('hex') // Simple session token
      }
    });

  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 500 }
    );
  }
}
