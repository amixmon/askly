/**
 * User Profile Component
 * Displays user profile information and statistics
 */

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useUserQuestions } from '@/hooks/useQuestions';
import type { User, ApiResponse } from '@/types';

interface UserProfileProps {
  user: User;
}

export function UserProfile({ user }: UserProfileProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(user.display_name || '');
  const [isAnonymous, setIsAnonymous] = useState(user.isAnonymous);

  // Fetch user profile data
  const { data: profileData, isLoading } = useQuery({
    queryKey: ['userProfile', user.id],
    queryFn: async (): Promise<ApiResponse<any>> => {
      const response = await fetch(`/api/user/${user.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch profile');
      }
      return response.json();
    },
  });

  // Fetch user's questions
  const { data: questionsData } = useUserQuestions(user.id, 1, 5);

  // Update profile mutation
  const updateProfileMutation = useMutation({
    mutationFn: async (updates: { displayName?: string; isAnonymous?: boolean }) => {
      const response = await fetch(`/api/user/${user.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProfile', user.id] });
      setIsEditing(false);
    },
  });

  const handleSaveProfile = async () => {
    try {
      await updateProfileMutation.mutateAsync({
        displayName: displayName.trim() || undefined,
        isAnonymous,
      });
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const profile = profileData?.data;
  const stats = profile?.stats || { questions_count: 0, answers_count: 0, replies_count: 0, total_points: 0 };

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
            <div>
              <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
              {(user.display_name || user.username || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user.isAnonymous ? 'Anonymous' : (user.display_name || user.username || 'User')}
              </h2>
              <p className="text-gray-600">
                {user.isAnonymous ? '🙈 Anonymous Mode' : '👤 Public Profile'}
              </p>
              {profile?.activeBadge && (
                <div className="flex items-center space-x-1 mt-1">
                  <span>{profile.activeBadge.emoji}</span>
                  <span className="text-sm font-medium text-blue-600">{profile.activeBadge.name}</span>
                </div>
              )}
            </div>
          </div>
          
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            ✏️ Edit
          </button>
        </div>

        {/* Edit Form */}
        {isEditing && (
          <div className="border-t pt-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your display name"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  maxLength={50}
                />
              </div>

              <div>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Stay anonymous</span>
                </label>
              </div>

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  disabled={updateProfileMutation.isPending}
                  className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">📊 Your Statistics</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.total_points}</div>
            <div className="text-sm text-blue-800">💎 Total Points</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{stats.questions_count}</div>
            <div className="text-sm text-green-800">📝 Questions Asked</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.answers_count}</div>
            <div className="text-sm text-purple-800">💬 Answers Given</div>
          </div>
          <div className="bg-orange-50 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.replies_count}</div>
            <div className="text-sm text-orange-800">🔄 Replies Made</div>
          </div>
        </div>
      </div>

      {/* Recent Questions */}
      {questionsData?.data && questionsData.data.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">📝 Your Recent Questions</h3>
          <div className="space-y-3">
            {questionsData.data.map((question) => (
              <div key={question.id} className="border-l-4 border-blue-500 pl-4">
                <p className="text-gray-800 font-medium">{question.text}</p>
                <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                  <span>💬 {question.answers_count || 0} answers</span>
                  <span>{new Date(question.created_at).toLocaleDateString()}</span>
                  {question.category && (
                    <span className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                      #{question.category}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Answers */}
      {profile?.recentAnswers && profile.recentAnswers.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">💬 Your Recent Answers</h3>
          <div className="space-y-3">
            {profile.recentAnswers.map((answer: any) => (
              <div key={answer.id} className="border-l-4 border-green-500 pl-4">
                <p className="text-gray-800 font-medium text-sm mb-1">
                  Re: {answer.question_text.substring(0, 60)}...
                </p>
                <p className="text-gray-700">{answer.text}</p>
                <div className="text-sm text-gray-600 mt-2">
                  {new Date(answer.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
