/**
 * Celebration Component
 * Playful success animations inspired by Duolingo
 */

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CelebrationProps {
  show: boolean;
  type: 'question' | 'answer' | 'points' | 'level_up';
  message?: string;
  points?: number;
  onComplete?: () => void;
}

export function Celebration({ show, type, message, points, onComplete }: CelebrationProps) {
  useEffect(() => {
    if (show && onComplete) {
      const timer = setTimeout(onComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  const getCelebrationConfig = () => {
    switch (type) {
      case 'question':
        return {
          emoji: '🎉',
          title: 'Question Posted!',
          subtitle: 'The community will help you learn',
          color: 'from-green-400 to-emerald-500',
          confetti: ['🎊', '✨', '🌟', '💫']
        };
      case 'answer':
        return {
          emoji: '🚀',
          title: 'Amazing Answer!',
          subtitle: `You earned ${points || 10} points!`,
          color: 'from-blue-400 to-cyan-500',
          confetti: ['🎯', '⭐', '💎', '🔥']
        };
      case 'points':
        return {
          emoji: '💎',
          title: `+${points} Points!`,
          subtitle: 'Keep up the great work!',
          color: 'from-yellow-400 to-orange-500',
          confetti: ['💰', '💎', '⚡', '🌟']
        };
      case 'level_up':
        return {
          emoji: '👑',
          title: 'Level Up!',
          subtitle: 'You\'re becoming a knowledge master!',
          color: 'from-purple-400 to-pink-500',
          confetti: ['👑', '🏆', '⭐', '🎊']
        };
      default:
        return {
          emoji: '🎉',
          title: 'Success!',
          subtitle: message || 'Great job!',
          color: 'from-green-400 to-blue-500',
          confetti: ['🎉', '✨', '🌟']
        };
    }
  };

  const config = getCelebrationConfig();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Confetti particles */}
          {config.confetti.map((emoji, index) => (
            <motion.div
              key={index}
              className="absolute text-4xl"
              initial={{
                x: Math.random() * window.innerWidth,
                y: -100,
                rotate: 0,
                scale: 0
              }}
              animate={{
                y: window.innerHeight + 100,
                rotate: 360,
                scale: [0, 1, 1, 0],
                x: Math.random() * window.innerWidth
              }}
              transition={{
                duration: 3,
                delay: Math.random() * 2,
                ease: "linear"
              }}
            >
              {emoji}
            </motion.div>
          ))}

          {/* Main celebration card */}
          <motion.div
            className={`bg-gradient-to-br ${config.color} p-8 rounded-3xl shadow-2xl text-center max-w-sm mx-4 border-4 border-white`}
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 10 }}
            transition={{ 
              type: "spring", 
              stiffness: 300, 
              damping: 20 
            }}
          >
            <motion.div
              className="text-8xl mb-4"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ 
                duration: 1,
                repeat: Infinity,
                repeatType: "reverse"
              }}
            >
              {config.emoji}
            </motion.div>
            
            <motion.h2
              className="text-3xl font-black text-white mb-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {config.title}
            </motion.h2>
            
            <motion.p
              className="text-white/90 font-bold text-lg"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {config.subtitle}
            </motion.p>

            {/* Progress indicator */}
            <motion.div
              className="mt-6 w-full bg-white/20 rounded-full h-2"
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ delay: 0.5, duration: 2.5 }}
            >
              <motion.div
                className="h-full bg-white rounded-full"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ delay: 0.5, duration: 2.5 }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
