// src/AuthContext.jsx
import React, {
  useState,
  useEffect,
  useCallback,
} from 'react';
import { apiClient, getAuthConfig } from './lib/api.js';
import { useDemo } from './hooks/useDemo.js';

import { AuthContext } from './hooks/useAuth.js';

export function AuthProvider({ children }) {
  const { isDemoMode, isPublicDemo } = useDemo();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(!isDemoMode);
  const [token, setToken] = useState(null);
  const [favorites, setFavorites] = useState([]);

  // Load favorites from backend
  const loadFavorites = useCallback(
    async (authToken) => {
      const effectiveToken = authToken || token;
      if (!effectiveToken || isDemoMode) return;
      try {
        const response = await apiClient.get(
          '/favorites',
          getAuthConfig(effectiveToken),
        );
        if (response.data.success) {
          setFavorites(response.data.data || []);
        }
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    },
    [token, isDemoMode],
  );

  // Load token and user from localStorage when app initializes
  useEffect(() => {
    let active = true;

    const loadUser = async () => {
      if (isDemoMode) {
        if (active) setIsLoading(false);
        return;
      }

      const savedToken = localStorage.getItem('token');

      if (savedToken) {
        try {
          const response = await apiClient.get(
            '/auth/me',
            getAuthConfig(savedToken),
          );

          if (!active) return;

          if (response.data.success) {
            setUser(response.data.user);
            setToken(savedToken);
            const favRes = await apiClient.get(
              '/favorites',
              getAuthConfig(savedToken),
            );
            if (active && favRes.data.success) {
              setFavorites(favRes.data.data || []);
            }
          } else {
            localStorage.removeItem('token');
          }
        } catch (error) {
          console.error('Error loading user:', error);
          if (error.response?.status === 401) {
            localStorage.removeItem('token');
          }
        }
      }

      if (active) {
        setIsLoading(false);
      }
    };

    loadUser();
    return () => {
      active = false;
    };
  }, [isDemoMode]);

  // Toggle favorite product
  const toggleFavorite = async (productId) => {
    if (isDemoMode) {
      return {
        success: false,
        error: isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không lưu sản phẩm yêu thích.'
          : 'Chế độ dữ liệu mẫu không lưu yêu thích lên máy chủ.',
      };
    }

    if (!token) return { success: false, error: 'Vui lòng đăng nhập' };

    try {
      const response = await apiClient.put(
        `/favorites/${productId}/toggle`,
        {},
        getAuthConfig(token),
      );

      if (response.data.success) {
        // Reload populated favorites so product details stay intact on /favorites
        await loadFavorites(token);
        return {
          success: true,
          isFavorited: response.data.isFavorited,
          message: response.data.message,
        };
      }
      return { success: false, error: 'Không thể cập nhật yêu thích' };
    } catch (error) {
      console.error('Error toggling favorite:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Lỗi khi cập nhật yêu thích',
      };
    }
  };

  // Check if product is in favorites
  const isFavorited = (productId) => {
    return favorites.some(
      (fav) => fav.productId?.toString() === productId?.toString(),
    );
  };

  // Login (email or username)
  const login = async (emailOrUsername, password) => {
    if (isDemoMode) {
      return {
        success: false,
        error: isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không hỗ trợ đăng nhập.'
          : 'Đang ở chế độ dữ liệu mẫu cục bộ. Vui lòng quay lại dữ liệu thật để đăng nhập.',
      };
    }

    try {
      const response = await apiClient.post('/auth/login', {
        emailOrUsername,
        password,
      });

      if (response.data.success) {
        const { user: loggedInUser, token: newToken } = response.data;

        setUser(loggedInUser);
        setToken(newToken);
        localStorage.setItem('token', newToken);

        await loadFavorites(newToken);
        return { success: true };
      }
      return { success: false, error: 'Đăng nhập thất bại' };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Đăng nhập thất bại';
      return { success: false, error: errorMessage };
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);
    setFavorites([]);
    if (!isDemoMode) {
      localStorage.removeItem('token');
    }
  };

  // Refresh user data from backend (memoized to prevent effect loops)
  const refreshUser = useCallback(async () => {
    if (isDemoMode) return;
    const savedToken = localStorage.getItem('token') || token;
    if (!savedToken) return;
    try {
      const response = await apiClient.get(
        '/auth/me',
        getAuthConfig(savedToken),
      );
      if (response.data.success) {
        setUser(response.data.user);
      }
    } catch (err) {
      console.error('Error refreshing user:', err);
    }
  }, [token, isDemoMode]);

  // Register
  const register = async (name, email, username, password) => {
    if (isDemoMode) {
      return {
        success: false,
        error: isPublicDemo
          ? 'Bản xem trước công khai chỉ đọc không hỗ trợ đăng ký tài khoản.'
          : 'Đang ở chế độ dữ liệu mẫu cục bộ. Vui lòng quay lại dữ liệu thật để đăng ký.',
      };
    }

    try {
      const response = await apiClient.post('/auth/register', {
        name,
        email,
        username,
        password,
      });

      if (response.data.success) {
        const { user: newUser, token: newToken } = response.data;

        setUser(newUser);
        setToken(newToken);
        localStorage.setItem('token', newToken);

        return { success: true };
      }
      return { success: false, error: 'Đăng ký thất bại' };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Đăng ký thất bại';
      return { success: false, error: errorMessage };
    }
  };

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user,
    favorites,
    login,
    logout,
    register,
    refreshUser,
    toggleFavorite,
    isFavorited,
    loadFavorites,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
