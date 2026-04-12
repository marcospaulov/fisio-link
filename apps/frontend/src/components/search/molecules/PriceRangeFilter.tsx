import { FilterLabel } from "../atoms/FilterLabel";

type PriceRangeFilterProps = {
    label: string;
    minLabel: string;
    maxLabel: string;
};

export function PriceRangeFilter({ label, minLabel, maxLabel }: PriceRangeFilterProps) {
    return (
        <div className="mb-6">
            <FilterLabel>{label}</FilterLabel>
            <input
                type="range"
                className="w-full h-2 bg-neutral-border rounded-lg appearance-none cursor-pointer accent-brand-primary"
            />
            <div className="flex justify-between mt-2 text-xs text-neutral-text-muted">
                <span>{minLabel}</span>
                <span>{maxLabel}</span>
            </div>
        </div>
    );
}
