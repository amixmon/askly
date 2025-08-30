/**
 * Question Card Component
 * Displays a question with answers and interaction buttons
 */

import React, { useState } from 'react';
import { useAnswers, useCreateAnswer } from '@/hooks/useQuestions';
import { useAuth } from '@/contexts/AuthContext';
import type { Question } from '@/types';

interface QuestionCardProps {
  question: Question;
  showAnswers?: boolean;
  onAnswerClick?: () => void;
}

export function QuestionCard({ question, showAnswers = true, onAnswerClick }: QuestionCardProps) {
  const { user } = useAuth();
  const { data: answersData, isLoading: answersLoading } = useAnswers(question.id, 4);
  const createAnswerMutation = useCreateAnswer();
  const [showAnswerForm, setShowAnswerForm] = useState(false);
  const [answerText, setAnswerText] = useState('');

  const displayName = question.isAnonymous 
    ? 'Anonymous' 
    : question.display_name || question.username || 'User';

  const answers = answersData?.data || [];

  const handleSubmitAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !answerText.trim()) return;

    try {
      await createAnswerMutation.mutateAsync({
        questionId: question.id,
        answerData: {
          text: answerText.trim(),
          userId: user.id,
        },
      });

      setAnswerText('');
      setShowAnswerForm(false);
    } catch (error) {
      console.error('Error submitting answer:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4">
      {/* Question Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{displayName}</p>
            <p className="text-sm text-gray-500">{formatDate(question.created_at.toString())}</p>
          </div>
        </div>
        {question.category && (
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
            #{question.category}
          </span>
        )}
      </div>

      {/* Question Text */}
      <div className="mb-4">
        <p className="text-gray-800 leading-relaxed">{question.text}</p>
      </div>

      {/* Media if present */}
      {question.media_type && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">📎 Media attachment ({question.media_type})</p>
        </div>
      )}

      {/* Answers Section */}
      {showAnswers && (
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900">
              💬 Answers ({answers.length})
            </h4>
            <button
              onClick={() => {
                if (onAnswerClick) {
                  onAnswerClick();
                } else {
                  setShowAnswerForm(!showAnswerForm);
                }
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              💬 Answer
            </button>
          </div>

          {/* Answer Form */}
          {showAnswerForm && user && (
            <form onSubmit={handleSubmitAnswer} className="mb-4 p-4 bg-gray-50 rounded-lg">
              <textarea
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Write your answer..."
                className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
                maxLength={2000}
              />
              <div className="flex items-center justify-between mt-3">
                <span className="text-sm text-gray-500">
                  {answerText.length}/2000 characters
                </span>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowAnswerForm(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!answerText.trim() || createAnswerMutation.isPending}
                    className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  >
                    {createAnswerMutation.isPending ? 'Posting...' : 'Post Answer'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Answers List */}
          {answersLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex space-x-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : answers.length > 0 ? (
            <div className="space-y-4">
              {answers.map((answer) => {
                const answerDisplayName = answer.isAnonymous 
                  ? 'Anonymous' 
                  : answer.display_name || answer.username || 'User';

                return (
                  <div key={answer.id} className="flex space-x-3">
                    <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {answerDisplayName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium text-gray-900 text-sm">{answerDisplayName}</span>
                        <span className="text-xs text-gray-500">{formatDate(answer.created_at.toString())}</span>
                      </div>
                      <p className="text-gray-700 text-sm leading-relaxed">{answer.text}</p>
                      {answer.media_type && (
                        <div className="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-600">
                          📎 Media attachment ({answer.media_type})
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-4">
              No answers yet. Be the first to answer! 🚀
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString();
}
