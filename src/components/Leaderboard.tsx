/**
 * Leaderboard Component
 * Displays user rankings and statistics
 */

import React, { useState } from 'react';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { useAuth } from '@/contexts/AuthContext';

interface LeaderboardProps {
  defaultPeriod?: 'weekly' | 'monthly' | 'all_time';
}

export function Leaderboard({ defaultPeriod = 'all_time' }: LeaderboardProps) {
  const { user } = useAuth();
  const [period, setPeriod] = useState<'weekly' | 'monthly' | 'all_time'>(defaultPeriod);
  
  const { data, isLoading, error } = useLeaderboard(period, 10, user?.id);

  const getRankEmoji = (rank: number) => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏅';
    }
  };

  const getPeriodDisplayName = (period: string) => {
    switch (period) {
      case 'weekly': return 'This Week';
      case 'monthly': return 'This Month';
      case 'all_time': return 'All Time';
      default: return 'All Time';
    }
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
        <p className="text-red-600">❌ Failed to load leaderboard</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">🏆 Leaderboard</h2>
      </div>

      {/* Period Selector */}
      <div className="flex space-x-2 mb-6">
        {[
          { key: 'weekly', label: '📅 This Week' },
          { key: 'monthly', label: '📆 This Month' },
          { key: 'all_time', label: '⏳ All Time' },
        ].map((periodOption) => (
          <button
            key={periodOption.key}
            onClick={() => setPeriod(periodOption.key as any)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              period === periodOption.key
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {periodOption.label}
          </button>
        ))}
      </div>

      {/* Community Insights */}
      {data?.data?.insights && (
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-2">📊 Community Stats</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">👥 Participants:</span>
              <span className="font-semibold ml-1">{data.data.insights.total_participants}</span>
            </div>
            <div>
              <span className="text-gray-600">⚡ Active:</span>
              <span className="font-semibold ml-1">{data.data.insights.active_contributors}</span>
            </div>
            <div>
              <span className="text-gray-600">🎯 Average:</span>
              <span className="font-semibold ml-1">{data.data.insights.average_points} pts</span>
            </div>
            <div>
              <span className="text-gray-600">🔥 Top Score:</span>
              <span className="font-semibold ml-1">{data.data.insights.top_score} pts</span>
            </div>
          </div>
        </div>
      )}

      {/* User Position */}
      {data?.data?.userPosition && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-blue-900 mb-2">📊 Your Position</h3>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-2xl">{getRankEmoji(data.data.userPosition.rank)}</span>
              <span className="font-bold text-blue-900 ml-2">Rank #{data.data.userPosition.rank}</span>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-700">
                💎 {data.data.userPosition.total_points} points
              </div>
              <div className="text-xs text-blue-600">
                📝 {data.data.userPosition.questions_count} • 💬 {data.data.userPosition.answers_count}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard List */}
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 p-3 animate-pulse">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      ) : data?.data?.leaderboard && data.data.leaderboard.length > 0 ? (
        <div className="space-y-2">
          {data.data.leaderboard.map((entry, index) => {
            const displayName = entry.isAnonymous 
              ? 'Anonymous' 
              : entry.display_name || entry.username || 'User';
            
            const isCurrentUser = user && entry.user_id === user.id;

            return (
              <div
                key={entry.user_id}
                className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                  isCurrentUser 
                    ? 'bg-blue-50 border border-blue-200' 
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-xl">{getRankEmoji(entry.rank)}</span>
                  <span className="font-bold text-gray-900">#{entry.rank}</span>
                </div>
                
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {displayName.charAt(0).toUpperCase()}
                </div>
                
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">
                    {displayName}
                    {isCurrentUser && <span className="text-blue-600 ml-2">(You)</span>}
                  </p>
                  <div className="flex items-center space-x-3 text-sm text-gray-600">
                    <span>💎 {entry.total_points} pts</span>
                    <span>📝 {entry.questions_count}</span>
                    <span>💬 {entry.answers_count}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🏆</div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No rankings yet
          </h3>
          <p className="text-gray-600">
            Be the first to earn points and claim the top spot!
          </p>
        </div>
      )}

      {/* Period Display */}
      <div className="mt-6 pt-4 border-t text-center">
        <p className="text-sm text-gray-500">
          Showing {getPeriodDisplayName(period)} rankings
        </p>
      </div>
    </div>
  );
}
