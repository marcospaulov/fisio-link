import { type Professional, BUSCA_CONTENT } from "@/consts/search";
import { ProfessionalCardSkeleton } from "../atoms/ProfessionalCardSkeleton";
import { ProfessionalCard } from "./ProfessionalCard";

type ProfessionalFeedProps = {
    professionals: Professional[];
    total: number;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
};

export function ProfessionalFeed({
    professionals,
    total,
    isLoading,
    error,
    onRetry,
}: ProfessionalFeedProps) {
    const { feed } = BUSCA_CONTENT;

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
                    <button className="font-bold text-neutral-text-strong flex items-center gap-1 hover:text-brand-primary transition-colors">
                        {feed.sortValue}
                        <span className="material-symbols-outlined text-sm">expand_more</span>
                    </button>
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
                            <ProfessionalCard key={professional.id} professional={professional} />
                        ))}
                    </div>
                    <div className="mt-12 text-center pb-8">
                        <button className="inline-flex items-center gap-2 text-brand-primary font-bold hover:gap-3 transition-all">
                            {feed.loadMore}
                            <span className="material-symbols-outlined">arrow_downward</span>
                        </button>
                    </div>
                </>
            )}
        </section>
    );
}
