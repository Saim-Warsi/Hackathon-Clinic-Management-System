import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import axiosClient from '../api/axiosClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const stored = localStorage.getItem('clinic_auth');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await axiosClient.post('/auth/login', { email, password });
      setAuth(data);
      localStorage.setItem('clinic_auth', JSON.stringify(data));
      return { ok: true, data };
    } catch (error) {
      return {
        ok: false,
        message: error.response?.data?.message || 'Login failed',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (payload) => {
    setLoading(true);
    try {
      const { data } = await axiosClient.post('/auth/register', payload);
      setAuth(data);
      localStorage.setItem('clinic_auth', JSON.stringify(data));
      return { ok: true, data };
    } catch (error) {
      return {
        ok: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuth(null);
    localStorage.removeItem('clinic_auth');
  };

  useEffect(() => {
    if (!auth?.token) return;

    const validate = async () => {
      try {
        const { data } = await axiosClient.get('/auth/me');
        setAuth((prev) => ({ ...prev, ...data, token: prev.token }));
      } catch {
        logout();
      }
    };

    validate();
  }, [auth?.token]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== 'clinic_auth') return;

      if (!event.newValue) {
        setAuth(null);
        return;
      }

      try {
        setAuth(JSON.parse(event.newValue));
      } catch {
        setAuth(null);
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(
    () => ({ auth, loading, login, register, logout, isAuthenticated: Boolean(auth?.token) }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
