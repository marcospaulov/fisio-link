import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import type { ProfileIconName } from "@/consts/perfil";

type ProfileMetaItemProps = {
    icon: ProfileIconName;
    label: string;
    filledIcon?: boolean;
    className?: string;
};

export function ProfileMetaItem({ icon, label, filledIcon = false, className }: ProfileMetaItemProps) {
    return (
        <span className={["flex items-center justify-center md:justify-start gap-1", className].filter(Boolean).join(" ")}>
            <ProfileIcon name={icon} className="text-base" filled={filledIcon} />
            {label}
        </span>
    );
}