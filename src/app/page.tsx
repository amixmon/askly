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
    <div className="min-h-screen pb-20" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' }}>
      {/* Playful Header */}
      <div className="bg-white shadow-lg border-b-4 border-green-400 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <span className="text-white font-black text-lg">A</span>
              </div>
              <div>
                <h1 className="text-2xl font-black gradient-text">Askly</h1>
                <p className="text-xs text-gray-500 font-semibold">Learn • Share • Grow</p>
              </div>
            </div>
            
            {/* User Info with Points Display */}
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 px-3 py-1 rounded-full shadow-md">
                <div className="flex items-center space-x-1">
                  <span className="text-white text-sm">💎</span>
                  <span className="text-white font-bold text-sm">{user.total_points || 0}</span>
                </div>
              </div>
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg border-2 border-white">
                {(user.display_name || user.username || 'U').charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with Playful Background */}
      <div className="max-w-2xl mx-auto px-4 py-6 relative">
        {/* Floating decorative elements */}
        <div className="absolute top-4 right-4 text-4xl opacity-20 float">🚀</div>
        <div className="absolute top-20 left-4 text-3xl opacity-20 float" style={{ animationDelay: '1s' }}>⭐</div>
        <div className="absolute top-40 right-8 text-2xl opacity-20 float" style={{ animationDelay: '2s' }}>🎯</div>
        
        {renderActiveTab()}
      </div>

      {/* Enhanced Bottom Navigation */}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}
