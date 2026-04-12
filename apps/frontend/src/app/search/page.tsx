"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { SearchFilters } from "@/components/search/organisms/SearchFilters";
import { ProfessionalFeed } from "@/components/search/organisms/ProfessionalFeed";
import { BUSCA_CONTENT } from "@/consts/search";
import { useProfessionals } from "@/hooks/useProfessionals";

export default function Busca() {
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

  const { professionals, total, isLoading, error, refetch } = useProfessionals({
    especialidade: selectedSpecialty,
    cep: cep || null,
  });

  const onSpecialtyChange = (specialty: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("especialidade", specialty);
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
              onClear={onClear}
            />
            <ProfessionalFeed
              professionals={professionals}
              total={total}
              isLoading={isLoading}
              error={error}
              onRetry={refetch}
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
