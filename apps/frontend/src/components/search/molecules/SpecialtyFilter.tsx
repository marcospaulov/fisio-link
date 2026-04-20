import { CheckboxItem } from "../atoms/CheckboxItem";
import { FilterLabel } from "../atoms/FilterLabel";

type SpecialtyFilterProps = {
    label: string;
    options: string[];
    selectedSpecialty: string | null;
    onSpecialtyChange: (specialty: string) => void;
};

export function SpecialtyFilter({
    label,
    options,
    selectedSpecialty,
    onSpecialtyChange,
}: SpecialtyFilterProps) {
    return (
        <div className="mb-6">
            <FilterLabel>{label}</FilterLabel>
            <div className="space-y-2">
                <CheckboxItem
                    label="Todas as Especialidades"
                    checked={!selectedSpecialty}
                    onChange={() => onSpecialtyChange("")}
                />
                {options.map((item) => (
                    <CheckboxItem
                        key={item}
                        label={item}
                        checked={selectedSpecialty === item}
                        onChange={() => onSpecialtyChange(item)}
                    />
                ))}
            </div>
        </div>
    );
}
