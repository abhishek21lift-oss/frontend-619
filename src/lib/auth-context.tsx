// src/lib/auth-context.tsx
// ──────────────────────────────────────────────────────────────
//  React context that:
//   • Stores the logged-in user and JWT token in localStorage
//   • Provides login() and logout() helpers to all components
//   • On mount, checks localStorage so the user stays logged in
//     after a page refresh
// ──────────────────────────────────────────────────────────────
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi, User } from './api';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

// Create the context with a default (empty) value
const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  loading: true,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]     = useState<User | null>(null);
  const [token, setToken]   = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // On first render: restore session from localStorage
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser  = localStorage.getItem('user');
    if (savedToken && savedUser) {
      try {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
      } catch {
        // Corrupted data — clear it
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  // login — calls API, saves token + user to state and localStorage
  async function login(email: string, password: string) {
    const data = await authApi.login(email, password);
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }

  // logout — clears everything
  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — shortcut for components: const { user } = useAuth()
export function useAuth() {
  return useContext(AuthContext);
}
