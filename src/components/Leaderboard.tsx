/**
 * Leaderboard Component
 * Gamified rankings inspired by Duolingo/Brilliant
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Crown, Star, TrendingUp, Users, Target } from 'lucide-react';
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
    <motion.div 
      className="card bg-white p-8 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-full -translate-y-20 translate-x-20"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full translate-y-16 -translate-x-16"></div>
      
      {/* Header */}
      <div className="text-center mb-8 relative z-10">
        <motion.div
          className="inline-block text-6xl mb-4"
          animate={{ 
            rotate: [0, 5, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        >
          🏆
        </motion.div>
        <h2 className="text-3xl font-black gradient-text mb-2">Hall of Fame</h2>
        <p className="text-gray-600 font-semibold">Compete, learn, and climb to the top! 🚀</p>
      </div>

      {/* Period Selector */}
      <div className="flex space-x-2 mb-8 relative z-10">
        {[
          { key: 'weekly', label: 'This Week', icon: '📅', color: 'from-blue-500 to-cyan-500' },
          { key: 'monthly', label: 'This Month', icon: '📆', color: 'from-purple-500 to-pink-500' },
          { key: 'all_time', label: 'All Time', icon: '⏳', color: 'from-yellow-500 to-orange-500' },
        ].map((periodOption) => (
          <motion.button
            key={periodOption.key}
            onClick={() => setPeriod(periodOption.key as any)}
            className={`flex-1 px-4 py-3 rounded-2xl text-sm font-bold transition-all ${
              period === periodOption.key
                ? `bg-gradient-to-r ${periodOption.color} text-white shadow-lg`
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-center space-x-1">
              <span>{periodOption.icon}</span>
              <span>{periodOption.label}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Community Insights */}
      {data?.data?.insights && (
        <motion.div 
          className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl p-6 mb-8 border-2 border-indigo-200 relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="w-6 h-6 text-indigo-600" />
            <h3 className="font-black text-indigo-900 text-xl">Community Pulse</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <motion.div 
              className="bg-white rounded-2xl p-4 shadow-md border border-indigo-100"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center space-x-2 mb-2">
                <Users className="w-5 h-5 text-blue-500" />
                <span className="font-bold text-blue-900 text-sm">Learners</span>
              </div>
              <div className="text-2xl font-black text-blue-600">{data.data.insights.total_participants}</div>
            </motion.div>
            
            <motion.div 
              className="bg-white rounded-2xl p-4 shadow-md border border-indigo-100"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center space-x-2 mb-2">
                <Star className="w-5 h-5 text-green-500" />
                <span className="font-bold text-green-900 text-sm">Active</span>
              </div>
              <div className="text-2xl font-black text-green-600">{data.data.insights.active_contributors}</div>
            </motion.div>
            
            <motion.div 
              className="bg-white rounded-2xl p-4 shadow-md border border-indigo-100"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center space-x-2 mb-2">
                <Target className="w-5 h-5 text-purple-500" />
                <span className="font-bold text-purple-900 text-sm">Average</span>
              </div>
              <div className="text-2xl font-black text-purple-600">{data.data.insights.average_points}</div>
            </motion.div>
            
            <motion.div 
              className="bg-white rounded-2xl p-4 shadow-md border border-indigo-100"
              whileHover={{ scale: 1.02 }}
            >
              <div className="flex items-center space-x-2 mb-2">
                <Crown className="w-5 h-5 text-yellow-500" />
                <span className="font-bold text-yellow-900 text-sm">Top Score</span>
              </div>
              <div className="text-2xl font-black text-yellow-600">{data.data.insights.top_score}</div>
            </motion.div>
          </div>
        </motion.div>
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
      <div className="mt-6 pt-4 border-t text-center relative z-10">
        <p className="text-sm text-gray-500 font-semibold">
          Showing {getPeriodDisplayName(period)} rankings
        </p>
      </div>
    </motion.div>
  );
}
