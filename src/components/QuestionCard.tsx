/**
 * Question Card Component
 * Playful question display inspired by Duolingo/Brilliant
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Heart, Share2, Clock, User } from 'lucide-react';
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

  const categoryColors = {
    general: 'from-gray-400 to-gray-600',
    tech: 'from-blue-500 to-indigo-600',
    science: 'from-green-500 to-teal-600',
    education: 'from-purple-500 to-indigo-600',
    business: 'from-orange-500 to-red-600',
    health: 'from-pink-500 to-rose-600',
    lifestyle: 'from-yellow-500 to-orange-600',
    finance: 'from-emerald-500 to-green-600',
  };

  const getCategoryColor = (category: string) => {
    return categoryColors[category as keyof typeof categoryColors] || categoryColors.general;
  };

  return (
    <motion.div 
      className="card bg-white p-6 mb-6 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2 }}
    >
      {/* Decorative corner element */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-green-400/20 to-blue-500/20 rounded-bl-3xl"></div>
      
      {/* Question Header */}
      <div className="flex items-start justify-between mb-6 relative z-10">
        <div className="flex items-center space-x-4">
          <motion.div 
            className={`w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg border-2 border-white`}
            whileHover={{ rotate: 5, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {displayName.charAt(0).toUpperCase()}
          </motion.div>
          <div>
            <div className="flex items-center space-x-2">
              <p className="font-bold text-gray-900 text-lg">{displayName}</p>
              {!question.isAnonymous && (
                <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span className="font-medium">{formatDate(question.created_at.toString())}</span>
            </div>
          </div>
        </div>
        {question.category && (
          <motion.span 
            className={`bg-gradient-to-r ${getCategoryColor(question.category)} text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            #{question.category}
          </motion.span>
        )}
      </div>

      {/* Question Text */}
      <div className="mb-6 relative z-10">
        <motion.p 
          className="text-gray-800 leading-relaxed text-lg font-medium"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {question.text}
        </motion.p>
      </div>

      {/* Media if present */}
      {question.media_type && (
        <motion.div 
          className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border-2 border-blue-200"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center space-x-2">
            <span className="text-2xl">📎</span>
            <p className="text-sm font-semibold text-blue-700">Media attachment ({question.media_type})</p>
          </div>
        </motion.div>
      )}

      {/* Interactive Action Bar */}
      <div className="flex items-center justify-between mb-6 pt-4 border-t border-gray-100 relative z-10">
        <div className="flex items-center space-x-4">
          <motion.button
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-red-400 to-pink-500 text-white rounded-full font-bold shadow-md"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Heart className="w-4 h-4" />
            <span className="text-sm">Like</span>
          </motion.button>
          
          <motion.button
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-400 to-cyan-500 text-white rounded-full font-bold shadow-md"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Share2 className="w-4 h-4" />
            <span className="text-sm">Share</span>
          </motion.button>
        </div>

        <motion.button
          onClick={() => {
            if (onAnswerClick) {
              onAnswerClick();
            } else {
              setShowAnswerForm(!showAnswerForm);
            }
          }}
          className="btn-primary px-6 py-3 flex items-center space-x-2 font-black text-sm"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <MessageCircle className="w-4 h-4" />
          <span>Answer</span>
        </motion.button>
      </div>

      {/* Answers Section */}
      {showAnswers && (
        <motion.div 
          className="relative z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
              <MessageCircle className="w-3 h-3 text-white" />
            </div>
            <h4 className="font-black text-gray-900 text-lg">
              Answers ({answers.length})
            </h4>
            {answers.length > 0 && (
              <div className="bg-gradient-to-r from-green-400 to-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                +{answers.length * 10} pts earned
              </div>
            )}
          </div>

          {/* Playful Answer Form */}
          <AnimatePresence>
            {showAnswerForm && user && (
              <motion.form 
                onSubmit={handleSubmitAnswer} 
                className="mb-6 p-6 bg-gradient-to-br from-green-50 to-blue-50 rounded-3xl border-2 border-green-200 shadow-lg"
                initial={{ opacity: 0, scale: 0.9, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <div className="flex items-center space-x-2 mb-4">
                  <span className="text-2xl">💡</span>
                  <h5 className="font-black text-gray-900">Share your knowledge!</h5>
                </div>
                
                <textarea
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="Write an amazing answer that helps others learn! 🚀"
                  className="w-full p-4 border-2 border-green-200 rounded-2xl resize-none focus:ring-4 focus:ring-green-200 focus:border-green-400 transition-all font-medium"
                  rows={4}
                  maxLength={2000}
                />
                
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-full bg-gray-200 rounded-full h-2 max-w-32">
                      <div 
                        className="progress-bar h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(answerText.length / 2000) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-600">
                      {answerText.length}/2000
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <motion.button
                      type="button"
                      onClick={() => setShowAnswerForm(false)}
                      className="px-4 py-2 text-gray-600 hover:text-gray-800 font-bold transition-colors"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Cancel
                    </motion.button>
                    <motion.button
                      type="submit"
                      disabled={!answerText.trim() || createAnswerMutation.isPending}
                      className="btn-primary px-6 py-3 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      whileHover={{ scale: !answerText.trim() ? 1 : 1.05 }}
                      whileTap={{ scale: !answerText.trim() ? 1 : 0.95 }}
                    >
                      {createAnswerMutation.isPending ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Posting...</span>
                        </>
                      ) : (
                        <>
                          <span>🚀</span>
                          <span>Post Answer</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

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
        </motion.div>
      )}
    </motion.div>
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
