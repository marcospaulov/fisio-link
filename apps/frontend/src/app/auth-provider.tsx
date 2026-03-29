"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth as useClerkAuth, useClerk } from '@clerk/nextjs';
import { apiGet, getApiErrorMessage } from '@/lib/api';

export interface User {
  userId: string;
  nome: string;
  role: 'fisioterapeuta' | 'paciente';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useClerkAuth();
  const { signOut } = useClerk();

  const checkAuth = async () => {
    if (!isLoaded) {
      return;
    }

    try {
      if (!isSignedIn) {
        setLoading(false);
        setUser(null);
        return;
      }

      const token = await getToken();
      if (!token) {
        setLoading(false);
        setUser(null);
        return;
      }

      const response = await apiGet<User>('/auth/me', token);
      setUser(response);
    } catch (error) {
      console.error('Falha ao autenticar:', getApiErrorMessage(error));
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, [isLoaded, isSignedIn]);

  const logout = async () => {
    await signOut();
    setUser(null);
    router.push('/');
  };

  return (
    <AuthContext.Provider value={{ user, loading, logout, isAuthenticated: !!isSignedIn }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
};
