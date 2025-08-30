/**
 * Navigation Component
 * Bottom navigation for the Mini App
 */

import React from 'react';

interface NavigationProps {
  activeTab: 'feed' | 'ask' | 'leaderboard' | 'profile';
  onTabChange: (tab: 'feed' | 'ask' | 'leaderboard' | 'profile') => void;
}

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const tabs = [
    { key: 'feed', label: 'Feed', icon: '🏠' },
    { key: 'ask', label: 'Ask', icon: '❓' },
    { key: 'leaderboard', label: 'Leaderboard', icon: '🏆' },
    { key: 'profile', label: 'Profile', icon: '👤' },
  ] as const;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-bottom">
      <div className="flex items-center justify-around px-4 py-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`flex flex-col items-center space-y-1 py-2 px-3 rounded-lg transition-colors ${
              activeTab === tab.key
                ? 'bg-blue-50 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="text-xs font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
