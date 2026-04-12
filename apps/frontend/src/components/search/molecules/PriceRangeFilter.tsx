import { FilterLabel } from "../atoms/FilterLabel";

type PriceRangeFilterProps = {
    label: string;
    minLabel: string;
    maxLabel: string;
    minValue: number;
    maxValue: number;
    value: number;
    onChange: (value: number) => void;
};

export function PriceRangeFilter({
    label,
    minLabel,
    maxLabel,
    minValue,
    maxValue,
    value,
    onChange,
}: PriceRangeFilterProps) {
    return (
        <div className="mb-6">
            <FilterLabel>{label}</FilterLabel>
            <input
                type="range"
                min={minValue}
                max={maxValue}
                step={10}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full h-2 bg-neutral-border rounded-lg appearance-none cursor-pointer accent-brand-primary"
            />
            <div className="flex justify-between mt-2 text-xs text-neutral-text-muted">
                <span>{minLabel}</span>
                <span>{`R$ ${value}`}</span>
            </div>
            <div className="text-xs text-neutral-text-muted mt-1">
                Máximo disponível: {maxLabel}
            </div>
        </div>
    );
}
