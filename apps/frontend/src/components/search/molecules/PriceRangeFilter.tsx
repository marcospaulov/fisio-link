import { useEffect, useState } from "react";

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
    const [draftValue, setDraftValue] = useState(value);

    useEffect(() => {
        setDraftValue(value);
    }, [value]);

    const commitValue = () => {
        if (draftValue !== value) {
            onChange(draftValue);
        }
    };

    const progress = ((draftValue - minValue) / (maxValue - minValue)) * 100;

    return (
        <div className="mb-6">
            <FilterLabel>{label}</FilterLabel>
            <input
                type="range"
                min={minValue}
                max={maxValue}
                step={10}
                value={draftValue}
                onChange={(e) => setDraftValue(Number(e.target.value))}
                onMouseUp={commitValue}
                onTouchEnd={commitValue}
                onKeyUp={commitValue}
                onBlur={commitValue}
                className="price-range-thumb w-full h-2 bg-neutral-border rounded-lg appearance-none cursor-pointer"
                style={{
                    backgroundSize: `${progress}% 100%`,
                }}
                aria-valuemin={minValue}
                aria-valuemax={maxValue}
                aria-valuenow={draftValue}
            />
            <div className="flex justify-between mt-2 text-xs text-neutral-text-muted">
                <span>{minLabel}</span>
                <span>{`R$ ${draftValue}`}</span>
            </div>
            <div className="text-xs text-neutral-text-muted mt-1">
                Máximo disponível: {maxLabel}
            </div>
        </div>
    );
}
