import { useState } from "react";

import { type Professional, BUSCA_CONTENT } from "@/consts/search";
import { ArrowDown } from "lucide-react";
import { ProfessionalCardSkeleton } from "../atoms/ProfessionalCardSkeleton";
import { SearchBookingModal } from "./SearchBookingModal";
import { ProfessionalCard } from "./ProfessionalCard";

type SortValue = "relevance" | "price" | "rating";

type ProfessionalFeedProps = {
    professionals: Professional[];
    total: number;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
    sortBy: SortValue;
    onSortChange: (value: SortValue) => void;
};

export function ProfessionalFeed({
    professionals,
    total,
    isLoading,
    error,
    onRetry,
    sortBy,
    onSortChange,
}: ProfessionalFeedProps) {
    const { feed } = BUSCA_CONTENT;
    const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);

    const handleOpenBooking = (professional: Professional) => {
        setSelectedProfessional(professional);
        setIsBookingModalOpen(true);
    };

    const handleCloseBooking = () => {
        setIsBookingModalOpen(false);
    };

    return (
        <section className="flex-1">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <h2 className="text-xl font-bold text-neutral-text-strong">
                    {feed.title}{" "}
                    {!isLoading && (
                        <span className="text-brand-primary font-normal ml-2">({total})</span>
                    )}
                </h2>
                <div className="flex items-center gap-2 text-sm text-neutral-text-muted">
                    <span>{feed.sortLabel}</span>
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value as SortValue)}
                        className="font-bold text-neutral-text-strong bg-neutral-canvas border border-neutral-border rounded-lg px-2 py-1 focus:ring-2 focus:ring-brand-primary"
                    >
                        {feed.sortOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {error ? (
                <div className="text-center py-16 space-y-4">
                    <p className="text-neutral-text-muted">{feed.errorMessage}</p>
                    <button
                        onClick={onRetry}
                        className="text-brand-primary font-bold hover:underline"
                    >
                        {feed.retryLabel}
                    </button>
                </div>
            ) : isLoading ? (
                <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <ProfessionalCardSkeleton key={i} />
                    ))}
                </div>
            ) : professionals.length === 0 ? (
                <div className="text-center py-16">
                    <p className="text-neutral-text-muted">{feed.empty}</p>
                </div>
            ) : (
                <>
                    <div className="space-y-4">
                        {professionals.map((professional) => (
                            <ProfessionalCard
                                key={professional.id}
                                professional={professional}
                                onScheduleClick={handleOpenBooking}
                            />
                        ))}
                    </div>
                    <div className="mt-12 text-center pb-8">
                        <button className="inline-flex items-center gap-2 text-brand-primary font-bold hover:gap-3 transition-all">
                            {feed.loadMore}
                            <ArrowDown className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                </>
            )}

            <SearchBookingModal
                open={isBookingModalOpen}
                onClose={handleCloseBooking}
                professional={selectedProfessional}
            />
        </section>
    );
}
