"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { DashboardIcon } from "@/components/dashboard/atoms/DashboardIcon";
import { DashboardSettingsModal } from "@/components/dashboard/organisms/DashboardSettingsModal";
import { SidebarNavLink } from "@/components/dashboard/atoms/SidebarNavLink";
import { DASHBOARD_CONTENT } from "@/consts/dashboard";
import { useAuthCookie } from "@/hooks/useAuthCookie";

export function DashboardSidebar() {
    const { sidebar } = DASHBOARD_CONTENT;
    const router = useRouter();
    const { removeToken } = useAuthCookie();
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const handleLogout = useCallback(() => {
        removeToken();
        router.push("/");
    }, [removeToken, router]);

    return (
        <aside className="fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-neutral-canvas w-64 border-r border-neutral-border text-sm tracking-wide">
            <div className="mb-8 px-4">
                <h1 className="text-lg font-black text-brand-primary">{sidebar.brand}</h1>
                <p className="text-xs text-neutral-text-muted uppercase tracking-widest mt-1">{sidebar.subtitle}</p>
            </div>

            <nav className="flex-1 space-y-1">
                {sidebar.navItems.map((item) => (
                    <SidebarNavLink
                        key={item.label}
                        href={item.href}
                        label={item.label}
                        icon={item.icon}
                        isActive={item.isActive}
                    />
                ))}
            </nav>

            <div className="mt-auto space-y-1 border-t border-neutral-border pt-4">
                <button
                    aria-label={sidebar.actions.newSchedule}
                    title={sidebar.actions.newSchedule}
                    className="w-full mb-4 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-soft"
                >
                    <DashboardIcon name={sidebar.actions.addIcon} className="h-5 w-5" aria-hidden="true" />
                    <span>{sidebar.actions.newSchedule}</span>
                </button>

                <button
                    type="button"
                    onClick={() => setIsSettingsOpen(true)}
                    aria-label={sidebar.actions.settings}
                    title={sidebar.actions.settings}
                    className="flex items-center gap-3 text-neutral-text-muted px-4 py-3 hover:bg-neutral-surface rounded-lg transition-colors"
                >
                    <DashboardIcon name={sidebar.actions.settingsIcon} className="h-5 w-5" aria-hidden="true" />
                    <span>{sidebar.actions.settings}</span>
                </button>
                <button
                    type="button"
                    onClick={handleLogout}
                    aria-label={sidebar.actions.logout}
                    title={sidebar.actions.logout}
                    className="flex items-center gap-3 text-status-error px-4 py-3 hover:bg-status-error/10 rounded-lg transition-colors"
                >
                    <DashboardIcon name={sidebar.actions.logoutIcon} className="h-5 w-5" aria-hidden="true" />
                    <span>{sidebar.actions.logout}</span>
                </button>
            </div>

            <DashboardSettingsModal open={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </aside>
    );
}
