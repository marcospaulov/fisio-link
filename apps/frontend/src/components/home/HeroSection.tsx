import Image from "next/image";
import Link from "next/link";

import { MaterialIcon } from "@/components/core/MaterialIcon";
import { HOME_CONTENT } from "@/consts/home";

export function HeroSection() {
  const { hero } = HOME_CONTENT;

  return (
    <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden bg-neutral-surface">
      <div className="absolute inset-0 z-0 opacity-20">
        <Image src={hero.backgroundImage} alt={hero.imageAlt} fill className="object-cover" priority />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/20 to-neutral-canvas z-0" />

      <div className="container mx-auto px-6 relative z-10 text-center">
        <h1 className="text-4xl md:text-6xl font-black text-neutral-text-strong mb-6 tracking-tight leading-tight font-sans">
          {hero.title.line1} <br /> {hero.title.line2}
        </h1>
        <p className="text-lg text-neutral-text-muted mb-10 max-w-2xl mx-auto font-medium">{hero.subtitle}</p>

        <div className="max-w-4xl mx-auto bg-brand-glass backdrop-blur-md p-2 rounded-2xl shadow-premium flex flex-col md:flex-row gap-2 border border-brand-primary/20">
          <div className="flex-1 flex items-center px-4 py-3 bg-neutral-canvas/80 rounded-xl border border-neutral-border">
            <MaterialIcon name="location_on" className="text-brand-primary mr-3" />
            <input
              type="text"
              placeholder={hero.searchPlaceholder}
              className="w-full border-none focus:ring-0 text-neutral-text-strong placeholder:text-neutral-text-muted bg-transparent outline-none"
            />
          </div>
          <Link
            href="/busca"
            className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong font-bold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-hover"
          >
            <MaterialIcon name="search" />
            {hero.searchButtonLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
