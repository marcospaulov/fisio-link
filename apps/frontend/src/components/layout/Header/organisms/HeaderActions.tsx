import { useEffect, useRef, useState } from "react";

import { DashboardSettingsModal } from "@/components/dashboard/organisms/DashboardSettingsModal";
import { UserMenuDropdown } from "@/components/layout/Header/molecules/UserMenuDropdown";
import { AuthModal } from "@/components/layout/Header/organisms/AuthModal";
import { HEADER_CONTENT } from "@/consts/header";
import { useAuthCookie } from "@/hooks/useAuthCookie";

export function HeaderActions() {
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const { hasToken, isInitializing, removeToken, validateTokenInCookies } = useAuthCookie();
    const userMenuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        validateTokenInCookies();
    }, [validateTokenInCookies]);

    useEffect(() => {
        if (!isUserMenuOpen) {
            return;
        }

        const handleOutsideClick = (event: MouseEvent) => {
            if (!userMenuRef.current) {
                return;
            }

            if (!userMenuRef.current.contains(event.target as Node)) {
                setIsUserMenuOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsUserMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isUserMenuOpen]);

    const openAuthModal = () => {
        setIsAuthModalOpen(true);
    };

    const closeAuthModal = () => {
        setIsAuthModalOpen(false);
    };

    const toggleUserMenu = () => {
        setIsUserMenuOpen((current) => !current);
    };

    const handleLogout = () => {
        removeToken();
        setIsUserMenuOpen(false);
    };

    const handleOpenSettings = () => {
        setIsUserMenuOpen(false);
        setIsSettingsModalOpen(true);
    };

    if (isInitializing) {
        return <div className="flex items-center gap-4 h-10 w-24" />; // Placeholder skeleton
    }

    return (
        <div className="flex items-center gap-4">
            {hasToken ? (
                <div className="relative" ref={userMenuRef}>
                    <UserMenuDropdown
                        open={isUserMenuOpen}
                        onToggle={toggleUserMenu}
                        onOpenSettings={handleOpenSettings}
                        onLogout={handleLogout}
                    />
                </div>
            ) : (
                <button
                    type="button"
                    onClick={openAuthModal}
                    className="rounded-xl bg-brand-primary px-5 py-2 text-sm font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
                >
                    {HEADER_CONTENT.actions.openAuthLabel}
                </button>
            )}

            <AuthModal open={isAuthModalOpen} onClose={closeAuthModal} />
            <DashboardSettingsModal open={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} />
        </div>
    );
}
