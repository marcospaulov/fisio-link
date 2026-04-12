import { NavItemLink } from "@/components/layout/Header/atoms/NavItemLink";
import type { HeaderNavItem } from "@/consts/header";

type MainNavigationProps = {
  items: readonly HeaderNavItem[];
};

export function MainNavigation({ items }: MainNavigationProps) {
  return (
    <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
      {items.map((item) => (
        <NavItemLink
          key={`${item.href}-${item.label}`}
          href={item.href}
          label={item.label}
          isActive={"isActive" in item ? item.isActive : false}
        />
      ))}
    </nav>
  );
}
