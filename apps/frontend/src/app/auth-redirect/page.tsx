"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/auth-provider";

export default function AuthRedirectPage() {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!isAuthenticated) {
      router.replace("/sign-in");
      return;
    }

    if (user?.role === "fisioterapeuta") {
      router.replace("/dashboard");
      return;
    }

    router.replace("/busca");
  }, [loading, isAuthenticated, user, router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyan-500" />
        <p className="text-slate-600 font-medium">Redirecionando...</p>
      </div>
    </main>
  );
}
