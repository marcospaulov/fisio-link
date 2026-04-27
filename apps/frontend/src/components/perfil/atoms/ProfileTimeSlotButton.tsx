import type { ProfileTimeSlot } from "@/consts/perfil";

type ProfileTimeSlotButtonProps = {
    slot: ProfileTimeSlot;
    isSelected?: boolean;
    onClick?: () => void;
};

export function ProfileTimeSlotButton({ slot, isSelected, onClick }: ProfileTimeSlotButtonProps) {
    const active = isSelected ?? slot.isSelected;
    const className = slot.isAvailable
        ? active
            ? "border-2 border-brand-primary bg-brand-primary/10 text-brand-primary"
            : "border border-neutral-border hover:border-brand-primary hover:text-brand-primary text-neutral-text-strong"
        : "border border-neutral-border bg-neutral-surface text-neutral-border line-through opacity-65 cursor-not-allowed";

    return (
        <button
            onClick={onClick}
            className={`py-2 px-3 text-sm font-medium rounded-lg transition-all ${className}`}
            disabled={!slot.isAvailable}
        >
            {slot.label}
        </button>
    );
}