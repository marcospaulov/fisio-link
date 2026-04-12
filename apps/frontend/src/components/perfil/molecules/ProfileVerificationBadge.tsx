import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import type { ProfileIconName } from "@/consts/perfil";

type ProfileVerificationBadgeProps = {
    icon: ProfileIconName;
    label: string;
};

export function ProfileVerificationBadge({ icon, label }: ProfileVerificationBadgeProps) {
    return (
        <div className="absolute top-full mt-1 left-1 right-1 bg-brand-primary/95 text-neutral-canvas px-2 py-1.5 rounded-lg shadow-lg flex items-center justify-center gap-1 border border-neutral-canvas/70">
            <ProfileIcon name={icon} className="text-sm" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-text-strong text-center">{label}</span>
        </div>
    );
}