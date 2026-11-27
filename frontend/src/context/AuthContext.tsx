'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { User, Role } from '../types';
import { api, AUTH_TOKEN_KEY, AUTH_USER_KEY } from '../lib/api';
import { supabase } from '../lib/supabase';
import { getStorageItem, setStorageItem, removeStorageItem } from '../lib/storage';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, role?: Role) => Promise<void>;
  register: (data: { email: string; password: string; name: string; role: Role }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function clearStoredAuth() {
  removeStorageItem(AUTH_TOKEN_KEY);
  removeStorageItem(AUTH_USER_KEY);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let active = true;

    async function loadUserFromStorage() {
      const storedToken = getStorageItem(AUTH_TOKEN_KEY);
      const storedUser = getStorageItem(AUTH_USER_KEY);

      if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser) as User;
          if (active) setUser(parsed);
        } catch {
          removeStorageItem(AUTH_USER_KEY);
        }
      }

      if (!storedToken) {
        if (active) setIsLoading(false);
        return;
      }

      if (active) setToken(storedToken);
      try {
        const profile = await api.get<User>('/auth/me');
        if (!active) return;
        setUser(profile);
        setStorageItem(AUTH_USER_KEY, JSON.stringify(profile));
      } catch {
        if (!active) return;
        clearStoredAuth();
        setUser(null);
        setToken(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadUserFromStorage();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoading && user) {
      const isPublicLandingOrAuthPage =
        pathname === '/' || pathname === '/login' || pathname === '/register';

      if (isPublicLandingOrAuthPage) {
        router.replace(user.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
      }
    }
  }, [user, isLoading, pathname, router]);

  const handleAuthSuccess = useCallback(
    (userData: User, accessToken: string) => {
      setStorageItem(AUTH_TOKEN_KEY, accessToken);
      setStorageItem(AUTH_USER_KEY, JSON.stringify(userData));
      setUser(userData);
      setToken(accessToken);
      router.push(userData.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
    },
    [router],
  );

  const login = useCallback(
    async (email: string, password: string, role?: Role) => {
      setIsLoading(true);
      try {
        const cleanEmail = email.trim().toLowerCase();

        // Attempt Supabase Auth sign-in first when configured
        if (supabase) {
          const { data: sbData, error: sbError } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });

          if (!sbError && sbData.session?.access_token) {
            const res = await api.post<{ user: User; accessToken: string }>(
              '/auth/supabase-session',
              {
                accessToken: sbData.session.access_token,
                expectedRole: role,
              },
            );
            handleAuthSuccess(res.user, res.accessToken);
            return;
          }
        }

        const res = await api.post<{ user: User; accessToken: string }>('/auth/login', {
          email: cleanEmail,
          password,
          role,
        });
        handleAuthSuccess(res.user, res.accessToken);
      } finally {
        setIsLoading(false);
      }
    },
    [handleAuthSuccess],
  );

  const register = useCallback(
    async (data: { email: string; password: string; name: string; role: Role }) => {
      setIsLoading(true);
      try {
        const res = await api.post<{ user: User; accessToken: string }>('/auth/register', data);

        // Keep browser Supabase Auth session aligned when configured
        if (supabase) {
          await supabase.auth
            .signInWithPassword({
              email: data.email.trim().toLowerCase(),
              password: data.password,
            })
            .catch(() => undefined);
        }

        handleAuthSuccess(res.user, res.accessToken);
      } finally {
        setIsLoading(false);
      }
    },
    [handleAuthSuccess],
  );

  const logout = useCallback(() => {
    clearStoredAuth();
    setUser(null);
    setToken(null);
    if (supabase) {
      supabase.auth.signOut().catch(() => undefined);
    }
    router.push('/login');
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
