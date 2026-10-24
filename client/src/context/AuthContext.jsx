import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, getAuthToken, setAuthToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setTokenState] = useState(getAuthToken());
  const [loading, setLoading] = useState(true);

  // Auto verify session on mount
  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      const currentToken = getAuthToken();
      if (!currentToken) {
        if (isMounted) {
          setUser(null);
          setTokenState(null);
          setLoading(false);
        }
        return;
      }

      try {
        const data = await api.get('/auth/me');
        if (isMounted) {
          if (data && data.user) {
            setUser(data.user);
            setTokenState(currentToken);
          } else {
            setUser(null);
            setTokenState(null);
            setAuthToken(null);
          }
        }
      } catch (err) {
        // Only invalidate stored token on 401 Unauthorized (expired / revoked)
        // If server is restarting or network temporarily fails (503 / 502 / TypeError), preserve session!
        if (err.status === 401) {
          if (isMounted) {
            setUser(null);
            setTokenState(null);
            setAuthToken(null);
          }
        } else {
          console.warn('[ScriptEngine Auth] Transient connection issue during session validation. Session retained.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password, rememberMe = true) => {
    try {
      const data = await api.post('/auth/login', { email, password, rememberMe });
      if (data.token && data.user) {
        setAuthToken(data.token, rememberMe);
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
        setAuthToken(data.token, true);
        setTokenState(data.token);
        setUser(data.user);
      }
      return data;
    } catch (err) {
      throw err;
    }
  };

  const loginWithGoogle = async (credential) => {
    try {
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      const data = await api.post('/auth/google', { credential, clientId });
      if (data.token && data.user) {
        setAuthToken(data.token, true);
        setTokenState(data.token);
        setUser(data.user);
      }
      return data;
    } catch (err) {
      throw err;
    }
  };

  const loginWithFacebook = async (accessToken, userID, confirmPassword = null) => {
    try {
      const data = await api.post('/auth/facebook', { accessToken, userID, confirmPassword });
      if (data.token && data.user) {
        setAuthToken(data.token, true);
        setTokenState(data.token);
        setUser(data.user);
      }
      return data;
    } catch (err) {
      throw err;
    }
  };

  const forgotPassword = async (email) => {
    return await api.post('/auth/forgot-password', { email });
  };

  const resetPassword = async (resetToken, newPassword) => {
    return await api.post('/auth/reset-password', { token: resetToken, newPassword });
  };

  const sendVerificationEmail = async (email) => {
    return await api.post('/auth/send-verification', { email });
  };

  const verifyEmail = async (verificationToken) => {
    const data = await api.post('/auth/verify-email', { token: verificationToken });
    if (user && data.isEmailVerified) {
      setUser((prev) => (prev ? { ...prev, isEmailVerified: true } : null));
    }
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (e) {
      // ignore logout network errors
    } finally {
      setAuthToken(null);
      setTokenState(null);
      setUser(null);
    }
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
        loginWithGoogle,
        loginWithFacebook,
        forgotPassword,
        resetPassword,
        sendVerificationEmail,
        verifyEmail,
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
