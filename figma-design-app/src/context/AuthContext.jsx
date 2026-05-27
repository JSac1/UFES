import React, { createContext, useContext, useCallback } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const useApiCall = () => {
  return useCallback(async (url, options = {}) => {
    const sessionId = localStorage.getItem('sessionID') || 'None';
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };
    
    if (sessionId) {
      headers['Authorization'] = `Bearer ${sessionId}`;
    } else {
    }
    
    console.log('Final headers:', headers);
    
    const response = await fetch(url, {
      ...options,
      headers
    });
    if (response.status === 401) {
      localStorage.removeItem('sessionID');
      return null;
    }
    if (!response.ok) throw new Error('API call failed');
    return response.json();
  }, []);
};