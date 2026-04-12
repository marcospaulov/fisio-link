type SectionHeadingProps = {
  eyebrow: string;
  title: string;
};

export function SectionHeading({ eyebrow, title }: SectionHeadingProps) {
  return (
    <div>
      <span className="text-brand-primary font-bold tracking-widest text-xs uppercase">{eyebrow}</span>
      <h2 className="text-3xl font-extrabold text-neutral-text-strong mt-2">{title}</h2>
    </div>
  );
}
