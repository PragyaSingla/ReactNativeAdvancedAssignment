import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import EncryptedStorage from 'react-native-encrypted-storage';
import { Alert } from 'react-native';

// Types
interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

// Constants
const TOKEN_KEY = 'jwt_token';
const USER_KEY = 'user_data';
const AUTH_API_URL = 'https://reqres.in/api';
const API_KEY = 'reqres-free-v1'; // API key for authentication

// Create Context
const AuthContext = createContext<AuthContextType | null>(null);

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth Provider Component
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Store token and user data securely
  const storeAuthData = async (token: string, user: User) => {
    try {
      await EncryptedStorage.setItem(TOKEN_KEY, token);
      await EncryptedStorage.setItem(USER_KEY, JSON.stringify(user));
      console.log('Auth data stored securely');
    } catch (error) {
      console.error('Error storing auth data:', error);
      throw new Error('Failed to store authentication data');
    }
  };

  // Retrieve stored auth data
  const getStoredAuthData = async (): Promise<{ token: string; user: User } | null> => {
    try {
      const token = await EncryptedStorage.getItem(TOKEN_KEY);
      const userData = await EncryptedStorage.getItem(USER_KEY);

      if (token && userData) {
        const user = JSON.parse(userData);
        return { token, user };
      }
      return null;
    } catch (error) {
      console.error('Error retrieving auth data:', error);
      return null;
    }
  };

  // Clear stored auth data
  const clearAuthData = async () => {
    try {
      await EncryptedStorage.removeItem(TOKEN_KEY);
      await EncryptedStorage.removeItem(USER_KEY);
      console.log('Auth data cleared');
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  };

  // Login function
  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));

      // Call reqres.in login API
      const response = await fetch(`${AUTH_API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_KEY,
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        // Get user data from reqres.in
        const userResponse = await fetch(`${AUTH_API_URL}/users/2`, {
          headers: {
            'X-API-Key': API_KEY,
          },
        });
        const userData = await userResponse.json();

        const user: User = {
          id: userData.data.id,
          email: userData.data.email,
          firstName: userData.data.first_name,
          lastName: userData.data.last_name,
          avatar: userData.data.avatar,
        };

        // Store auth data securely
        await storeAuthData(data.token, user);

        // Update state
        setAuthState({
          user,
          token: data.token,
          isLoading: false,
          isAuthenticated: true,
        });

        console.log('Login successful');
        return true;
      } else {
        // Handle login error
        const errorMessage = data.error || 'Login failed';
        Alert.alert('Login Failed', errorMessage);
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Login Error', 'Network error occurred. Please try again.');
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return false;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));
      
      await clearAuthData();
      
      setAuthState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });

      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
      setAuthState(prev => ({ ...prev, isLoading: false }));
    }
  };

  // Check authentication status (for auto-login)
  const checkAuthStatus = async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true }));

      const storedAuthData = await getStoredAuthData();

      if (storedAuthData) {
        // Validate token by making a test API call
        const response = await fetch(`${AUTH_API_URL}/users/2`, {
          headers: {
            'Authorization': `Bearer ${storedAuthData.token}`,
            'X-API-Key': API_KEY,
          },
        });

        if (response.ok) {
          // Token is valid, restore auth state
          setAuthState({
            user: storedAuthData.user,
            token: storedAuthData.token,
            isLoading: false,
            isAuthenticated: true,
          });
          console.log('Auto-login successful');
        } else {
          // Token is invalid, clear stored data
          await clearAuthData();
          setAuthState({
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
          });
          console.log('Token invalid, cleared auth data');
        }
      } else {
        // No stored auth data
        setAuthState({
          user: null,
          token: null,
          isLoading: false,
          isAuthenticated: false,
        });
        console.log('No stored auth data found');
      }
    } catch (error) {
      console.error('Auth check error:', error);
      await clearAuthData();
      setAuthState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  };

  // Check auth status on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const contextValue: AuthContextType = {
    ...authState,
    login,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;