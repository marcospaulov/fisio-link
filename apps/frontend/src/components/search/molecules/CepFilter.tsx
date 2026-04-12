import { FilterLabel } from "../atoms/FilterLabel";
import { formatCep } from "@/utils/cep";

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
        onChange={(e) => onChange(formatCep(e.target.value))}
        className="w-full rounded-lg border border-neutral-border bg-neutral-canvas px-3 py-2 text-sm text-neutral-text-strong caret-brand-primary outline-none transition-colors placeholder:text-neutral-text-muted focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
      />
    </div>
  );
}
