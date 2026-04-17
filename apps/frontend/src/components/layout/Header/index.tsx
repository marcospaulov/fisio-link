"use client";

import { useEffect, useMemo, useState } from "react";

import { BrandLogo } from "@/components/layout/Header/atoms/BrandLogo";
import { MainNavigation } from "@/components/layout/Header/molecules/MainNavigation";
import { HeaderActions } from "@/components/layout/Header/organisms/HeaderActions";
import { UserRole, isUserRole } from "@/dtos";
import { HEADER_CONTENT, HEADER_NAV_ITEMS } from "@/consts/header";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { getApiBaseUrl, getRoleFromJwtToken } from "@/utils/api";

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

    const roleFromToken = getRoleFromJwtToken(token);
    if (roleFromToken) {
      setUserRole(roleFromToken);
      return;
    }

    let ignore = false;

    const fetchUserRole = async () => {
      if (process.env.NODE_ENV === "development") {
        console.debug(
          "[Header] fetching /auth/session with token:",
          token ? `${token.slice(0, 8)}...` : null,
        );
      }

      try {
        const response = await fetch(`${getApiBaseUrl()}/auth/session`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          if (process.env.NODE_ENV === "development") {
            console.debug(
              "[Header] /auth/session returned status",
              response.status,
            );
          }
          throw new Error("Falha ao buscar sessão do usuário.");
        }

        const data = (await response.json()) as { role?: string };
        const normalizedRole = isUserRole(data.role) ? data.role : null;

        if (!ignore) {
          setUserRole(normalizedRole);
        }
      } catch (error) {
        if (process.env.NODE_ENV === "development") {
          console.debug("[Header] error fetching session:", error);
        }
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

  const navItems = useMemo(() => {
    if (userRole === UserRole.FISIOTERAPEUTA) {
      return HEADER_NAV_ITEMS.fisioterapeuta;
    }

    if (userRole === UserRole.PACIENTE) {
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
