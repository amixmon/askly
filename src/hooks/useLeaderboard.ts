/**
 * Custom hooks for leaderboard data management
 */

import { useQuery } from '@tanstack/react-query';
import type { LeaderboardEntry, ApiResponse } from '@/types';

/**
 * Hook to fetch leaderboard data
 */
export function useLeaderboard(
  period: 'weekly' | 'monthly' | 'all_time' = 'all_time',
  limit = 10,
  userId?: number
) {
  return useQuery({
    queryKey: ['leaderboard', period, limit, userId],
    queryFn: async (): Promise<ApiResponse<{
      leaderboard: LeaderboardEntry[];
      userPosition?: any;
      insights: any;
      period: string;
    }>> => {
      const params = new URLSearchParams({
        period,
        limit: limit.toString(),
      });
      
      if (userId) {
        params.append('userId', userId.toString());
      }

      const response = await fetch(`/api/leaderboard?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch leaderboard');
      }
      
      return response.json();
    },
    staleTime: 60000, // 1 minute
    refetchInterval: 120000, // Refetch every 2 minutes
  });
}
