type CheckboxItemProps = {
    label: string;
    checked: boolean;
    onChange: () => void;
};

export function CheckboxItem({ label, checked, onChange }: CheckboxItemProps) {
    return (
        <label className="flex items-center gap-2 cursor-pointer group">
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="rounded border-neutral-border text-brand-primary focus:ring-brand-primary"
            />
            <span className="text-sm text-neutral-text-strong group-hover:text-brand-primary">
                {label}
            </span>
        </label>
    );
}
