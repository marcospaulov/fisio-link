import type { ProfileTimeSlot } from "@/consts/perfil";

type ProfileTimeSlotButtonProps = {
    slot: ProfileTimeSlot;
};

export function ProfileTimeSlotButton({ slot }: ProfileTimeSlotButtonProps) {
    const className = slot.isAvailable
        ? slot.isSelected
            ? "border-2 border-brand-primary bg-brand-primary/10 text-brand-primary"
            : "border border-neutral-border hover:border-brand-primary hover:text-brand-primary text-neutral-text-strong"
        : "bg-neutral-surface text-neutral-border cursor-not-allowed";

    return (
        <button
            className={`py-2 px-3 text-sm font-medium rounded-lg transition-colors ${className}`}
            disabled={!slot.isAvailable}
        >
            {slot.label}
        </button>
    );
}