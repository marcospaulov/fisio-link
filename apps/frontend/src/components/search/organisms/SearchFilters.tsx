import { BUSCA_CONTENT } from "@/consts/search";
import { CepFilter } from "../molecules/CepFilter";
import { DistanceFilter } from "../molecules/DistanceFilter";
import { PriceRangeFilter } from "../molecules/PriceRangeFilter";
import { SpecialtyFilter } from "../molecules/SpecialtyFilter";
import { PromoCard } from "./PromoCard";

type SearchFiltersProps = {
    selectedSpecialty: string | null;
    onSpecialtyChange: (specialty: string) => void;
    cep: string;
    onCepChange: (cep: string) => void;
    onClear: () => void;
};

export function SearchFilters({
    selectedSpecialty,
    onSpecialtyChange,
    cep,
    onCepChange,
    onClear,
}: SearchFiltersProps) {
    const { filters, promo } = BUSCA_CONTENT;

    return (
        <aside className="w-full lg:w-72 shrink-0 space-y-8">
            <div>
                <h3 className="font-bold text-neutral-text-strong mb-4 flex items-center gap-2">
                    <span className="material-symbols-outlined text-brand-primary">{filters.icon}</span>
                    {filters.title}
                </h3>
                <CepFilter
                    label={filters.cep.label}
                    placeholder={filters.cep.placeholder}
                    value={cep}
                    onChange={onCepChange}
                />
                <SpecialtyFilter
                    label={filters.specialty.label}
                    options={filters.specialty.options}
                    selectedSpecialty={selectedSpecialty}
                    onSpecialtyChange={onSpecialtyChange}
                />
                <PriceRangeFilter
                    label={filters.price.label}
                    minLabel={filters.price.min}
                    maxLabel={filters.price.max}
                />
                <DistanceFilter
                    label={filters.distance.label}
                    options={filters.distance.options}
                />
                <button
                    onClick={onClear}
                    className="w-full py-2 bg-neutral-border/50 text-neutral-text-strong font-semibold rounded-lg hover:bg-neutral-border transition-colors text-sm"
                >
                    {filters.clearButton}
                </button>
            </div>
            <PromoCard {...promo} />
        </aside>
    );
}
