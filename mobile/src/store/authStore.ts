import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiClient } from '../services/apiClient';

interface User {
  id: number;
  email: string;
  role: string;
  token: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
  
  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, role: string) => Promise<void>;
  logout: () => Promise<void>;
  restoreToken: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  token: null,

  /**
   * Login user
   */
  login: async (email: string, password: string) => {
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      
      const user: User = {
        id: response.data.userId,
        email: response.data.email,
        role: response.data.role,
        token: response.data.token,
      };
      
      // Store token
      await AsyncStorage.setItem('authToken', response.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      // Set axios default header
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
      
      set({
        user,
        token: response.data.token,
        isAuthenticated: true,
      });
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  /**
   * Register new user
   */
  register: async (email: string, password: string, fullName: string, role: string) => {
    try {
      const response = await apiClient.post('/auth/register', {
        email,
        password,
        fullName,
        role,
      });
      
      // Auto login after registration
      const loginResponse = await apiClient.post('/auth/login', { email, password });
      
      const user: User = {
        id: loginResponse.data.userId,
        email: loginResponse.data.email,
        role: loginResponse.data.role,
        token: loginResponse.data.token,
      };
      
      await AsyncStorage.setItem('authToken', loginResponse.data.token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${loginResponse.data.token}`;
      
      set({
        user,
        token: loginResponse.data.token,
        isAuthenticated: true,
      });
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
      
      delete apiClient.defaults.headers.common['Authorization'];
      
      set({
        user: null,
        token: null,
        isAuthenticated: false,
      });
    }
  },

  /**
   * Restore token from storage on app launch
   */
  restoreToken: async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const userStr = await AsyncStorage.getItem('user');
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error('Token restore error:', error);
      set({ isLoading: false });
    }
  },

  /**
   * Set user
   */
  setUser: (user: User) => {
    set({ user });
  },
}));
