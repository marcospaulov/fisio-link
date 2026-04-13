type FilterLabelProps = {
    children: React.ReactNode;
};

export function FilterLabel({ children }: FilterLabelProps) {
    return (
        <label className="block text-xs font-bold text-neutral-text-muted uppercase tracking-wider mb-3">
            {children}
        </label>
    );
}
