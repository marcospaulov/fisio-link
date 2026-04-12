import { FilterLabel } from "../atoms/FilterLabel";

type DistanceFilterOption = {
    label: string;
    value: string;
};

type DistanceFilterProps = {
    label: string;
    options: DistanceFilterOption[];
    value: string;
    onChange: (value: string) => void;
};

export function DistanceFilter({ label, options, value, onChange }: DistanceFilterProps) {
    return (
        <div className="mb-6">
            <FilterLabel>{label}</FilterLabel>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-neutral-canvas border border-neutral-border rounded-lg text-sm p-2 focus:ring-2 focus:ring-brand-primary"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
        </div>
    );
}
