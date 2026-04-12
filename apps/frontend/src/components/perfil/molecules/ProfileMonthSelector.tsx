import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import type { ProfileIconName } from "@/consts/perfil";

type ProfileMonthSelectorProps = {
    monthLabel: string;
    previousIcon: ProfileIconName;
    nextIcon: ProfileIconName;
    previousLabel: string;
    nextLabel: string;
};

export function ProfileMonthSelector({ monthLabel, previousIcon, nextIcon, previousLabel, nextLabel }: ProfileMonthSelectorProps) {
    return (
        <div className="flex items-center justify-between mb-4">
            <button className="p-1 hover:bg-neutral-surface rounded text-neutral-text-strong" aria-label={previousLabel}>
                <ProfileIcon name={previousIcon} />
            </button>
            <span className="font-bold text-neutral-text-strong">{monthLabel}</span>
            <button className="p-1 hover:bg-neutral-surface rounded text-neutral-text-strong" aria-label={nextLabel}>
                <ProfileIcon name={nextIcon} />
            </button>
        </div>
    );
}