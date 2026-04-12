type RatingBadgeProps = {
    rating: string;
    reviews: string;
};

export function RatingBadge({ rating, reviews }: RatingBadgeProps) {
    return (
        <div className="flex items-center gap-1 text-status-warning font-bold mb-1">
            <span
                className="material-symbols-outlined text-sm"
                style={{ fontVariationSettings: "'FILL' 1" }}
            >
                star
            </span>
            <span>{rating}</span>
            <span className="text-neutral-text-muted font-normal text-xs ml-1">{reviews}</span>
        </div>
    );
}
