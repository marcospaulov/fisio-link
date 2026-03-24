"use client";

import React, { useEffect } from 'react';
import { useAuth } from '@/app/auth-provider';
import { useRouter } from 'next/navigation';

export const ProtectedRoute = ({ children, requiredRole }: { children: React.ReactNode, requiredRole?: string }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/sign-in');
    } else if (!loading && requiredRole && user?.role !== requiredRole) {
      router.push('/'); // Redireciona se não tiver a role correta
    }
  }, [loading, isAuthenticated, user, router, requiredRole]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!isAuthenticated || (requiredRole && user?.role !== requiredRole)) {
    return null;
  }

  return <>{children}</>;
};
