'use client';

/**
 * Authentication context for Telegram Mini App
 * Manages user authentication and session state
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { telegram } from '@/lib/telegram';
import type { User, TelegramUser } from '@/types';

interface AuthContextType {
  user: User | null;
  telegramUser: TelegramUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async () => {
    try {
      setIsLoading(true);
      
      // Get Telegram init data
      const initData = telegram.getInitData();
      const telegramUserData = telegram.getUser();
      
      if (!telegramUserData) {
        throw new Error('No Telegram user data available');
      }

      setTelegramUser(telegramUserData);

      // Authenticate with backend
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ initData }),
      });

      const result = await response.json();

      if (result.success && result.data?.user) {
        setUser(result.data.user);
        
        // Store session token
        if (typeof window !== 'undefined') {
          localStorage.setItem('sessionToken', result.data.sessionToken);
        }
      } else {
        throw new Error(result.error || 'Authentication failed');
      }

    } catch (error) {
      console.error('Login error:', error);
      telegram.showAlert('Authentication failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setTelegramUser(null);
    
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sessionToken');
    }
  };

  useEffect(() => {
    // Initialize Telegram Mini App
    const initTelegram = async () => {
      if (typeof window !== 'undefined') {
        await telegram.init();
        
        // In development, allow testing without Telegram
        const isDevelopment = process.env.NODE_ENV === 'development';
        const isInTelegram = telegram.isInTelegram();
        
        if (isInTelegram) {
          // Real Telegram environment
          const telegramUserData = telegram.getUser();
          if (telegramUserData) {
            await login();
          } else {
            setIsLoading(false);
          }
        } else if (isDevelopment) {
          // Development mode - create mock user
          console.log('Development mode: Using mock Telegram user');
          const mockUser: TelegramUser = {
            id: 12345,
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
            language_code: 'en',
          };
          setTelegramUser(mockUser);
          
          // Mock login for development
          try {
            const response = await fetch('/api/auth', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ 
                initData: 'development_mode',
                mockUser 
              }),
            });

            const result = await response.json();
            if (result.success && result.data?.user) {
              setUser(result.data.user);
            }
          } catch (error) {
            console.error('Mock login failed:', error);
          }
          
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }
      } else {
        setIsLoading(false);
      }
    };

    initTelegram();
  }, []);

  const value: AuthContextType = {
    user,
    telegramUser,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
