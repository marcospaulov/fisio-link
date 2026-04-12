"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { CtaSection } from "@/components/home/CtaSection";
import { HeroSection } from "@/components/home/HeroSection";
import { SpecialtiesSection } from "@/components/home/SpecialtiesSection";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { getRoleFromMockToken } from "@/mocks/auth";
import { useAuthCookie } from "@/hooks/useAuthCookie";

function getRoleFromJwtToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))) as {
      role?: unknown;
      user?: { role?: unknown };
    };

    const role = typeof payload.role === "string"
      ? payload.role
      : typeof payload.user?.role === "string"
        ? payload.user.role
        : null;

    return role;
  } catch {
    return null;
  }
}

export default function Home() {
  const router = useRouter();
  const { token } = useAuthCookie();

  useEffect(() => {
    if (!token) {
      return;
    }

    const mockRole = getRoleFromMockToken(token);
    const role = mockRole ?? getRoleFromJwtToken(token);

    if (role === "FISIOTERAPEUTA") {
      router.replace("/dashboard");
    }
  }, [router, token]);

  return (
    <>
      <Header />
      <main className="flex-1">
        <HeroSection />
        <SpecialtiesSection />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
