import type { ProfileCalendarDay } from "@/consts/perfil";

type ProfileCalendarDayButtonProps = {
    day: ProfileCalendarDay;
    isSelected?: boolean;
    onClick?: () => void;
};

export function ProfileCalendarDayButton({ day, isSelected, onClick }: ProfileCalendarDayButtonProps) {
    const active = isSelected ?? day.isSelected;
    const className = day.isAvailable
        ? active
            ? "bg-brand-primary text-white font-bold shadow-soft"
            : "hover:bg-brand-primary/20 text-neutral-text-strong"
        : "text-neutral-border bg-neutral-surface/70 opacity-60 cursor-not-allowed";

    return (
        <button
            onClick={onClick}
            className={`h-9 w-full flex items-center justify-center rounded-lg text-sm transition-all ${className}`}
            disabled={!day.isAvailable}
        >
            {day.label}
        </button>
    );
}