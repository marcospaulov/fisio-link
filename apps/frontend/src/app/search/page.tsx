"use client";

import { Suspense, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { SearchFilters } from "@/components/search/organisms/SearchFilters";
import { ProfessionalFeed } from "@/components/search/organisms/ProfessionalFeed";
import { BUSCA_CONTENT } from "@/consts/search";
import { useProfessionals } from "@/hooks/useProfessionals";

type SortValue = "relevance" | "price" | "rating";

const PRICE_MIN = 80;
const PRICE_MAX = 1000;

function parsePrice(sessionPrice: string): number {
  const onlyDigits = sessionPrice.replace(/[^\d]/g, "");
  const value = Number(onlyDigits);
  return Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
}

function parseDistance(distance: string): number {
  const normalized = distance.replace(",", ".");
  const value = Number.parseFloat(normalized);
  return Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
}

function BuscaContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const specialtyOptions = useMemo(
    () => BUSCA_CONTENT.filters.specialty.options,
    [],
  );

  const specialtyFromQuery = searchParams.get("especialidade");
  const selectedSpecialty =
    specialtyFromQuery && specialtyOptions.includes(specialtyFromQuery)
      ? specialtyFromQuery
      : null;

  const cep = searchParams.get("cep") ?? "";

  const distanceOptions = useMemo(
    () => BUSCA_CONTENT.filters.distance.options.map((option) => option.value),
    [],
  );

  const distanceFromQuery = searchParams.get("distancia") ?? "any";
  const selectedDistance = distanceOptions.includes(distanceFromQuery)
    ? distanceFromQuery
    : "any";

  const sortFromQuery = searchParams.get("ordenar") as SortValue | null;
  const sortBy: SortValue =
    sortFromQuery === "price" || sortFromQuery === "rating" || sortFromQuery === "relevance"
      ? sortFromQuery
      : "relevance";

  const maxPriceParam = searchParams.get("precoMax");
  const maxPriceFromQuery = maxPriceParam ? Number(maxPriceParam) : Number.NaN;
  const maxPrice = Number.isFinite(maxPriceFromQuery)
    ? Math.min(Math.max(maxPriceFromQuery, PRICE_MIN), PRICE_MAX)
    : PRICE_MAX;

  const { professionals, isLoading, error, refetch } = useProfessionals({
    especialidade: selectedSpecialty,
    cep: cep || null,
    distancia: selectedDistance === "any" ? null : selectedDistance,
    precoMax: maxPrice,
    ordenar: sortBy,
  });

  const filteredProfessionals = useMemo(() => {
    const maxDistance = selectedDistance === "any" ? null : Number(selectedDistance);

    const filtered = professionals.filter((professional) => {
      const professionalPrice = parsePrice(professional.sessionPrice);
      if (professionalPrice > maxPrice) return false;

      if (maxDistance === null) return true;

      const professionalDistance = parseDistance(professional.distance);
      return Number.isNaN(professionalDistance) ? true : professionalDistance <= maxDistance;
    });

    if (sortBy === "price") {
      return [...filtered].sort(
        (a, b) => parsePrice(a.sessionPrice) - parsePrice(b.sessionPrice),
      );
    }

    if (sortBy === "rating") {
      return [...filtered].sort((a, b) => Number(b.rating) - Number(a.rating));
    }

    return filtered;
  }, [professionals, maxPrice, selectedDistance, sortBy]);

  const onSpecialtyChange = (specialty: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (specialty) {
      params.set("especialidade", specialty);
    } else {
      params.delete("especialidade");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const onCepChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("cep", value);
    } else {
      params.delete("cep");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const onClear = () => {
    router.replace(pathname);
  };

  const onDistanceChange = (distance: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (distance === "any") {
      params.delete("distancia");
    } else {
      params.set("distancia", distance);
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const onMaxPriceChange = (value: number) => {
    if (value === maxPrice) return;

    const params = new URLSearchParams(searchParams.toString());
    if (value >= PRICE_MAX) {
      params.delete("precoMax");
    } else {
      params.set("precoMax", String(value));
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const onSortChange = (value: SortValue) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "relevance") {
      params.delete("ordenar");
    } else {
      params.set("ordenar", value);
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  return (
    <>
      <Header />
      <main className="flex-1 bg-neutral-surface min-h-screen">
        <div className="p-8 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            <SearchFilters
              selectedSpecialty={selectedSpecialty}
              onSpecialtyChange={onSpecialtyChange}
              cep={cep}
              onCepChange={onCepChange}
              selectedDistance={selectedDistance}
              onDistanceChange={onDistanceChange}
              maxPrice={maxPrice}
              onMaxPriceChange={onMaxPriceChange}
              onClear={onClear}
            />
            <ProfessionalFeed
              professionals={filteredProfessionals}
              total={filteredProfessionals.length}
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
              sortBy={sortBy}
              onSortChange={onSortChange}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function Busca() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-surface" />}>
      <BuscaContent />
    </Suspense>
  );
}
