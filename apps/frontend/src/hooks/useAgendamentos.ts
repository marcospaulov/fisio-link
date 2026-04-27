"use client";

import { useCallback, useState } from "react";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { getApiBaseUrl, normalizeAgendamentosResponse } from "@/utils/api";
import type { Agendamento, CreateAgendamentoDto, CreateAvaliacaoDto, UpdateStatusAgendamentoDto } from "@/dtos";

export function useAgendamentos() {
    const { token, hasToken, isInitializing, removeToken, validateTokenInCookies } = useAuthCookie();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isAuthError, setIsAuthError] = useState(false);

    const fetchAgendamentos = useCallback(async (type: "me" | "profissional"): Promise<Agendamento[]> => {
        if (isInitializing) {
            return [];
        }

        if (!hasToken || !token) {
            const hasValidSession = validateTokenInCookies();
            if (hasValidSession) {
                return [];
            }

            setIsAuthError(true);
            setError("Sessão expirada. Por favor, faça login novamente.");
            return [];
        }

        setIsLoading(true);
        setError(null);
        setIsAuthError(false);

        try {
            const response = await fetch(`${getApiBaseUrl()}/agendamentos/${type}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthError(true);
                    removeToken();
                    throw new Error("Sessão expirada. Por favor, faça login novamente.");
                }
                throw new Error(`Erro ao buscar agendamentos: ${response.status}`);
            }

            const data = await response.json();
            return normalizeAgendamentosResponse(data);
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erro desconhecido";
            setError(message);
            return [];
        } finally {
            setIsLoading(false);
        }
    }, [token, hasToken, isInitializing, removeToken, validateTokenInCookies]);

    const createAgendamento = useCallback(async (dto: CreateAgendamentoDto): Promise<Agendamento | null> => {
        if (isInitializing || !hasToken || !token) {
            const hasValidSession = validateTokenInCookies();
            if (hasValidSession) {
                throw new Error("Sessão em sincronização. Tente novamente em alguns segundos.");
            }

            setIsAuthError(true);
            const message = "Sessão expirada. Por favor, faça login novamente.";
            setError(message);
            throw new Error(message);
        }

        setIsLoading(true);
        setError(null);
        setIsAuthError(false);

        try {
            const response = await fetch(`${getApiBaseUrl()}/agendamentos`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(dto),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthError(true);
                    removeToken();
                    throw new Error("Sessão expirada. Por favor, faça login novamente.");
                }
                const errorData = await response.json();
                throw new Error(errorData.message || "Erro ao criar agendamento");
            }

            return await response.json();
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erro desconhecido";
            setError(message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [token, hasToken, isInitializing, removeToken, validateTokenInCookies]);

    const updateStatus = useCallback(async (id: number, status: "CONFIRMADO" | "CANCELADO" | "CONCLUIDO"): Promise<void> => {
        if (isInitializing || !hasToken || !token) {
            const hasValidSession = validateTokenInCookies();
            if (hasValidSession) {
                throw new Error("Sessão em sincronização. Tente novamente em alguns segundos.");
            }

            setIsAuthError(true);
            const message = "Sessão expirada. Por favor, faça login novamente.";
            setError(message);
            throw new Error(message);
        }

        setIsLoading(true);
        setError(null);
        setIsAuthError(false);

        try {
            const response = await fetch(`${getApiBaseUrl()}/agendamentos/${id}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ status } as UpdateStatusAgendamentoDto),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthError(true);
                    removeToken();
                    throw new Error("Sessão expirada. Por favor, faça login novamente.");
                }
                const errorData = await response.json().catch(() => null);
                const detail = errorData?.message || `HTTP ${response.status}`;
                throw new Error(`Erro ao atualizar status: ${detail}`);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erro desconhecido";
            setError(message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [token, hasToken, isInitializing, removeToken, validateTokenInCookies]);

    const createAvaliacao = useCallback(async (dto: CreateAvaliacaoDto): Promise<void> => {
        if (isInitializing || !hasToken || !token) {
            const hasValidSession = validateTokenInCookies();
            if (hasValidSession) {
                throw new Error("Sessão em sincronização. Tente novamente em alguns segundos.");
            }

            setIsAuthError(true);
            const message = "Sessão expirada. Por favor, faça login novamente.";
            setError(message);
            throw new Error(message);
        }

        setIsLoading(true);
        setError(null);
        setIsAuthError(false);

        try {
            const response = await fetch(`${getApiBaseUrl()}/avaliacoes`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(dto),
            });

            if (!response.ok) {
                if (response.status === 401) {
                    setIsAuthError(true);
                    removeToken();
                    throw new Error("Sessão expirada. Por favor, faça login novamente.");
                }

                const errorData = await response.json().catch(() => null) as { message?: string | string[] } | null;
                const message =
                    typeof errorData?.message === "string"
                        ? errorData.message
                        : Array.isArray(errorData?.message)
                            ? errorData.message.join(" ")
                            : "Erro ao registrar avaliação.";

                throw new Error(message);
            }
        } catch (err) {
            const message = err instanceof Error ? err.message : "Erro desconhecido";
            setError(message);
            throw err;
        } finally {
            setIsLoading(false);
        }
    }, [token, hasToken, isInitializing, removeToken, validateTokenInCookies]);

    return {
        isLoading,
        error,
        isAuthError,
        fetchAgendamentos,
        createAgendamento,
        updateStatus,
        createAvaliacao,
    };
}
