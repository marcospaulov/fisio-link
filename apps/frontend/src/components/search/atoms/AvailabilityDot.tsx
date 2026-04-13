type AvailabilityDotProps = {
    title: string;
};

export function AvailabilityDot({ title }: AvailabilityDotProps) {
    return (
        <div
            className="absolute -bottom-2 -right-2 bg-status-success w-5 h-5 rounded-full border-4 border-neutral-canvas shadow-sm"
            title={title}
        />
    );
}
