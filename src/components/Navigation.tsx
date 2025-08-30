/**
 * Navigation Component
 * Playful bottom navigation inspired by Duolingo
 */

import React from 'react';
import { motion } from 'framer-motion';

interface NavigationProps {
  activeTab: 'feed' | 'ask' | 'leaderboard' | 'profile';
  onTabChange: (tab: 'feed' | 'ask' | 'leaderboard' | 'profile') => void;
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs = [
    { key: 'feed', label: 'Home', icon: '🏠', color: 'from-blue-500 to-cyan-500' },
    { key: 'ask', label: 'Ask', icon: '❓', color: 'from-green-500 to-emerald-500' },
    { key: 'leaderboard', label: 'Ranks', icon: '🏆', color: 'from-yellow-500 to-orange-500' },
    { key: 'profile', label: 'Profile', icon: '👤', color: 'from-purple-500 to-pink-500' },
  ] as const;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-2xl border-t-4 border-green-400 safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-3">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          
          return (
            <motion.button
              key={tab.key}
              onClick={() => onTabChange(tab.key)}
              className="relative flex flex-col items-center space-y-1 py-2 px-3 rounded-2xl transition-all duration-300"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
            >
              {/* Active indicator background */}
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className={`absolute inset-0 bg-gradient-to-br ${tab.color} rounded-2xl shadow-lg`}
                  initial={false}
                  transition={{
                    type: "spring",
                    stiffness: 500,
                    damping: 30
                  }}
                />
              )}
              
              {/* Icon container */}
              <div className={`relative z-10 w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 ${
                isActive 
                  ? 'bg-white/20 shadow-inner' 
                  : 'hover:bg-gray-100'
              }`}>
                <motion.span 
                  className={`text-xl transition-all duration-300 ${
                    isActive ? 'text-white' : 'text-gray-600'
                  }`}
                  animate={isActive ? { 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0]
                  } : {}}
                  transition={{ duration: 0.6 }}
                >
                  {tab.icon}
                </motion.span>
              </div>
              
              {/* Label */}
              <span className={`relative z-10 text-xs font-bold transition-all duration-300 ${
                isActive 
                  ? 'text-white' 
                  : 'text-gray-600'
              }`}>
                {tab.label}
              </span>
              
              {/* Notification dot for Ask tab */}
              {tab.key === 'ask' && (
                <motion.div
                  className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"
                  animate={{
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                  }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
      
      {/* Decorative bottom border */}
      <div className="h-1 bg-gradient-to-r from-green-400 via-blue-500 to-purple-500"></div>
    </div>
  );
}
