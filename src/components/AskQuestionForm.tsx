/**
 * Ask Question Form Component
 * Playful question creation inspired by Duolingo
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Target, Zap, Lock, Unlock } from 'lucide-react';
import { useCreateQuestion } from '@/hooks/useQuestions';
import { useAuth } from '@/contexts/AuthContext';
import { telegram } from '@/lib/telegram';
import { Celebration } from './Celebration';

interface AskQuestionFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const CATEGORIES = [
  { key: 'general', name: 'General', emoji: '💬', color: 'from-gray-400 to-gray-600' },
  { key: 'tech', name: 'Technology', emoji: '💻', color: 'from-blue-500 to-indigo-600' },
  { key: 'science', name: 'Science', emoji: '🔬', color: 'from-green-500 to-teal-600' },
  { key: 'education', name: 'Education', emoji: '📚', color: 'from-purple-500 to-indigo-600' },
  { key: 'business', name: 'Business', emoji: '💼', color: 'from-orange-500 to-red-600' },
  { key: 'health', name: 'Health & Fitness', emoji: '💪', color: 'from-pink-500 to-rose-600' },
  { key: 'lifestyle', name: 'Lifestyle', emoji: '🌟', color: 'from-yellow-500 to-orange-600' },
  { key: 'finance', name: 'Finance', emoji: '💰', color: 'from-emerald-500 to-green-600' },
];

export function AskQuestionForm({ onSuccess, onCancel }: AskQuestionFormProps) {
  const { user } = useAuth();
  const createQuestionMutation = useCreateQuestion();
  const [questionText, setQuestionText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [showCelebration, setShowCelebration] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !questionText.trim()) return;

    try {
      await createQuestionMutation.mutateAsync({
        text: questionText.trim(),
        category: selectedCategory,
        userId: user.id,
      });

      // Show celebration
      setShowCelebration(true);
      
      // Reset form after celebration
      setTimeout(() => {
        setQuestionText('');
        setSelectedCategory('general');
        if (onSuccess) {
          onSuccess();
        }
      }, 3000);
      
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

  const selectedCategoryData = CATEGORIES.find(cat => cat.key === selectedCategory);

  return (
    <motion.div 
      className="card bg-white p-8 relative overflow-hidden"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-yellow-400/20 to-orange-500/20 rounded-full -translate-x-16 -translate-y-16"></div>
      <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full translate-x-12 translate-y-12"></div>
      
      {/* Header */}
      <div className="text-center mb-8 relative z-10">
        <motion.div
          className="inline-block text-6xl mb-4"
          animate={{ 
            rotate: [0, 10, -10, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ 
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse"
          }}
        >
          ❓
        </motion.div>
        <h3 className="text-3xl font-black gradient-text mb-2">Ask Something Amazing!</h3>
        <p className="text-gray-600 font-semibold">Share your curiosity with the community 🚀</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
        {/* Category Selection */}
        <div>
          <label className="flex items-center space-x-2 text-lg font-black text-gray-900 mb-4">
            <Target className="w-5 h-5 text-green-500" />
            <span>Pick your topic</span>
          </label>
          
          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((category) => (
              <motion.button
                key={category.key}
                type="button"
                onClick={() => setSelectedCategory(category.key)}
                className={`p-4 rounded-2xl border-2 transition-all font-bold text-sm ${
                  selectedCategory === category.key
                    ? `bg-gradient-to-r ${category.color} text-white border-transparent shadow-lg`
                    : 'bg-white border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex flex-col items-center space-y-1">
                  <span className="text-2xl">{category.emoji}</span>
                  <span>{category.name}</span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Question Text */}
        <div>
          <label className="flex items-center space-x-2 text-lg font-black text-gray-900 mb-4">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <span>What's on your mind?</span>
          </label>
          
          <div className="relative">
            <textarea
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Ask something amazing! The more specific, the better answers you'll get ✨"
              className="w-full p-6 border-3 border-purple-200 rounded-3xl resize-none focus:ring-4 focus:ring-purple-200 focus:border-purple-400 transition-all font-medium text-lg bg-gradient-to-br from-white to-purple-50"
              rows={6}
              maxLength={1000}
              required
            />
            
            {/* Character counter with progress */}
            <div className="absolute bottom-4 right-4 flex items-center space-x-2">
              <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(questionText.length / 1000) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <span className={`text-xs font-bold ${
                questionText.length > 900 ? 'text-red-500' : 
                questionText.length > 750 ? 'text-yellow-500' : 
                'text-green-500'
              }`}>
                {questionText.length}/1000
              </span>
            </div>
          </div>
          
          {/* Writing tips */}
          <motion.div 
            className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border-2 border-blue-200"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-blue-500" />
              <span className="font-bold text-blue-900 text-sm">Pro Tips:</span>
            </div>
            <ul className="text-xs text-blue-800 space-y-1 font-medium">
              <li>• Be specific and clear</li>
              <li>• Include context if needed</li>
              <li>• Ask one question at a time</li>
            </ul>
          </motion.div>
        </div>

        {/* Privacy Notice */}
        <motion.div 
          className={`p-4 rounded-2xl border-2 ${
            user.isAnonymous 
              ? 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-300' 
              : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300'
          }`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center space-x-3">
            {user.isAnonymous ? (
              <Lock className="w-5 h-5 text-gray-600" />
            ) : (
              <Unlock className="w-5 h-5 text-green-600" />
            )}
            <div>
              <p className={`font-bold text-sm ${user.isAnonymous ? 'text-gray-800' : 'text-green-800'}`}>
                Posting as: {user.isAnonymous ? '🕶️ Anonymous' : `👤 ${user.display_name || user.username || 'User'}`}
              </p>
              <p className="text-xs text-gray-600 font-medium">
                {user.isAnonymous ? 'Your identity is protected' : 'Your name will be visible'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6">
          {onCancel && (
            <motion.button
              type="button"
              onClick={onCancel}
              className="px-6 py-3 text-gray-600 hover:text-gray-800 font-bold transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Cancel
            </motion.button>
          )}
          
          <motion.button
            type="submit"
            disabled={questionText.trim().length < 5 || createQuestionMutation.isPending}
            className={`btn-primary px-8 py-4 flex items-center space-x-3 font-black text-lg disabled:opacity-50 disabled:cursor-not-allowed ${
              questionText.trim().length >= 5 ? 'shadow-lg' : ''
            }`}
            whileHover={{ scale: questionText.trim().length < 5 ? 1 : 1.05 }}
            whileTap={{ scale: questionText.trim().length < 5 ? 1 : 0.95 }}
          >
            {createQuestionMutation.isPending ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Posting Magic...</span>
              </>
            ) : (
              <>
                <span className="text-xl">🚀</span>
                <span>Ask the Community!</span>
              </>
            )}
          </motion.button>
        </div>
      </form>

      {/* Celebration */}
      <Celebration
        show={showCelebration}
        type="question"
        onComplete={() => setShowCelebration(false)}
      />
    </motion.div>
  );
}
