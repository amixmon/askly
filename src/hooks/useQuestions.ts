/**
 * Custom hooks for questions data management
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Question, Answer, PaginatedResponse, ApiResponse } from '@/types';

/**
 * Hook to fetch questions with pagination
 */
export function useQuestions(page = 1, limit = 10, category?: string) {
  return useQuery({
    queryKey: ['questions', page, limit, category],
    queryFn: async (): Promise<PaginatedResponse<Question>> => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });
      
      if (category) {
        params.append('category', category);
      }

      const response = await fetch(`/api/questions?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch questions');
      }
      
      return response.json();
    },
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Hook to fetch a single question with answers
 */
export function useQuestion(questionId: number) {
  return useQuery({
    queryKey: ['question', questionId],
    queryFn: async (): Promise<ApiResponse<Question>> => {
      const response = await fetch(`/api/questions/${questionId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch question');
      }
      
      return response.json();
    },
    enabled: !!questionId,
  });
}

/**
 * Hook to fetch answers for a question
 */
export function useAnswers(questionId: number, limit = 10) {
  return useQuery({
    queryKey: ['answers', questionId, limit],
    queryFn: async (): Promise<ApiResponse<Answer[]>> => {
      const response = await fetch(`/api/questions/${questionId}/answers?limit=${limit}`);
      if (!response.ok) {
        throw new Error('Failed to fetch answers');
      }
      
      return response.json();
    },
    enabled: !!questionId,
    staleTime: 10000, // 10 seconds
  });
}

/**
 * Hook to create a new question
 */
export function useCreateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (questionData: {
      text: string;
      category?: string;
      userId: number;
      mediaType?: string;
      mediaFileId?: string;
      mediaJson?: any;
    }): Promise<ApiResponse<Question>> => {
      const response = await fetch('/api/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(questionData),
      });

      if (!response.ok) {
        throw new Error('Failed to create question');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate questions queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['questions'] });
    },
  });
}

/**
 * Hook to create a new answer
 */
export function useCreateAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      questionId,
      answerData,
    }: {
      questionId: number;
      answerData: {
        text: string;
        userId: number;
        mediaType?: string;
        mediaFileId?: string;
        mediaJson?: any;
      };
    }): Promise<ApiResponse<Answer>> => {
      const response = await fetch(`/api/questions/${questionId}/answers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(answerData),
      });

      if (!response.ok) {
        throw new Error('Failed to create answer');
      }

      return response.json();
    },
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['answers', variables.questionId] });
      queryClient.invalidateQueries({ queryKey: ['questions'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
  });
}

/**
 * Hook to fetch user's questions
 */
export function useUserQuestions(userId: number, page = 1, limit = 10) {
  return useQuery({
    queryKey: ['userQuestions', userId, page, limit],
    queryFn: async (): Promise<PaginatedResponse<Question>> => {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        userId: userId.toString(),
      });

      const response = await fetch(`/api/questions?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch user questions');
      }
      
      return response.json();
    },
    enabled: !!userId,
  });
}
