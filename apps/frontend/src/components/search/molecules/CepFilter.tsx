import { FilterLabel } from "../atoms/FilterLabel";

type CepFilterProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

export function CepFilter({ label, placeholder, value, onChange }: CepFilterProps) {
  return (
    <div className="mb-6">
      <FilterLabel>{label}</FilterLabel>
      <input
        type="text"
        inputMode="numeric"
        maxLength={9}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-neutral-canvas border border-neutral-border rounded-lg text-sm p-2 focus:ring-2 focus:ring-brand-primary placeholder:text-neutral-text-muted"
      />
    </div>
  );
}
