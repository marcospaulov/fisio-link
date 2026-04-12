"use client";

import { BrandLogo } from "@/components/layout/Header/atoms/BrandLogo";
import { MainNavigation } from "@/components/layout/Header/molecules/MainNavigation";
import { HeaderActions } from "@/components/layout/Header/organisms/HeaderActions";
import { HEADER_CONTENT } from "@/consts/header";

export default function Header() {
  return (
    <header className="bg-brand-glass backdrop-blur-md border-b border-neutral-border flex justify-between items-center h-16 px-8 w-full sticky top-0 z-50">
      <div className="flex items-center gap-8">
        <BrandLogo href="/" label={HEADER_CONTENT.brandName} />
        <MainNavigation items={HEADER_CONTENT.navItems} />
      </div>

      <HeaderActions />
    </header>
  );
}
