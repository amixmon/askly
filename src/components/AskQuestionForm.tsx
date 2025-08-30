/**
 * Ask Question Form Component
 * Form for creating new questions
 */

import React, { useState } from 'react';
import { useCreateQuestion } from '@/hooks/useQuestions';
import { useAuth } from '@/contexts/AuthContext';
import { telegram } from '@/lib/telegram';

interface AskQuestionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CATEGORIES = [
  { key: 'general', name: 'General', emoji: '💬' },
  { key: 'tech', name: 'Technology', emoji: '💻' },
  { key: 'science', name: 'Science', emoji: '🔬' },
  { key: 'education', name: 'Education', emoji: '📚' },
  { key: 'business', name: 'Business', emoji: '💼' },
  { key: 'health', name: 'Health & Fitness', emoji: '💪' },
  { key: 'lifestyle', name: 'Lifestyle', emoji: '🌟' },
  { key: 'finance', name: 'Finance', emoji: '💰' },
];

export function AskQuestionForm({ onSuccess, onCancel }: AskQuestionFormProps) {
  const { user } = useAuth();
  const createQuestionMutation = useCreateQuestion();
  const [questionText, setQuestionText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('general');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !questionText.trim()) return;

    try {
      await createQuestionMutation.mutateAsync({
        text: questionText.trim(),
        category: selectedCategory,
        userId: user.id,
      });

      // Show success message
      telegram.showAlert('✅ Question posted successfully!');
      
      // Reset form
      setQuestionText('');
      setSelectedCategory('general');
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error('Error creating question:', error);
      telegram.showAlert('❌ Failed to post question. Please try again.');
    }
  };

  if (!user) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
        <p className="text-yellow-800">Please log in to ask questions</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">❓ Ask a Question</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {CATEGORIES.map((category) => (
              <option key={category.key} value={category.key}>
                {category.emoji} {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Question Text */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Your Question
          </label>
          <textarea
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="What would you like to know? Be specific and clear to get better answers..."
            className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={5}
            maxLength={1000}
            required
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-sm text-gray-500">
              {questionText.length}/1000 characters
            </span>
            <span className="text-xs text-gray-400">
              Minimum 5 characters required
            </span>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-sm text-blue-800">
            🔒 Your question will be posted as: <strong>
              {user.isAnonymous ? 'Anonymous' : (user.display_name || user.username || 'User')}
            </strong>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-4">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={questionText.trim().length < 5 || createQuestionMutation.isPending}
            className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            {createQuestionMutation.isPending ? 'Posting...' : '🚀 Post Question'}
          </button>
        </div>
      </form>
    </div>
  );
}
