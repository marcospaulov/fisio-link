"use client";

import { useEffect, useMemo } from "react";

import { BrandLogo } from "@/components/layout/Header/atoms/BrandLogo";
import { MainNavigation } from "@/components/layout/Header/molecules/MainNavigation";
import { HeaderActions } from "@/components/layout/Header/organisms/HeaderActions";
import { UserRole } from "@/dtos";
import { HEADER_CONTENT, HEADER_NAV_ITEMS } from "@/consts/header";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { getRoleFromJwtToken } from "@/utils/api";

export default function Header() {
  const { token, role, hasToken, validateTokenInCookies } = useAuthCookie();

  useEffect(() => {
    validateTokenInCookies();
  }, [validateTokenInCookies]);

  const navItems = useMemo(() => {
    if (!hasToken) {
      return HEADER_NAV_ITEMS.guest;
    }

    if (role === UserRole.FISIOTERAPEUTA) {
      return HEADER_NAV_ITEMS.fisioterapeuta;
    }

    if (role === UserRole.PACIENTE) {
      return HEADER_NAV_ITEMS.paciente;
    }

    // Fallback if role is not available from cookie, try parsing token
    const roleFromToken = token ? getRoleFromJwtToken(token) : null;
    if (roleFromToken === UserRole.FISIOTERAPEUTA) {
      return HEADER_NAV_ITEMS.fisioterapeuta;
    }
    if (roleFromToken === UserRole.PACIENTE) {
      return HEADER_NAV_ITEMS.paciente;
    }

    return HEADER_NAV_ITEMS.guest;
  }, [role, hasToken, token]);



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
