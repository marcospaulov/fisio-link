"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { getApiBaseUrl } from "@/utils/api";
import { useToast } from "@/context/ToastContext";

async function getErrorMessage(response: Response, fallback: string): Promise<string> {
    try {
        const data = await response.json();
        return data.message || fallback;
    } catch {
        return fallback;
    }
}

export type Disponibilidade = {
    idDisponibilidade: number;
    idFisioterapeuta: number;
    diaSemana: string;
    horaInicio: string;
    horaFim: string;
    createdAt: string;
};

export type CreateDisponibilidadePayload = {
    diaSemana: string;
    horaInicio: string;
    horaFim: string;
};

export function useDisponibilidade() {
    const { token, isInitializing, validateTokenInCookies } = useAuthCookie();
    const { showToast } = useToast();
    const [disponibilidades, setDisponibilidades] = useState<Disponibilidade[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchDisponibilidades = useCallback(async () => {
        if (isInitializing || !token) {
            if (process.env.NODE_ENV === "development") {
                console.debug("[useDisponibilidade] Initializing or no token, skipping fetch.");
            }
            if (!isInitializing) {
                setIsLoading(false);
            }
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            if (process.env.NODE_ENV === "development") {
                console.debug("[useDisponibilidade] Fetching disponibilidades...");
            }
            const response = await fetch(`${getApiBaseUrl()}/disponibilidade/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const message = await getErrorMessage(response, "Falha ao carregar disponibilidades");
                if (response.status === 401 || response.status === 403) {
                    showToast(message, "error");
                }
                throw new Error(message);
            }

            const data = await response.json();
            setDisponibilidades(data);
        } catch (err) {
            console.error("[useDisponibilidade] Error fetching:", err);
            setError(err instanceof Error ? err.message : "Erro desconhecido");
        } finally {
            setIsLoading(false);
        }
    }, [isInitializing, showToast, token]);

    const addDisponibilidade = async (payload: CreateDisponibilidadePayload) => {
        if (!token) {
            const hasCookie = typeof document !== "undefined" && document.cookie.includes("fisiolink_auth_token");
            console.error("[useDisponibilidade] addDisponibilidade failed: No token in state.", { hasCookie });

            const msg = "Sessão expirada ou não autenticado. Por favor, faça login novamente.";
            showToast(msg, "error");
            throw new Error(msg);
        }

        try {
            if (process.env.NODE_ENV === "development") {
                console.debug("[useDisponibilidade] Adding slot:", payload);
            }
            const response = await fetch(`${getApiBaseUrl()}/disponibilidade`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const message = await getErrorMessage(response, "Falha ao adicionar disponibilidade");
                showToast(message, "error");
                throw new Error(message);
            }

            showToast("Horário adicionado com sucesso!", "success");
            await fetchDisponibilidades();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erro ao adicionar";
            setError(message);
            throw err;
        }
    };

    const removeDisponibilidade = async (id: number) => {
        if (!token) {
            const msg = "Sessão expirada. Por favor, faça login novamente.";
            showToast(msg, "error");
            throw new Error(msg);
        }

        try {
            const response = await fetch(`${getApiBaseUrl()}/disponibilidade/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                const message = await getErrorMessage(response, "Falha ao remover disponibilidade");
                showToast(message, "error");
                throw new Error(message);
            }

            showToast("Horário removido com sucesso!", "success");
            await fetchDisponibilidades();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erro ao remover";
            setError(message);
            throw err;
        }
    };

    // Ensure token is synced from cookies on mount
    useEffect(() => {
        if (process.env.NODE_ENV === "development") {
            console.debug("[useDisponibilidade] Mounting, validating token...");
        }
        validateTokenInCookies();
    }, [validateTokenInCookies]);

    useEffect(() => {
        if (!isInitializing) {
            fetchDisponibilidades();
        }
    }, [fetchDisponibilidades, token, isInitializing]);

    return {
        disponibilidades,
        isLoading,
        error,
        addDisponibilidade,
        removeDisponibilidade,
        refetch: fetchDisponibilidades,
    };
}
