/**
 * Type definitions for the Mini App
 * Based on the existing bot database schema
 */

export interface User {
  id: number;
  telegram_id: number;
  username?: string;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  phone_number?: string;
  isAnonymous: boolean;
  total_points?: number;
  created_at: Date;
  updated_at: Date;
}

export interface Question {
  id: number;
  user_id: number;
  text: string;
  category?: string;
  media_type?: string;
  media_file_id?: string;
  media_file_unique_id?: string;
  media_thumbnail_id?: string;
  media_json?: any;
  message_id?: number;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  username?: string;
  display_name?: string;
  isAnonymous?: boolean;
  answers?: Answer[];
  answers_count?: number;
}

export interface Answer {
  id: number;
  question_id: number;
  user_id: number;
  text: string;
  media_type?: string;
  media_file_id?: string;
  media_file_unique_id?: string;
  media_thumbnail_id?: string;
  media_json?: any;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  username?: string;
  display_name?: string;
  isAnonymous?: boolean;
  replies?: Reply[];
}

export interface Reply {
  id: number;
  answer_id: number;
  user_id: number;
  text: string;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  username?: string;
  display_name?: string;
  isAnonymous?: boolean;
}

export interface Badge {
  id: number;
  name: string;
  emoji: string;
  description: string;
  category: string;
  cost: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  created_at: Date;
}

export interface UserBadge {
  id: number;
  user_id: number;
  badge_id: number;
  is_active: boolean;
  purchased_at: Date;
  badge?: Badge;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  username?: string;
  display_name?: string;
  isAnonymous: boolean;
  total_points: number;
  questions_count: number;
  answers_count: number;
  badge?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: string;
}

// Telegram Mini App types
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
}

export interface TelegramWebAppInitData {
  user?: TelegramUser;
  chat_instance?: string;
  chat_type?: string;
  start_param?: string;
  auth_date: number;
  hash: string;
}
