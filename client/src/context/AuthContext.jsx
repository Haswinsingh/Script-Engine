import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);

  // Auto verify session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const currentToken = getAuthToken();
      if (!currentToken) {
        setUser(null);
        setTokenState(null);
        setLoading(false);
        return;
      }

      try {
        const data = await api.get('/auth/me');
        if (data && data.user) {
          setUser(data.user);
          setTokenState(currentToken);
        } else {
          setUser(null);
          setTokenState(null);
          setAuthToken(null);
        }
      } catch (err) {
        // Invalid or expired token -> clear session
        setUser(null);
        setTokenState(null);
        setAuthToken(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await api.post('/auth/login', { email, password });
      if (data.token && data.user) {
        setAuthToken(data.token);
        setTokenState(data.token);
        setUser(data.user);
      }
      return data;
    } catch (err) {
      throw err;
    }
  };

  const signup = async (name, email, password, avatar) => {
    try {
      const data = await api.post('/auth/signup', { name, email, password, avatar });
      if (data.token && data.user) {
        setAuthToken(data.token);
        setTokenState(data.token);
        setUser(data.user);
      }
      return data;
    } catch (err) {
      throw err;
    }
  };

  const logout = () => {
    setAuthToken(null);
    setTokenState(null);
    setUser(null);
  };

  const updateUserProfile = async (updatedData) => {
    try {
      const data = await api.put('/users/profile', updatedData);
      if (data && data.user) {
        setUser((prev) => ({ ...prev, ...data.user }));
      }
    } catch (err) {
      setUser((prev) => ({ ...prev, ...updatedData }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        updateUserProfile,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
