import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

// Configure axios for API calls
export const API_BASE_URL = import.meta.env.VITE_API_URL || window.location.origin;
axios.defaults.baseURL = API_BASE_URL;

export const getFileUrl = (filename) => {
  if (!filename) return '';
  if (filename.startsWith('data:') || filename.startsWith('http')) return filename;
  return `${API_BASE_URL}/api/uploads/${filename}`;
};

// Add request timeout and error handling
// Increased timeout to 60s to allow for large file uploads (Base64 conversion is heavy)
axios.defaults.timeout = 60000;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const res = await axios.get('/api/users/me');
      setUser(res.data);
    } catch (err) {
      console.warn('Failed to fetch user:', err.message);
      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const res = await axios.post('/api/users/login', { email, password });
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      setUser(res.data.user);
      return res.data.user;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
        throw new Error('System connectivity issue - Please ensure the backend server is operational');
      }
      throw new Error(message);
    }
  };

  const register = async (userData) => {
    try {
      const res = await axios.post('/api/users/register', userData);
      localStorage.setItem('token', res.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      setUser(res.data.user);
      return res.data.user;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      if (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK') {
        throw new Error('System connectivity issue - Please ensure the backend server is operational');
      }
      throw new Error(message);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, fetchUser }}>
      {children}
    </AuthContext.Provider>
  );
};
