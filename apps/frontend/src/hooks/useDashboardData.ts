"use client";

import { useCallback, useEffect, useState } from "react";

import type { DashboardData } from "@/consts/dashboard";
import { useAuthCookie } from "@/hooks/useAuthCookie";

function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || "https://fisiolink-backend.vercel.app";
}

type UseDashboardDataResult = {
    data: DashboardData | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
};

export function useDashboardData(): UseDashboardDataResult {
    const { token, validateTokenInCookies } = useAuthCookie();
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
            setIsLoading(true);
            setError(null);

            try {
                const response = await fetch(`${getApiBaseUrl()}/dashboard`, {
                    signal: controller.signal,
                    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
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

                setError("Nao foi possivel carregar o dashboard.");
            } finally {
                setIsLoading(false);
            }
        }

        void fetchDashboard();

        return () => {
            controller.abort();
        };
    }, [token, fetchKey]);

    return {
        data,
        isLoading,
        error,
        refetch,
    };
}
