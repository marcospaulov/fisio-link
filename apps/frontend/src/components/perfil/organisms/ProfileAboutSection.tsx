import { ProfileDetailCard } from "@/components/perfil/atoms/ProfileDetailCard";
import { ProfileSectionHeading } from "@/components/perfil/molecules/ProfileSectionHeading";
import { PROFILE_CONTENT, type ProfileDetail } from "@/consts/perfil";

type ProfileAboutSectionProps = {
    bio: string;
    details: ProfileDetail[];
};

export function ProfileAboutSection({ bio, details }: ProfileAboutSectionProps) {
    return (
        <section className="bg-neutral-canvas p-8 rounded-xl shadow-sm border border-neutral-border">
            <ProfileSectionHeading title={PROFILE_CONTENT.about.title} icon={PROFILE_CONTENT.about.icon} />
            <p className="text-neutral-text-muted leading-relaxed">{bio}</p>

            <div className="grid grid-cols-2 gap-4 mt-6">
                {details.map((detail) => (
                    <ProfileDetailCard key={detail.id} detail={detail} />
                ))}
            </div>
        </section>
    );
}