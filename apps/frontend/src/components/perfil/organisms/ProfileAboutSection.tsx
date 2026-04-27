import { ProfileDetailCard } from "@/components/perfil/atoms/ProfileDetailCard";
import { ProfileSectionHeading } from "@/components/perfil/molecules/ProfileSectionHeading";
import { PROFILE_CONTENT, type ProfileDetail, type ProfileReview } from "@/consts/perfil";
import { Star } from "lucide-react";

type ProfileAboutSectionProps = {
    bio: string;
    details: ProfileDetail[];
    reviews: ProfileReview[];
};

export function ProfileAboutSection({ bio, details, reviews }: ProfileAboutSectionProps) {
    return (
        <section className="bg-neutral-canvas p-6 sm:p-8 rounded-xl shadow-sm border border-neutral-border">
            <ProfileSectionHeading title={PROFILE_CONTENT.about.title} icon={PROFILE_CONTENT.about.icon} />
            <p className="text-neutral-text-muted leading-relaxed">{bio}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                {details.map((detail) => (
                    <ProfileDetailCard key={detail.id} detail={detail} />
                ))}
            </div>

            <div className="mt-8 border-t border-neutral-border pt-6 space-y-3">
                <h3 className="text-sm font-extrabold text-neutral-text-strong">Avaliações recentes</h3>
                {reviews.length > 0 ? (
                    <div className="space-y-3">
                        {reviews.map((review) => (
                            <article key={review.id} className="rounded-lg bg-neutral-surface border border-neutral-border p-3 space-y-2">
                                <div className="flex items-center gap-1 text-amber-600">
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <Star
                                            key={value}
                                            className="w-4 h-4"
                                            fill={review.nota >= value ? "currentColor" : "none"}
                                        />
                                    ))}
                                </div>
                                {review.comentario ? (
                                    <p className="text-sm text-neutral-text-muted">{review.comentario}</p>
                                ) : (
                                    <p className="text-sm text-neutral-text-muted italic">Sem comentário.</p>
                                )}
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="text-sm text-neutral-text-muted">Este profissional ainda não recebeu avaliações.</p>
                )}
            </div>
        </section>
    );
}