import type { ProfileCalendarDay } from "@/consts/perfil";

type ProfileCalendarDayButtonProps = {
    day: ProfileCalendarDay;
};

export function ProfileCalendarDayButton({ day }: ProfileCalendarDayButtonProps) {
    const className = day.isAvailable
        ? day.isSelected
            ? "bg-brand-primary text-neutral-text-strong font-bold shadow-soft"
            : "hover:bg-brand-primary/20 text-neutral-text-strong"
        : "text-neutral-border cursor-not-allowed";

    return (
        <button
            className={`h-9 w-full flex items-center justify-center rounded-lg text-sm ${className}`}
            disabled={!day.isAvailable}
        >
            {day.label}
        </button>
    );
}