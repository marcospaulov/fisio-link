import Link from "next/link";
import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";

type SidebarNavLinkProps = {
    href: string;
    label: string;
    icon: string;
    isActive?: boolean;
};

export function SidebarNavLink({ href, label, icon, isActive = false }: SidebarNavLinkProps) {
    const activeClasses = "text-brand-primary bg-brand-primary/10 font-semibold";
    const inactiveClasses = "text-neutral-text-muted hover:bg-neutral-surface";

    return (
        <Link
            href={href}
            aria-label={label}
            title={label}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive ? activeClasses : inactiveClasses
                }`}
        >
            <DashboardIcon name={icon} className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
        </Link>
    );
}
