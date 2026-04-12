"use client";

import { useEffect, useMemo, useState } from "react";

import { BrandLogo } from "@/components/layout/Header/atoms/BrandLogo";
import { MainNavigation } from "@/components/layout/Header/molecules/MainNavigation";
import { HeaderActions } from "@/components/layout/Header/organisms/HeaderActions";
import { HEADER_CONTENT, HEADER_NAV_ITEMS, UserRole } from "@/consts/header";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { getRoleFromMockToken } from "@/mocks/auth";

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL || "https://fisiolink-backend.vercel.app";
}

export default function Header() {
  const { token, hasToken, validateTokenInCookies } = useAuthCookie();
  const [userRole, setUserRole] = useState<UserRole | null>(null);

  useEffect(() => {
    validateTokenInCookies();
  }, [validateTokenInCookies]);

  useEffect(() => {
    if (!hasToken || !token) {
      setUserRole(null);
      return;
    }

    const roleFromMockToken = getRoleFromMockToken(token);
    if (roleFromMockToken) {
      setUserRole(roleFromMockToken);
      return;
    }

    let ignore = false;

    const fetchUserRole = async () => {
      try {
        const response = await fetch(`${getApiBaseUrl()}/auth/session`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Falha ao buscar sessao do usuario.");
        }

        const data = (await response.json()) as { role?: string };
        const normalizedRole = data.role === "FISIOTERAPEUTA" || data.role === "PACIENTE" ? data.role : null;

        if (!ignore) {
          setUserRole(normalizedRole);
        }
      } catch {
        if (!ignore) {
          setUserRole(null);
        }
      }
    };

    void fetchUserRole();

    return () => {
      ignore = true;
    };
  }, [hasToken, token]);

  useEffect(() => {
    if (!userRole) {
      return;
    }

    void fetch("/api/auth/role-log", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role: userRole }),
    });
  }, [userRole]);

  const navItems = useMemo(() => {
    if (userRole === "FISIOTERAPEUTA") {
      return HEADER_NAV_ITEMS.fisioterapeuta;
    }

    if (userRole === "PACIENTE") {
      return HEADER_NAV_ITEMS.paciente;
    }

    return HEADER_NAV_ITEMS.guest;
  }, [userRole]);

  return (
    <header className="bg-brand-glass backdrop-blur-md border-b border-neutral-border flex justify-between items-center h-16 px-8 w-full sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <BrandLogo href="/" label={HEADER_CONTENT.brandName} />
        <MainNavigation items={navItems} />
      </div>

      <HeaderActions />
    </header>
  );
}
