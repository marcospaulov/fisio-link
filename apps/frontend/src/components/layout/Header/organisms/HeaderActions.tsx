import { useState } from "react";

import { AuthModal } from "@/components/layout/Header/organisms/AuthModal";
import { HEADER_CONTENT } from "@/consts/header";

export function HeaderActions() {
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

    const openAuthModal = () => {
        setIsAuthModalOpen(true);
    };

    const closeAuthModal = () => {
        setIsAuthModalOpen(false);
    };

    return (
        <div className="flex items-center gap-4">
            <button
                type="button"
                onClick={openAuthModal}
                className="rounded-xl bg-brand-primary px-5 py-2 text-sm font-bold text-neutral-text-strong transition-colors hover:bg-brand-primary-hover"
            >
                {HEADER_CONTENT.actions.openAuthLabel}
            </button>

            <AuthModal open={isAuthModalOpen} onClose={closeAuthModal} />
        </div>
    );
}
