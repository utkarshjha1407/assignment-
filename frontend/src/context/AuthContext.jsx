import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, attachToken } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('auth');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    attachToken(auth?.token);
    if (auth) {
      localStorage.setItem('auth', JSON.stringify(auth));
    } else {
      localStorage.removeItem('auth');
    }
  }, [auth]);

  const login = async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    setAuth(data);
  };

  const signup = async (payload) => {
    const { data } = await api.post('/auth/signup', payload);
    setAuth(data);
  };

  const logout = () => setAuth(null);

  const value = useMemo(
    () => ({ auth, login, signup, logout, isAuthenticated: Boolean(auth?.token) }),
    [auth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
