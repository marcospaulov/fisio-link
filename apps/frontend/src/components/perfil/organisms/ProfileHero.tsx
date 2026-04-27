import Image from "next/image";

import { ProfileIcon } from "@/components/perfil/atoms/ProfileIcon";
import { ProfileMetaItem } from "@/components/perfil/molecules/ProfileMetaItem";
import { ProfileVerificationBadge } from "@/components/perfil/molecules/ProfileVerificationBadge";
import { PROFILE_CONTENT, type ProfileProfessional } from "@/consts/perfil";

type ProfileHeroProps = {
    professional: ProfileProfessional;
};

export function ProfileHero({ professional }: ProfileHeroProps) {
    return (
        <section className="relative mb-8 bg-neutral-canvas rounded-xl overflow-hidden shadow-sm border border-neutral-border">
            <div
                className="h-48 w-full bg-linear-to-r from-brand-primary to-brand-accent bg-cover bg-center"
                style={{ backgroundImage: `url('${professional.coverImageUrl}')` }}
            />

            <div className="px-8 pb-12 flex flex-col md:flex-row items-end -mt-12 gap-6 relative">
                <div className="relative w-40 h-40">
                    <Image
                        src={professional.avatarUrl}
                        alt={professional.avatarAlt}
                        fill
                        className="rounded-xl object-cover border-4 border-neutral-canvas shadow-premium"
                    />
                    <ProfileVerificationBadge icon={professional.verificationIcon} label={professional.verificationLabel} />
                </div>

                <div className="flex-1 pb-2 w-full text-center md:text-left mt-16 md:mt-0">
                    <h1 className="text-3xl font-extrabold text-neutral-text-strong font-sans">{professional.name}</h1>
                    <p className="text-brand-primary font-medium">{professional.title}</p>

                    <div className="flex flex-col sm:flex-row justify-center md:justify-start gap-4 mt-3 text-neutral-text-muted text-sm border-t md:border-t-0 pt-4 md:pt-0 border-neutral-border">
                        <ProfileMetaItem icon={PROFILE_CONTENT.hero.locationIcon} label={professional.location} />
                        <ProfileMetaItem
                            icon={PROFILE_CONTENT.hero.ratingIcon}
                            label={professional.ratingLabel}
                            filledIcon
                            className="text-status-warning font-semibold"
                        />
                    </div>
                </div>

                <div className="flex gap-3 mb-2 w-full md:w-auto">
                    {professional.messageUrl ? (
                        <a
                            href={professional.messageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full md:w-auto px-6 py-2.5 bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong rounded-lg font-bold transition-all shadow-md flex items-center justify-center gap-2"
                        >
                            <ProfileIcon name={PROFILE_CONTENT.hero.messageIcon} />
                            {professional.messageLabel}
                        </a>
                    ) : (
                        <button
                            disabled
                            className="w-full md:w-auto px-6 py-2.5 bg-brand-primary text-neutral-text-strong rounded-lg font-bold transition-all shadow-md flex items-center justify-center gap-2 opacity-60 cursor-not-allowed"
                        >
                            <ProfileIcon name={PROFILE_CONTENT.hero.messageIcon} />
                            {professional.messageLabel}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}