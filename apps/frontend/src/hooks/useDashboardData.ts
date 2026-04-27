"use client";

import { useCallback, useEffect, useState } from "react";

import type { DashboardData } from "@/consts/dashboard";
import { useAuthCookie } from "@/hooks/useAuthCookie";

function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL!;
}

type UseDashboardDataResult = {
    data: DashboardData | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
};

export function useDashboardData(): UseDashboardDataResult {
    const { token, hasToken, isInitializing, validateTokenInCookies } = useAuthCookie();
    const [data, setData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [fetchKey, setFetchKey] = useState(0);

    const refetch = useCallback(() => {
        setFetchKey((prev) => prev + 1);
    }, []);

    useEffect(() => {
        validateTokenInCookies();
    }, [validateTokenInCookies]);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchDashboard() {
            if (isInitializing) {
                return;
            }

            if (!hasToken || !token) {
                const hasValidSession = validateTokenInCookies();
                if (hasValidSession) {
                    return;
                }

                setData(null);
                setError("Sessão expirada. Faça login novamente para acessar o dashboard.");
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setError(null);

            try {
                const response = await fetch(`${getApiBaseUrl()}/dashboard`, {
                    signal: controller.signal,
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const payload = (await response.json()) as DashboardData;
                setData(payload);
            } catch (requestError) {
                if (requestError instanceof Error && requestError.name === "AbortError") {
                    return;
                }

                setError("Não foi possível carregar o dashboard.");
            } finally {
                setIsLoading(false);
            }
        }

        void fetchDashboard();

        return () => {
            controller.abort();
        };
    }, [token, hasToken, isInitializing, fetchKey, validateTokenInCookies]);

    return {
        data,
        isLoading,
        error,
        refetch,
    };
}
