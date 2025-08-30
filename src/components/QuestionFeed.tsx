/**
 * Question Feed Component
 * Engaging question feed inspired by social platforms
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, TrendingUp, Filter } from 'lucide-react';
import { useQuestions } from '@/hooks/useQuestions';
import { QuestionCard } from './QuestionCard';

interface QuestionFeedProps {
  category?: string;
  userId?: number;
  title?: string;
}

export function QuestionFeed({ category, userId, title = "Recent Questions" }: QuestionFeedProps) {
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data, isLoading, error, refetch } = useQuestions(page, limit, category);

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
        <p className="text-red-600 mb-2">❌ Failed to load questions</p>
        <button
          onClick={() => refetch()}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Playful Header */}
      <motion.div 
        className="text-center mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-center space-x-3 mb-3">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Sparkles className="w-8 h-8 text-purple-500" />
          </motion.div>
          <h2 className="text-3xl font-black gradient-text">{title}</h2>
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <TrendingUp className="w-8 h-8 text-green-500" />
          </motion.div>
        </div>
        
        {category && (
          <motion.span 
            className="inline-block bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm font-bold px-4 py-2 rounded-full shadow-lg"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            #{category}
          </motion.span>
        )}
        
        <p className="text-gray-600 font-semibold mt-2">
          Discover amazing questions from our community! 🌟
        </p>
      </motion.div>

      {/* Loading State */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                <div>
                  <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-16"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Questions List */}
          {data?.data && data.data.length > 0 ? (
            <motion.div 
              className="space-y-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {data.data.map((question, index) => (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.3 }}
                >
                  <QuestionCard question={question} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div 
              className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl p-12 text-center border-2 border-blue-200"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="text-8xl mb-6"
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
                🤔
              </motion.div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">
                No questions yet!
              </h3>
              <p className="text-gray-600 font-semibold text-lg mb-6">
                {category 
                  ? `No questions in the ${category} category yet.`
                  : 'Be the first to ask something amazing!'
                }
              </p>
              <motion.div
                className="inline-block bg-gradient-to-r from-green-400 to-blue-500 text-white px-6 py-3 rounded-full font-bold shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                🚀 Start the conversation!
              </motion.div>
            </motion.div>
          )}

          {/* Playful Pagination */}
          {data?.pagination && data.pagination.totalPages > 1 && (
            <motion.div 
              className="flex items-center justify-center space-x-3 mt-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <motion.button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-6 py-3 font-bold text-white bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: page === 1 ? 1 : 1.05 }}
                whileTap={{ scale: page === 1 ? 1 : 0.95 }}
              >
                ← Previous
              </motion.button>
              
              <div className="bg-white px-6 py-3 rounded-full shadow-md border-2 border-gray-200">
                <span className="font-bold text-gray-700">
                  {page} of {data.pagination.totalPages}
                </span>
              </div>
              
              <motion.button
                onClick={() => setPage(Math.min(data.pagination.totalPages, page + 1))}
                disabled={page === data.pagination.totalPages}
                className="px-6 py-3 font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: page === data.pagination.totalPages ? 1 : 1.05 }}
                whileTap={{ scale: page === data.pagination.totalPages ? 1 : 0.95 }}
              >
                Next →
              </motion.button>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
