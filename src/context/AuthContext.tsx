import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isBanned?: boolean;
  createdAt?: string;
}

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  loginUser: (email: string, password: string) => Promise<{ success: boolean; message: string }>;
  registerUser: (userData: any) => Promise<{ success: boolean; message: string }>;
  logoutUser: () => void;
  toasts: ToastMessage[];
  addToast: (text: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Set default axios base rules so API endpoints use our single consolidated proxy
axios.defaults.baseURL = '';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('novel_threads_token'));
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Simple Notification Toast trigger
  const addToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Configure default token interceptor on any axios requests
  useEffect(() => {
    if (token) {
      localStorage.setItem('novel_threads_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      localStorage.removeItem('novel_threads_token');
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Sync token check on startup
  useEffect(() => {
    const syncProfile = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get('/api/auth/me');
        if (res.data && res.data.success) {
          setUser(res.data.user);
        } else {
          // Token invalid, clear
          setToken(null);
          setUser(null);
        }
      } catch (err: any) {
        console.error('Session restore failure:', err);
        setToken(null);
        setUser(null);
        if (err.response && err.response.data && err.response.data.message) {
          addToast(err.response.data.message, 'error');
        }
      } finally {
        setLoading(false);
      }
    };
    syncProfile();
  }, [token]);

  const loginUser = async (email: string, password: string) => {
    try {
      const res = await axios.post('/api/auth/login', { email, password });
      if (res.data && res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        addToast(`Welcome back, ${res.data.user.name}!`, 'success');
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || 'Login failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Invalid email or password.';
      addToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const registerUser = async (userData: any) => {
    try {
      const res = await axios.post('/api/auth/register', userData);
      if (res.data && res.data.success) {
        setToken(res.data.token);
        setUser(res.data.user);
        addToast('Registration successful! Welcome to Novel Threads.', 'success');
        return { success: true, message: res.data.message };
      }
      return { success: false, message: res.data.message || 'Registration failed' };
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to complete registration.';
      addToast(msg, 'error');
      return { success: false, message: msg };
    }
  };

  const logoutUser = () => {
    setToken(null);
    setUser(null);
    addToast('Logged out successfully.', 'info');
  };

  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        loginUser,
        registerUser,
        logoutUser,
        toasts,
        addToast,
        removeToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be executed within an AuthProvider scope');
  }
  return context;
};
