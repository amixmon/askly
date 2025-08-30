'use client';

/**
 * Main application page for Askly Mini App
 * Provides tabbed interface for Q&A functionality
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { QuestionFeed } from '@/components/QuestionFeed';
import { AskQuestionForm } from '@/components/AskQuestionForm';
import { Leaderboard } from '@/components/Leaderboard';
import { UserProfile } from '@/components/UserProfile';
import { Navigation } from '@/components/Navigation';
import { telegram } from '@/lib/telegram';

type TabType = 'feed' | 'ask' | 'leaderboard' | 'profile';

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('feed');

  useEffect(() => {
    // Set up Telegram Mini App viewport
    telegram.setViewportHeight();
    
    // Handle back button
    const handleBack = () => {
      if (activeTab !== 'feed') {
        setActiveTab('feed');
      } else {
        telegram.close();
      }
    };

    if (activeTab !== 'feed') {
      telegram.enableBackButton(handleBack);
    } else {
      telegram.disableBackButton();
    }

    return () => {
      telegram.disableBackButton();
    };
  }, [activeTab]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Askly...</p>
        </div>
      </div>
    );
  }

  // Authentication required
  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-md p-8 text-center max-w-md">
          <div className="text-6xl mb-4">🤖</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Welcome to Askly!</h1>
          <p className="text-gray-600 mb-6">
            The ultimate gamified Q&A community. Ask questions, get answers, and compete for knowledge!
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-600 text-sm">
              ⚠️ This app requires Telegram authentication. Please open it from within Telegram.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'feed':
        return <QuestionFeed title="🏠 Community Feed" />;
      case 'ask':
        return (
          <AskQuestionForm
            onSuccess={() => setActiveTab('feed')}
            onCancel={() => setActiveTab('feed')}
          />
        );
      case 'leaderboard':
        return <Leaderboard />;
      case 'profile':
        return <UserProfile user={user} />;
      default:
        return <QuestionFeed title="🏠 Community Feed" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">Askly</h1>
            </div>
            
            {/* User Info */}
            <div className="flex items-center space-x-2">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  {user.isAnonymous ? 'Anonymous' : (user.display_name || user.username || 'User')}
                </p>
                <p className="text-xs text-gray-500">
                  💎 {user.total_points || 0} points
                </p>
              </div>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {(user.display_name || user.username || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-6">
        {renderActiveTab()}
      </div>

      {/* Bottom Navigation */}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
