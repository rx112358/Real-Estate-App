'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [tokenType, setTokenType] = useState(null); // 'ADMIN', 'USER', or 'GUEST'
  const [loading, setLoading] = useState(true);

  // Load token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    const savedTokenType = localStorage.getItem('tokenType');
    if (savedToken && savedTokenType) {
      setToken(savedToken);
      setTokenType(savedTokenType);
    }
    setLoading(false);
  }, []);

  const loginAsAdmin = (adminToken) => {
    localStorage.setItem('authToken', adminToken);
    localStorage.setItem('tokenType', 'ADMIN');
    setToken(adminToken);
    setTokenType('ADMIN');
  };

  const loginAsUser = (userToken) => {
    localStorage.setItem('authToken', userToken);
    localStorage.setItem('tokenType', 'USER');
    setToken(userToken);
    setTokenType('USER');
  };

  const loginAsGuest = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('tokenType');
    setToken(null);
    setTokenType('GUEST');
  };

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('tokenType');
    setToken(null);
    setTokenType(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        tokenType,
        loading,
        loginAsAdmin,
        loginAsUser,
        loginAsGuest,
        logout,
        isAdmin: tokenType === 'ADMIN',
        isUser: tokenType === 'USER',
        isGuest: tokenType === 'GUEST',
        isAuthenticated: tokenType !== null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
