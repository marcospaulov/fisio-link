import Link from "next/link";

type NavItemLinkProps = {
  href: string;
  label: string;
  isActive?: boolean;
};

export function NavItemLink({ href, label, isActive = false }: NavItemLinkProps) {
  const activeClassName = "text-brand-primary border-b-2 border-brand-primary pb-2";
  const defaultClassName = "text-neutral-text-muted hover:text-brand-primary";

  return (
    <Link href={href} className={`${isActive ? activeClassName : defaultClassName} transition-colors`}>
      {label}
    </Link>
  );
}
