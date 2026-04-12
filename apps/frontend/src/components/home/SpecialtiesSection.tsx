import Link from "next/link";

import { MaterialIcon } from "@/components/core/MaterialIcon";
import { SectionHeading } from "@/components/core/SectionHeading";
import { HOME_CONTENT } from "@/consts/home";

export function SpecialtiesSection() {
  const { specialties } = HOME_CONTENT;

  return (
    <section className="py-24 bg-neutral-canvas">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <SectionHeading eyebrow={specialties.eyebrow} title={specialties.title} />
          <Link href="/search" className="text-brand-primary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
            {specialties.seeAllLabel} <MaterialIcon name="arrow_forward" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {specialties.items.map((specialty) => (
            <Link
              key={specialty.title}
              href={`/search?especialidade=${encodeURIComponent(specialty.title)}`}
              className="group p-8 rounded-3xl bg-neutral-surface hover:bg-brand-primary/10 border border-transparent hover:border-brand-primary/40 transition-all cursor-pointer shadow-soft hover:shadow-hover"
            >
              <div className="w-14 h-14 bg-neutral-canvas rounded-2xl flex items-center justify-center text-brand-primary shadow-sm group-hover:scale-110 transition-transform mb-6 border border-neutral-border">
                <MaterialIcon name={specialty.icon} className="text-3xl" />
              </div>
              <h3 className="text-xl font-bold text-neutral-text-strong mb-3 leading-tight">{specialty.title}</h3>
              <p className="text-neutral-text-muted text-sm leading-relaxed">{specialty.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
