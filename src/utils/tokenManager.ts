// Token Management Utility

const TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';
const USER_KEY = 'user_data';

export interface TokenData {
  token: string;
  refreshToken?: string;
  expiresAt: number;
}

export class TokenManager {
  private static instance: TokenManager;
  private refreshTimer: NodeJS.Timeout | null = null;
  private onTokenExpired?: () => void;

  private constructor() {}

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  // Set callback for when token expires
  setOnTokenExpired(callback: () => void) {
    this.onTokenExpired = callback;
  }

  // Store token with automatic expiry handling
  setToken(tokenData: TokenData): void {
    try {
      localStorage.setItem(TOKEN_KEY, tokenData.token);
      
      if (tokenData.refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, tokenData.refreshToken);
      }
      
      // Store expiry time
      localStorage.setItem(`${TOKEN_KEY}_expires`, tokenData.expiresAt.toString());
      
      // Set up automatic refresh/logout
      this.scheduleTokenRefresh(tokenData.expiresAt);
    } catch (error) {
      console.error('Failed to store token:', error);
    }
  }

  // Get current token
  getToken(): string | null {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      
      if (!token) {
        return null;
      }
      
      // Check if token is expired
      if (this.isTokenExpired()) {
        this.clearToken();
        return null;
      }
      
      return token;
    } catch (error) {
      console.error('Failed to get token:', error);
      return null;
    }
  }

  // Get refresh token
  getRefreshToken(): string | null {
    try {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  }

  // Check if token is expired
  isTokenExpired(): boolean {
    try {
      const expiresAt = localStorage.getItem(`${TOKEN_KEY}_expires`);
      
      if (!expiresAt) {
        return true;
      }
      
      const expiryTime = parseInt(expiresAt, 10);
      const currentTime = Date.now();
      
      // Add 5 minute buffer before actual expiry
      return currentTime >= (expiryTime - 5 * 60 * 1000);
    } catch (error) {
      console.error('Failed to check token expiry:', error);
      return true;
    }
  }

  // Get time until token expires (in milliseconds)
  getTimeUntilExpiry(): number {
    try {
      const expiresAt = localStorage.getItem(`${TOKEN_KEY}_expires`);
      
      if (!expiresAt) {
        return 0;
      }
      
      const expiryTime = parseInt(expiresAt, 10);
      const currentTime = Date.now();
      
      return Math.max(0, expiryTime - currentTime);
    } catch (error) {
      console.error('Failed to get time until expiry:', error);
      return 0;
    }
  }

  // Schedule automatic token refresh or logout
  private scheduleTokenRefresh(expiresAt: number): void {
    // Clear existing timer
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }
    
    const currentTime = Date.now();
    const timeUntilExpiry = expiresAt - currentTime;
    
    // Schedule logout 5 minutes before expiry
    const logoutTime = Math.max(0, timeUntilExpiry - 5 * 60 * 1000);
    
    this.refreshTimer = setTimeout(() => {
      console.log('Token expired, logging out...');
      this.clearToken();
      this.onTokenExpired?.();
    }, logoutTime);
  }

  // Clear all token data
  clearToken(): void {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(`${TOKEN_KEY}_expires`);
      localStorage.removeItem(USER_KEY);
      
      // Clear refresh timer
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer);
        this.refreshTimer = null;
      }
    } catch (error) {
      console.error('Failed to clear token:', error);
    }
  }

  // Store user data
  setUserData(userData: any): void {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } catch (error) {
      console.error('Failed to store user data:', error);
    }
  }

  // Get user data
  getUserData(): any | null {
    try {
      const userData = localStorage.getItem(USER_KEY);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Failed to get user data:', error);
      return null;
    }
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = this.getToken();
    return token !== null && !this.isTokenExpired();
  }

  // Parse JWT token to get payload (without verification)
  parseToken(token?: string): any | null {
    try {
      const tokenToParse = token || this.getToken();
      
      if (!tokenToParse) {
        return null;
      }
      
      const parts = tokenToParse.split('.');
      
      if (parts.length !== 3) {
        return null;
      }
      
      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      
      return JSON.parse(decoded);
    } catch (error) {
      console.error('Failed to parse token:', error);
      return null;
    }
  }

  // Initialize token manager (call on app startup)
  initialize(): void {
    const token = this.getToken();
    
    if (token) {
      const expiresAt = localStorage.getItem(`${TOKEN_KEY}_expires`);
      
      if (expiresAt) {
        const expiryTime = parseInt(expiresAt, 10);
        this.scheduleTokenRefresh(expiryTime);
      }
    }
  }
}

// Export singleton instance
export const tokenManager = TokenManager.getInstance();
export default tokenManager;