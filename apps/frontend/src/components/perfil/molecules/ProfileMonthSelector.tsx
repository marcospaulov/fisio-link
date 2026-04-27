import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import type { ProfileIconName } from "@/consts/perfil";

type ProfileMonthSelectorProps = {
    monthLabel: string;
    previousIcon: ProfileIconName;
    nextIcon: ProfileIconName;
    previousLabel: string;
    nextLabel: string;
    onPreviousMonth?: () => void;
    onNextMonth?: () => void;
    isPreviousDisabled?: boolean;
    isNextDisabled?: boolean;
};

export function ProfileMonthSelector({
    monthLabel,
    previousIcon,
    nextIcon,
    previousLabel,
    nextLabel,
    onPreviousMonth,
    onNextMonth,
    isPreviousDisabled = false,
    isNextDisabled = false,
}: ProfileMonthSelectorProps) {
    return (
        <div className="flex items-center justify-between mb-4">
            <button
                type="button"
                onClick={onPreviousMonth}
                disabled={isPreviousDisabled}
                className="p-1 hover:bg-neutral-surface rounded text-neutral-text-strong disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={previousLabel}
            >
                <ProfileIcon name={previousIcon} />
            </button>
            <span className="font-bold text-neutral-text-strong">{monthLabel}</span>
            <button
                type="button"
                onClick={onNextMonth}
                disabled={isNextDisabled}
                className="p-1 hover:bg-neutral-surface rounded text-neutral-text-strong disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={nextLabel}
            >
                <ProfileIcon name={nextIcon} />
            </button>
        </div>
    );
}