import React, { createContext, useState, useEffect, useCallback } from 'react';
import authService from '../services/authService';
import { getStoredToken, setStoredToken, getFileUrl } from '../services/apiClient';

export const AuthContext = createContext();
export { getFileUrl };

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const profile = await authService.getMe();
      setUser(profile);
    } catch (err) {
      console.warn('Failed to fetch user:', err.message);
      if (err.status === 401 || err.status === 403) {
        setStoredToken(null);
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [fetchUser]);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (userData) => {
    const data = await authService.register(userData);
    setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};
