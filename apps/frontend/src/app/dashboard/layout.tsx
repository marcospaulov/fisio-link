"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { DashboardSidebar } from "@/components/dashboard/organisms/DashboardSidebar";
import { UserRole, useAuthCookie } from "@/hooks/useAuthCookie";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { hasToken, role, isInitializing } = useAuthCookie();

  useEffect(() => {
    if (isInitializing) {
      return;
    }

    if (!hasToken) {
      router.replace("/");
      return;
    }

    if (role !== UserRole.FISIOTERAPEUTA) {
      router.replace("/historico");
    }
  }, [hasToken, isInitializing, role, router]);

  if (isInitializing || !hasToken || role !== UserRole.FISIOTERAPEUTA) {
    return (
      <div className="min-h-screen bg-neutral-surface p-6 text-neutral-text-muted">
        Carregando...
      </div>
    );
  }

  return (
    <div className="flex bg-neutral-surface min-h-screen text-neutral-text-strong font-sans antialiased">
      <DashboardSidebar />
      <main className="ml-64 p-8 w-full">
        {children}
      </main>
    </div>
  );
}
