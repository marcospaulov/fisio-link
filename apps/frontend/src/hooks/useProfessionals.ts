"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Professional } from "@/consts/search";

type ProfessionalsResponse = {
    professionals: Professional[];
    total: number;
    isMock?: boolean;
};

export type ProfessionalsFilters = {
    especialidade?: string | null;
    cep?: string | null;
};

type UseProfessionalsResult = {
    professionals: Professional[];
    total: number;
    isLoading: boolean;
    error: string | null;
    isMock: boolean;
    refetch: () => void;
};

const CEP_DEBOUNCE_MS = 600;

function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || "https://fisiolink-backend.vercel.app";
}

export function useProfessionals(filters: ProfessionalsFilters): UseProfessionalsResult {
    const [professionals, setProfessionals] = useState<Professional[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isMock, setIsMock] = useState(false);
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

                setIsLoading(true);
                setError(null);

                fetch(`${getApiBaseUrl()}/professionals?${params.toString()}`, { signal: controller.signal })
                    .then((res) => {
                        if (!res.ok) throw new Error(`HTTP ${res.status}`);
                        return res.json() as Promise<ProfessionalsResponse>;
                    })
                    .then((data) => {
                        setProfessionals(data.professionals ?? []);
                        setTotal(data.total ?? 0);
                        setIsMock(data.isMock ?? false);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filters.especialidade, filters.cep, fetchKey]);

    // Cleanup abort on unmount
    useEffect(() => {
        return () => {
            abortRef.current?.abort();
        };
    }, []);

    return { professionals, total, isLoading, error, isMock, refetch };
}
