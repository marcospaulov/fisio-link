"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { CtaSection } from "@/components/home/CtaSection";
import { HeroSection } from "@/components/home/HeroSection";
import { SpecialtiesSection } from "@/components/home/SpecialtiesSection";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { useAuthCookie, UserRole } from "@/hooks/useAuthCookie";
import { getRoleFromJwtToken } from "@/utils/api";

export default function Home() {
  const router = useRouter();
  const { token } = useAuthCookie();

  useEffect(() => {
    if (!token) {
      return;
    }

    const role = getRoleFromJwtToken(token);

    if (role === UserRole.FISIOTERAPEUTA) {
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
