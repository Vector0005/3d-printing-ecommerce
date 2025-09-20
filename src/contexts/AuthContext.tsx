import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { apiClient, userApi } from '../services/api';
import { tokenManager } from '../utils/tokenManager';

// Types
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'CUSTOMER' | 'ADMIN';
  phone?: string;
  isVerified: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
}

// Action types
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' }
  | { type: 'UPDATE_USER'; payload: User };

// Initial state
const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('auth_token'),
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'AUTH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'AUTH_FAILURE':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: action.payload,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider component
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state on app load
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Initialize token manager
        tokenManager.initialize();
        
        // Set up token expiry callback
        tokenManager.setOnTokenExpired(() => {
          dispatch({ type: 'LOGOUT' });
          apiClient.setAuthToken(null);
        });
        
        // Check for stored token and validate
        const token = tokenManager.getToken();
        const userData = tokenManager.getUserData();
        
        if (token && userData && tokenManager.isAuthenticated()) {
          apiClient.setAuthToken(token);
          
          // Validate token by fetching fresh user profile
          const response = await userApi.getProfile();
          if (response.success && response.data) {
            dispatch({ type: 'AUTH_SUCCESS', payload: { user: response.data.user, token } });
          } else {
            // Token is invalid, clear everything
            tokenManager.clearToken();
            apiClient.setAuthToken(null);
            dispatch({ type: 'LOGOUT' });
          }
        } else {
          // No valid token found
          tokenManager.clearToken();
          apiClient.setAuthToken(null);
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
        tokenManager.clearToken();
        apiClient.setAuthToken(null);
        dispatch({ type: 'LOGOUT' });
      }
    };

    initializeAuth();
  }, []);

  // Set token in API client when it changes
  useEffect(() => {
    apiClient.setAuthToken(state.token);
  }, [state.token]);

  const verifyToken = async (token: string) => {
    try {
      dispatch({ type: 'AUTH_START' });
      apiClient.setAuthToken(token);
      
      const response = await apiClient.get<{ user: User }>('/api/users/profile');
      
      if (response.success && response.data) {
        dispatch({
          type: 'AUTH_SUCCESS',
          payload: { user: response.data.user, token },
        });
      } else {
        throw new Error('Invalid token');
      }
    } catch (error) {
      localStorage.removeItem('auth_token');
      dispatch({ type: 'AUTH_FAILURE', payload: 'Session expired' });
    }
  };

  const login = async (credentials: LoginCredentials) => {
    try {
      dispatch({ type: 'AUTH_START' });
      
      const response = await userApi.login(credentials);
      

      
      // Handle both wrapped and direct response formats
      // Backend returns { message, user, token }, API client wraps as { success: true, data: { message, user, token } }
      if (response.success && response.data) {
        const { user, token } = response.data;
        
        if (user && token) {
          // Parse token to get expiry time
          const tokenPayload = tokenManager.parseToken(token);
          const expiresAt = tokenPayload?.exp ? tokenPayload.exp * 1000 : Date.now() + 24 * 60 * 60 * 1000; // Default 24h
          
          tokenManager.setToken({ token, expiresAt });
          tokenManager.setUserData(user);
          apiClient.setAuthToken(token);
          dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
          return;
        }
      }
      
      // If we get here, the response format is invalid
      console.error('Login response validation failed:', {
        success: response.success,
        hasData: !!response.data,
        hasUser: response.data?.user,
        hasToken: response.data?.token,
        actualData: response.data,
        error: response.error
      });
      throw new Error(response.error || 'Login failed - invalid response format');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Login failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    try {
      dispatch({ type: 'AUTH_START' });
      
      const response = await userApi.register(data);
      
      // Backend returns { message, user, token } - handle both wrapped and direct response
      const responseData = response.data || response;
      if (response.success && responseData && responseData.user && responseData.token) {
         const { user, token } = responseData;
         
         // Parse token to get expiry time
         const tokenPayload = tokenManager.parseToken(token);
         const expiresAt = tokenPayload?.exp ? tokenPayload.exp * 1000 : Date.now() + 24 * 60 * 60 * 1000; // Default 24h
         
         tokenManager.setToken({ token, expiresAt });
         tokenManager.setUserData(user);
         apiClient.setAuthToken(token);
         dispatch({ type: 'AUTH_SUCCESS', payload: { user, token } });
      } else {
        throw new Error('Registration failed - invalid response format');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const logout = () => {
    tokenManager.clearToken();
    apiClient.setAuthToken(null);
    dispatch({ type: 'LOGOUT' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      const response = await userApi.updateProfile(data);
      
      if (response.success && response.data) {
        const updatedUser = response.data.user;
        tokenManager.setUserData(updatedUser);
        dispatch({ type: 'UPDATE_USER', payload: updatedUser });
      } else {
        throw new Error(response.error || 'Profile update failed');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Profile update failed';
      dispatch({ type: 'AUTH_FAILURE', payload: errorMessage });
      throw error;
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    register,
    logout,
    clearError,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}