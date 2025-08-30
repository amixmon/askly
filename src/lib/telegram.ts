/**
 * Telegram Mini App utilities and authentication
 */

import type { TelegramUser, TelegramWebAppInitData } from '@/types';

// Dynamic import for client-side only
let WebApp: any = null;

if (typeof window !== 'undefined') {
  import('@twa-dev/sdk').then((module) => {
    WebApp = module.default;
  });
}

class TelegramMiniApp {
  private static instance: TelegramMiniApp;
  private webApp: typeof WebApp;
  private user: TelegramUser | null = null;
  private initialized = false;

  private constructor() {
    this.webApp = null;
  }

  public static getInstance(): TelegramMiniApp {
    if (!TelegramMiniApp.instance) {
      TelegramMiniApp.instance = new TelegramMiniApp();
    }
    return TelegramMiniApp.instance;
  }

  /**
   * Initialize the Mini App
   */
  public async init(): Promise<void> {
    if (this.initialized || typeof window === 'undefined') return;

    try {
      // Wait for WebApp to be loaded
      if (!this.webApp) {
        const module = await import('@twa-dev/sdk');
        this.webApp = module.default;
      }

      // Check if we're actually in Telegram
      if (!window.Telegram?.WebApp) {
        console.warn('Not running in Telegram WebApp environment');
        return;
      }

      // Initialize the WebApp
      this.webApp.ready();
      
      // Set up theme
      this.webApp.setHeaderColor('secondary_bg_color');
      this.webApp.setBackgroundColor('bg_color');
      
      // Expand the app
      this.webApp.expand();
      
      // Get user data
      this.user = this.webApp.initDataUnsafe?.user || null;
      
      this.initialized = true;
      console.log('Telegram Mini App initialized', { user: this.user });
    } catch (error) {
      console.error('Failed to initialize Telegram Mini App:', error);
    }
  }

  /**
   * Get current user
   */
  public getUser(): TelegramUser | null {
    return this.user;
  }

  /**
   * Get init data for authentication
   */
  public getInitData(): string {
    if (!this.webApp || typeof window === 'undefined') return '';
    return this.webApp.initData || '';
  }

  /**
   * Get init data unsafe (for development)
   */
  public getInitDataUnsafe(): TelegramWebAppInitData | null {
    if (!this.webApp || typeof window === 'undefined') return null;
    return this.webApp.initDataUnsafe || null;
  }

  /**
   * Show alert
   */
  public showAlert(message: string): void {
    if (!this.webApp || typeof window === 'undefined') {
      console.log('Alert:', message);
      return;
    }
    this.webApp.showAlert(message);
  }

  /**
   * Show confirm dialog
   */
  public showConfirm(message: string): Promise<boolean> {
    if (!this.webApp || typeof window === 'undefined') {
      return Promise.resolve(false);
    }
    return new Promise((resolve) => {
      this.webApp.showConfirm(message, resolve);
    });
  }

  /**
   * Show popup
   */
  public showPopup(params: {
    title?: string;
    message: string;
    buttons?: Array<{ id?: string; type?: 'default' | 'destructive'; text: string }>;
  }): Promise<string | null> {
    if (!this.webApp || typeof window === 'undefined') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      this.webApp.showPopup(params, resolve);
    });
  }

  /**
   * Close the Mini App
   */
  public close(): void {
    if (!this.webApp || typeof window === 'undefined') return;
    this.webApp.close();
  }

  /**
   * Send data to bot
   */
  public sendData(data: string): void {
    if (!this.webApp || typeof window === 'undefined') return;
    this.webApp.sendData(data);
  }

  /**
   * Open link
   */
  public openLink(url: string, options?: { try_instant_view?: boolean }): void {
    if (!this.webApp || typeof window === 'undefined') return;
    this.webApp.openLink(url, options);
  }

  /**
   * Open Telegram link
   */
  public openTelegramLink(url: string): void {
    if (!this.webApp || typeof window === 'undefined') return;
    this.webApp.openTelegramLink(url);
  }

  /**
   * Check if running in Telegram
   */
  public isInTelegram(): boolean {
    return typeof window !== 'undefined' && !!window.Telegram?.WebApp;
  }

  /**
   * Get theme params
   */
  public getThemeParams() {
    if (!this.webApp || typeof window === 'undefined') return {};
    return this.webApp.themeParams;
  }

  /**
   * Enable main button
   */
  public enableMainButton(text: string, onClick: () => void): void {
    if (!this.webApp || typeof window === 'undefined') return;
    const mainButton = this.webApp.MainButton;
    mainButton.setText(text);
    mainButton.show();
    mainButton.onClick(onClick);
  }

  /**
   * Disable main button
   */
  public disableMainButton(): void {
    if (!this.webApp || typeof window === 'undefined') return;
    const mainButton = this.webApp.MainButton;
    mainButton.hide();
    mainButton.offClick();
  }

  /**
   * Enable back button
   */
  public enableBackButton(onClick: () => void): void {
    if (!this.webApp || typeof window === 'undefined') return;
    const backButton = this.webApp.BackButton;
    backButton.show();
    backButton.onClick(onClick);
  }

  /**
   * Disable back button
   */
  public disableBackButton(): void {
    if (!this.webApp || typeof window === 'undefined') return;
    const backButton = this.webApp.BackButton;
    backButton.hide();
    backButton.offClick();
  }

  /**
   * Set viewport height
   */
  public setViewportHeight(): void {
    if (!this.webApp || typeof window === 'undefined') return;
    try {
      const vh = this.webApp.viewportHeight;
      document.documentElement.style.setProperty('--tg-viewport-height', `${vh}px`);
    } catch (error) {
      console.warn('Could not set viewport height:', error);
    }
  }
}

// Export singleton instance
export const telegram = TelegramMiniApp.getInstance();

// Export for easier imports
export default telegram;
