import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../types';
import { getStoredToken, setStoredToken, setOnUnauthorized } from '../api/apollo';

const USER_STORAGE_KEY = 'qik_user';

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const setUser = useCallback((u: User) => setUserState(u), []);

  const login = useCallback((u: User, t: string) => {
    setUserState(u);
    setTokenState(t);
    setStoredToken(t);
    AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(u));
  }, []);

  const logout = useCallback(() => {
    setUserState(null);
    setTokenState(null);
    setStoredToken(null);
    AsyncStorage.removeItem(USER_STORAGE_KEY);
  }, []);

  useEffect(() => {
    getStoredToken().then(async (stored) => {
      if (!stored) {
        setLoading(false);
        return;
      }
      setTokenState(stored);
      try {
        const raw = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (raw) setUserState(JSON.parse(raw));
      } catch {}
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setOnUnauthorized(logout);
    return () => setOnUnauthorized(null);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, setUser }}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
