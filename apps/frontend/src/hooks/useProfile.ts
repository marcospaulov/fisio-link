"use client";

import { useCallback, useEffect, useState } from "react";

import type { ProfileData } from "@/consts/perfil";
import { getApiBaseUrl, normalizeProfileResponse } from "@/utils/api";

type UseProfileResult = {
    profile: ProfileData | null;
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
};

export function useProfile(profileId: string): UseProfileResult {
    const [profile, setProfile] = useState<ProfileData | null>(null);
    const [isLoading, setIsLoading] = useState(Boolean(profileId));
    const [error, setError] = useState<string | null>(null);
    const [fetchKey, setFetchKey] = useState(0);

    const refetch = useCallback(() => {
        setIsLoading(true);
        setError(null);
        setFetchKey((key) => key + 1);
    }, []);
    const hasProfileId = Boolean(profileId);

    useEffect(() => {
        if (!hasProfileId) {
            return;
        }

        const controller = new AbortController();

        fetch(`${getApiBaseUrl()}/professionals/${profileId}`, { signal: controller.signal })
            .then((response) => {
                if (response.status === 404) {
                    throw new Error("not-found");
                }

                if (!response.ok) {
                    throw new Error(`http-${response.status}`);
                }

                return response.json() as Promise<unknown>;
            })
            .then((data) => {
                setProfile(normalizeProfileResponse(data, profileId));
                setIsLoading(false);
            })
            .catch((err: unknown) => {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                setProfile(null);
                setError(err instanceof Error ? err.message : "unknown-error");
                setIsLoading(false);
            });

        return () => {
            controller.abort();
        };
    }, [fetchKey, hasProfileId, profileId]);

    if (!hasProfileId) {
        return {
            profile: null,
            isLoading: false,
            error: "missing-id",
            refetch,
        };
    }

    return { profile, isLoading, error, refetch };
}