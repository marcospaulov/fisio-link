import { FilterLabel } from "../atoms/FilterLabel";

type DistanceFilterProps = {
    label: string;
    options: string[];
};

export function DistanceFilter({ label, options }: DistanceFilterProps) {
    return (
        <div className="mb-6">
            <FilterLabel>{label}</FilterLabel>
            <select className="w-full bg-neutral-canvas border border-neutral-border rounded-lg text-sm p-2 focus:ring-2 focus:ring-brand-primary">
                {options.map((opt) => (
                    <option key={opt}>{opt}</option>
                ))}
            </select>
        </div>
    );
}
