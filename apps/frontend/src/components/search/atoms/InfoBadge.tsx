type InfoBadgeProps = {
    label: string;
    value: string;
    valueClassName?: string;
};

export function InfoBadge({ label, value, valueClassName }: InfoBadgeProps) {
    return (
        <div className="bg-neutral-surface px-3 py-1.5 rounded-lg text-xs">
            <p className="text-neutral-text-muted font-medium">{label}</p>
            <p className={`font-bold ${valueClassName ?? "text-neutral-text-strong"}`}>{value}</p>
        </div>
    );
}
