type PromoCardProps = {
    title: string;
    description: string;
    cta: string;
    icon: string;
};

export function PromoCard({ title, description, cta, icon }: PromoCardProps) {
    return (
        <div className="bg-linear-to-br from-brand-primary to-brand-accent rounded-2xl p-6 text-neutral-canvas overflow-hidden relative shadow-soft">
            <div className="relative z-10">
                <h4 className="font-bold text-lg leading-tight mb-2">{title}</h4>
                <p className="text-xs text-neutral-canvas/90 mb-4 opacity-90">{description}</p>
                <button className="bg-neutral-canvas text-brand-primary text-xs font-bold px-4 py-2 rounded-full uppercase hover:scale-105 transition-transform">
                    {cta}
                </button>
            </div>
            <span className="material-symbols-outlined absolute -bottom-4 -right-4 text-8xl opacity-20 rotate-12">
                {icon}
            </span>
        </div>
    );
}
