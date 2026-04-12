import { LogOut, Settings, User } from "lucide-react";

import { HEADER_CONTENT } from "@/consts/header";

type UserMenuDropdownProps = {
    open: boolean;
    onToggle: () => void;
    onClose: () => void;
    onOpenSettings: () => void;
    onLogout: () => void;
};

export function UserMenuDropdown({ open, onToggle, onClose, onOpenSettings, onLogout }: UserMenuDropdownProps) {
    return (
        <div className="relative">
            <button
                type="button"
                aria-label={HEADER_CONTENT.actions.userMenu.triggerAriaLabel}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={onToggle}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-border bg-neutral-surface text-neutral-text-strong transition-colors hover:border-brand-primary hover:text-brand-primary"
            >
                <User size={18} aria-hidden="true" />
            </button>

            {open ? (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-neutral-border bg-neutral-surface p-2 shadow-premium z-50">
                    <button
                        type="button"
                        onClick={onOpenSettings}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-neutral-text-strong transition-colors hover:bg-brand-primary/10"
                    >
                        <Settings size={16} aria-hidden="true" />
                        {HEADER_CONTENT.actions.userMenu.settingsLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                    >
                        <LogOut size={16} aria-hidden="true" />
                        {HEADER_CONTENT.actions.userMenu.logoutLabel}
                    </button>
                </div>
            ) : null}
        </div>
    );
}
