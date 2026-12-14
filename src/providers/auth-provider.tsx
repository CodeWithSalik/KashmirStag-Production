'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
  mustSetPassword?: boolean;
}

export interface SignupResult {
  requiresOtp?: boolean;
  email?: string;
  message?: string;
}

interface AuthContextType {
  user: SessionUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<SessionUser | null>;
  signup: (name: string, email: string, password: string, otp?: string) => Promise<SignupResult>;
  requestOtp: (email: string) => Promise<{ email: string; expiresInMinutes: number }>;
  verifyOtp: (email: string, otp: string) => Promise<SessionUser | null>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.ok) {
        const data = await res.json();
        const userData = data.data?.user || data.user || null;
        setUser(userData);
      } else {
        setUser(null);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string): Promise<SessionUser | null> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login failed');
    const loggedInUser: SessionUser | null = data.data?.user || data.user || null;
    if (loggedInUser) {
      setUser(loggedInUser);
    }
    await refreshUser();
    return loggedInUser;
  };

  const signup = async (
    name: string,
    email: string,
    password: string,
    otp?: string
  ): Promise<SignupResult> => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(otp ? { otp: otp.trim() } : {}),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Signup failed');
    if (data.data?.requiresOtp) {
      return {
        requiresOtp: true,
        email: data.data.email,
        message: data.data.message,
      };
    }
    if (data.data?.user || data.user) {
      setUser(data.data?.user || data.user);
    }
    await refreshUser();
    return { requiresOtp: false };
  };

  const requestOtp = async (email: string) => {
    const res = await fetch('/api/auth/otp/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Unable to send verification code');
    return data.data;
  };

  const verifyOtp = async (email: string, otp: string): Promise<SessionUser | null> => {
    const res = await fetch('/api/auth/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Invalid verification code');
    const verifiedUser: SessionUser | null = data.data?.user || data.user || null;
    if (verifiedUser) {
      setUser(verifiedUser);
    }
    await refreshUser();
    return verifiedUser;
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    } finally {
      setUser(null);
      window.location.href = '/';
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, requestOtp, verifyOtp, logout, refreshUser }}>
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
