"use client";

import { useCallback, useEffect, useState } from "react";

import { useAuthCookie } from "@/hooks/useAuthCookie";

export type SettingsProfile = {
    role: "PACIENTE" | "FISIOTERAPEUTA";
    name: string;
    email: string;
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: number;
    valorSessao?: string;
    endereco?: {
        cep?: string;
        rua?: string;
        numero?: string;
        bairro?: string;
        cidade?: string;
        estado?: string;
        complemento?: string;
    };
};

export type SettingsProfileUpdatePayload = {
    name?: string;
    email?: string;
    password?: string;
    role?: "PACIENTE" | "FISIOTERAPEUTA";
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: number;
    valorSessao?: string;
    endereco?: {
        cep?: string;
        rua?: string;
        numero?: string;
        bairro?: string;
        cidade?: string;
        estado?: string;
        complemento?: string;
    };
};

type SettingsProfileResponse = SettingsProfile & {
    message?: string;
};

function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || "https://fisiolink-backend.vercel.app";
}

function normalizeProfile(data: SettingsProfileResponse): SettingsProfile {
    return {
        role: data.role,
        name: data.name || "",
        email: data.email || "",
        cpf: data.cpf,
        convenio: data.convenio,
        cuidados: data.cuidados,
        crefito: data.crefito,
        especialidade: data.especialidade,
        raioAtendimento: data.raioAtendimento,
        valorSessao: data.valorSessao,
        endereco: data.endereco,
    };
}

export function useSettingsProfile() {
    const { token, hasToken, validateTokenInCookies } = useAuthCookie();
    const [profile, setProfile] = useState<SettingsProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const fetchProfile = useCallback(async () => {
        if (!hasToken || !token) {
            setProfile(null);
            setIsLoading(false);
            setError("Voce precisa estar autenticado para editar configuracoes.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`${getApiBaseUrl()}/auth/session`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const data = (await response.json()) as SettingsProfileResponse;
            if (!response.ok) {
                throw new Error(data.message || "Nao foi possivel carregar seu perfil.");
            }

            if (data.role !== "PACIENTE" && data.role !== "FISIOTERAPEUTA") {
                throw new Error("Tipo de usuario invalido no retorno da API.");
            }

            setProfile(normalizeProfile(data));
        } catch (fetchError) {
            setProfile(null);
            setError(fetchError instanceof Error ? fetchError.message : "Falha ao carregar perfil.");
        } finally {
            setIsLoading(false);
        }
    }, [hasToken, token]);

    useEffect(() => {
        validateTokenInCookies();
    }, [validateTokenInCookies]);

    useEffect(() => {
        void fetchProfile();
    }, [fetchProfile]);

    const updateProfile = useCallback(
        async (payload: SettingsProfileUpdatePayload) => {
            if (!hasToken || !token) {
                throw new Error("Voce precisa estar autenticado para atualizar configuracoes.");
            }

            setIsSaving(true);
            setSaveError(null);

            try {
                const sessionResponse = await fetch(`${getApiBaseUrl()}/auth/session`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                const sessionData = (await sessionResponse.json()) as SettingsProfileResponse;
                if (!sessionResponse.ok) {
                    throw new Error(sessionData.message || "Nao foi possivel validar sessao no backend.");
                }

                if (sessionData.role !== "PACIENTE" && sessionData.role !== "FISIOTERAPEUTA") {
                    throw new Error("Tipo de usuario invalido no retorno da API.");
                }

                const roleEndpoint =
                    sessionData.role === "PACIENTE"
                        ? `${getApiBaseUrl()}/users/profile/paciente`
                        : `${getApiBaseUrl()}/users/profile/fisioterapeuta`;

                const rolePayload =
                    sessionData.role === "PACIENTE"
                        ? {
                            cpf: payload.cpf,
                            convenio: payload.convenio,
                            cuidados: payload.cuidados,
                        }
                        : {
                            crefito: payload.crefito,
                            especialidade: payload.especialidade,
                            raioAtendimento: payload.raioAtendimento,
                            valorSessao: payload.valorSessao,
                        };

                const roleUpdateResponse = await fetch(roleEndpoint, {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(rolePayload),
                });

                if (!roleUpdateResponse.ok) {
                    const message = await roleUpdateResponse.text();
                    throw new Error(message || "Falha ao atualizar dados de perfil.");
                }

                const enderecoUpdateResponse = await fetch(`${getApiBaseUrl()}/users/profile/endereco`, {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload.endereco || {}),
                });

                if (!enderecoUpdateResponse.ok) {
                    const message = await enderecoUpdateResponse.text();
                    throw new Error(message || "Falha ao atualizar endereco.");
                }

                const refreshedSessionResponse = await fetch(`${getApiBaseUrl()}/auth/session`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                const refreshedSessionData = (await refreshedSessionResponse.json()) as SettingsProfileResponse;
                if (!refreshedSessionResponse.ok) {
                    throw new Error(refreshedSessionData.message || "Dados salvos, mas nao foi possivel recarregar perfil.");
                }

                if (refreshedSessionData.role !== "PACIENTE" && refreshedSessionData.role !== "FISIOTERAPEUTA") {
                    throw new Error("Tipo de usuario invalido no retorno da API.");
                }

                const normalized = normalizeProfile(refreshedSessionData);

                setProfile(normalized);
                return normalized;
            } catch (mutationError) {
                const message = mutationError instanceof Error ? mutationError.message : "Falha ao salvar perfil.";
                setSaveError(message);
                throw mutationError;
            } finally {
                setIsSaving(false);
            }
        },
        [hasToken, token],
    );

    return {
        profile,
        isLoading,
        error,
        isSaving,
        saveError,
        updateProfile,
        refetch: fetchProfile,
    };
}
