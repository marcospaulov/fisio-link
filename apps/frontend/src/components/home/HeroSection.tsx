"use client";

import { FormEvent, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { MaterialIcon } from "@/components/core/MaterialIcon";
import { HOME_CONTENT } from "@/consts/home";

export function HeroSection() {
  const { hero } = HOME_CONTENT;
  const router = useRouter();
  const [cep, setCep] = useState("");

  const handleCepChange = (value: string) => {
    const digitsOnly = value.replace(/\D/g, "").slice(0, 8);
    setCep(digitsOnly);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedCep = cep.trim();
    if (!trimmedCep) {
      router.push("/search");
      return;
    }

    const params = new URLSearchParams({ cep: trimmedCep });
    router.push(`/search?${params.toString()}`);
  };

  return (
    <section className="relative min-h-125 flex items-center justify-center overflow-hidden bg-neutral-surface">
      <div className="absolute inset-0 z-0 opacity-20">
        <Image src={hero.backgroundImage} alt={hero.imageAlt} fill className="object-cover" priority />
      </div>
      <div className="absolute inset-0 bg-linear-to-b from-brand-primary/20 to-neutral-canvas z-0" />

      <div className="container mx-auto px-6 relative z-10 text-center">
        <h1 className="text-4xl md:text-6xl font-black text-neutral-text-strong mb-6 tracking-tight leading-tight font-sans">
          {hero.title.line1} <br /> {hero.title.line2}
        </h1>
        <p className="text-lg text-neutral-text-muted mb-10 max-w-2xl mx-auto font-medium">{hero.subtitle}</p>

        <form
          onSubmit={handleSearch}
          className="max-w-4xl mx-auto bg-brand-glass backdrop-blur-md p-2 rounded-2xl shadow-premium flex flex-col md:flex-row gap-2 border border-brand-primary/20"
        >
          <div className="flex-1 flex items-center px-4 py-3 bg-neutral-canvas/80 rounded-xl border border-neutral-border">
            <MaterialIcon name="location_on" className="text-brand-primary mr-3" />
            <input
              type="text"
              value={cep}
              onChange={(event) => handleCepChange(event.target.value)}
              inputMode="numeric"
              maxLength={8}
              placeholder={hero.searchPlaceholder}
              className="w-full border-none focus:ring-0 text-neutral-text-strong placeholder:text-neutral-text-muted bg-transparent outline-none"
            />
          </div>
          <button
            type="submit"
            className="bg-brand-primary hover:bg-brand-primary-hover text-neutral-text-strong font-bold px-8 py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-hover"
          >
            <MaterialIcon name="search" />
            {hero.searchButtonLabel}
          </button>
        </form>
      </div>
    </section>
  );
}
