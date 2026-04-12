import { ProfileServiceRow } from "@/components/perfil/atoms/ProfileServiceRow";
import { ProfileSectionHeading } from "@/components/perfil/molecules/ProfileSectionHeading";
import { PROFILE_CONTENT, type ProfileService } from "@/consts/perfil";

type ProfileServicesSectionProps = {
    services: ProfileService[];
};

export function ProfileServicesSection({ services }: ProfileServicesSectionProps) {
    return (
        <section className="bg-neutral-canvas p-8 rounded-xl shadow-sm border border-neutral-border">
            <ProfileSectionHeading title={PROFILE_CONTENT.services.title} icon={PROFILE_CONTENT.services.icon} />
            <ul className="space-y-3">
                {services.map((service, index) => (
                    <ProfileServiceRow key={service.id} service={service} isLast={index === services.length - 1} />
                ))}
            </ul>
        </section>
    );
}