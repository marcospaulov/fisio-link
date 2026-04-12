import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import type { ProfileIconName } from "@/consts/perfil";

type ProfileSectionHeadingProps = {
    title: string;
    icon: ProfileIconName;
};

export function ProfileSectionHeading({ title, icon }: ProfileSectionHeadingProps) {
    return (
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-neutral-text-strong">
            <ProfileIcon name={icon} className="text-brand-primary" />
            {title}
        </h2>
    );
}