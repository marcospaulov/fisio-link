import Link from "next/link";
import Image from "next/image";

import { type Professional, BUSCA_CONTENT } from "@/consts/search";
import { AvailabilityDot } from "../atoms/AvailabilityDot";
import { InfoBadge } from "../atoms/InfoBadge";
import { RatingBadge } from "../atoms/RatingBadge";

type ProfessionalCardProps = {
    professional: Professional;
};

export function ProfessionalCard({ professional }: ProfessionalCardProps) {
    const { feed } = BUSCA_CONTENT;
    const {
        name,
        specialties,
        image,
        imageAlt,
        rating,
        reviews,
        distance,
        isAvailable,
        sessionPrice,
        nextSlot,
        nextSlotAvailable,
        serviceType,
        id,
    } = professional;

    return (
        <article className="bg-neutral-canvas rounded-2xl border border-neutral-border p-5 flex flex-col sm:flex-row gap-6 hover:shadow-premium hover:border-brand-primary/30 transition-all group">
            <div className="relative w-full sm:w-32 h-48 sm:h-32 shrink-0">
                <Image src={image} alt={imageAlt} fill className="object-cover rounded-xl" />
                {isAvailable && <AvailabilityDot title={feed.availableNow} />}
            </div>
            <div className="flex-1">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                    <div>
                        <h3 className="text-lg font-bold text-neutral-text-strong group-hover:text-brand-primary transition-colors">
                            {name}
                        </h3>
                        <p className="text-brand-primary font-medium text-sm">{specialties}</p>
                    </div>
                    <div className="sm:text-right">
                        <RatingBadge rating={rating} reviews={reviews} />
                        <p className="text-xs text-neutral-text-muted">{distance}</p>
                    </div>
                </div>
                <div className="mt-4 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                    <div className="flex flex-wrap gap-4">
                        <InfoBadge label={feed.sessionFrom} value={sessionPrice} />
                        {nextSlot && (
                            <InfoBadge
                                label={feed.nextSlot}
                                value={nextSlot}
                                valueClassName={nextSlotAvailable ? "text-status-success" : undefined}
                            />
                        )}
                        {serviceType && <InfoBadge label={feed.serviceType} value={serviceType} />}
                    </div>
                    <Link href={`/perfil/${id}`} className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-soft min-w-full md:min-w-fit active:scale-95 inline-flex items-center justify-center">
                        {feed.viewProfile}
                    </Link>
                </div>
            </div>
        </article>
    );
}
