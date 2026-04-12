"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Professional } from "@/consts/search";
import { getApiBaseUrl, normalizeProfessionalsResponse } from "@/utils/api";

export type ProfessionalsFilters = {
    especialidade?: string | null;
    cep?: string | null;
    distancia?: string | null;
    precoMax?: number | null;
    ordenar?: "relevance" | "price" | "rating" | null;
};

type UseProfessionalsResult = {
    professionals: Professional[];
    total: number;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
};

const CEP_DEBOUNCE_MS = 600;

export function useProfessionals(filters: ProfessionalsFilters): UseProfessionalsResult {
    const [professionals, setProfessionals] = useState<Professional[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [fetchKey, setFetchKey] = useState(0);

    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const abortRef = useRef<AbortController | null>(null);

    const refetch = useCallback(() => setFetchKey((k) => k + 1), []);

    useEffect(() => {
        // Debounce CEP changes to avoid firing on every keystroke
        if (debounceRef.current) clearTimeout(debounceRef.current);

        debounceRef.current = setTimeout(
            () => {
                if (abortRef.current) abortRef.current.abort();
                const controller = new AbortController();
                abortRef.current = controller;

                const params = new URLSearchParams();
                if (filters.especialidade) params.set("especialidade", filters.especialidade);
                if (filters.cep) params.set("cep", filters.cep);
                if (filters.distancia) params.set("distancia", filters.distancia);
                if (typeof filters.precoMax === "number") params.set("precoMax", String(filters.precoMax));
                if (filters.ordenar) params.set("ordenar", filters.ordenar);

                setIsLoading(true);
                setError(null);

                fetch(`${getApiBaseUrl()}/professionals?${params.toString()}`, { signal: controller.signal })
                    .then((res) => {
                        if (!res.ok) throw new Error(`HTTP ${res.status}`);
                        return res.json() as Promise<unknown>;
                    })
                    .then((data) => {
                        const normalized = normalizeProfessionalsResponse(data);
                        setProfessionals(normalized.professionals);
                        setTotal(normalized.total);
                        setIsLoading(false);
                    })
                    .catch((err: unknown) => {
                        if (err instanceof Error && err.name === "AbortError") return;
                        setError("Erro ao carregar profissionais.");
                        setIsLoading(false);
                    });
            },
            filters.cep ? CEP_DEBOUNCE_MS : 0,
        );

        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, [filters.especialidade, filters.cep, filters.distancia, filters.precoMax, filters.ordenar, fetchKey]);

    // Cleanup abort on unmount
    useEffect(() => {
        return () => {
            abortRef.current?.abort();
        };
    }, []);

    return { professionals, total, isLoading, error, refetch };
}
