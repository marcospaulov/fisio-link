import Link from "next/link";

import { MaterialIcon } from "@/components/core/MaterialIcon";
import { HOME_CONTENT } from "@/consts/home";

export function CtaSection() {
  const { cta } = HOME_CONTENT;

  return (
    <section className="py-24 bg-neutral-text-strong text-neutral-canvas overflow-hidden relative">
      <div className="absolute right-0 top-0 w-1/3 h-full opacity-10 pointer-events-none text-brand-primary">
        <MaterialIcon name={cta.icon} className="text-[300px] rotate-12" />
      </div>
      <div className="container mx-auto px-6 text-center relative z-10">
        <h2 className="text-4xl font-black mb-6 tracking-tight">{cta.title}</h2>
        <p className="text-neutral-text-muted mb-10 max-w-2xl mx-auto text-lg font-medium">{cta.subtitle}</p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <Link
            href="/cadastro"
            className="group sticky inline-flex items-center gap-3 bg-brand-primary text-neutral-text-strong font-black px-10 py-5 rounded-2xl hover:bg-brand-primary-hover transition-all shadow-premium hover:shadow-hover hover:-translate-y-1"
          >
            {cta.buttonLabel}
            <MaterialIcon name="arrow_forward" className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <p className="mt-8 text-sm text-neutral-text-muted font-bold uppercase tracking-widest">{cta.badge}</p>
      </div>
    </section>
  );
}
