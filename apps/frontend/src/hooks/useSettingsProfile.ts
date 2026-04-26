"use client";

import { useCallback, useEffect, useState } from "react";

import type {
    SettingsProfileDto,
    SettingsProfileResponseDto,
    SettingsProfileUpdateDto,
} from "@/dtos";
import { isUserRole } from "@/dtos";
import { useAuthCookie } from "@/hooks/useAuthCookie";
import { getApiBaseUrl } from "@/utils/api";

export type SettingsProfile = SettingsProfileDto;
export type SettingsProfileUpdatePayload = SettingsProfileUpdateDto;

export type GenerateProfessionalBioPayload = {
    nome: string;
    especialidade: string;
    anoFormacao?: string;
    instituicaoEnsino?: string;
    tempoExperiencia?: string;
};

const SESSION_ENDPOINT = "/auth/session";
const PACIENTE_PROFILE_ENDPOINT = "/users/profile/paciente";
const FISIOTERAPEUTA_PROFILE_ENDPOINT = "/users/profile/fisioterapeuta";
const ADDRESS_PROFILE_ENDPOINT = "/users/profile/endereco";
// TODO(backend): implement this route and return the generated bio as either
// 1) plain string body,
// 2) JSON { bio: string },
// 3) JSON { content: string }, or
// 4) JSON { data: { bio: string } }.
const GENERATE_BIO_ENDPOINT = "/users/profile/fisioterapeuta/bio/ai";

async function parseJsonResponse<T>(response: Response): Promise<T | null> {
    const text = await response.text();
    if (!text) {
        return null;
    }

    try {
        return JSON.parse(text) as T;
    } catch {
        return null;
    }
}

function normalizeProfile(data: SettingsProfileResponseDto): SettingsProfile {
    return {
        role: data.role,
        name: data.name || "",
        email: data.email || "",
        telefone: data.telefone,
        bio: data.bio,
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
    const { token, hasToken, isInitializing, validateTokenInCookies } = useAuthCookie();
    const [profile, setProfile] = useState<SettingsProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);

    const fetchProfile = useCallback(async () => {
        if (isInitializing) {
            return;
        }

        if (!hasToken || !token) {
            setProfile(null);
            setIsLoading(false);
            setError("Você precisa estar autenticado para editar configurações.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`${getApiBaseUrl()}${SESSION_ENDPOINT}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            });

            const data = await parseJsonResponse<SettingsProfileResponseDto>(response);
            if (!response.ok) {
                throw new Error(data?.message || "Não foi possível carregar seu perfil.");
            }

            if (!data) {
                throw new Error("Resposta inválida ao carregar configurações.");
            }

            if (!isUserRole(data.role)) {
                throw new Error("Tipo de usuário inválido no retorno da API.");
            }

            setProfile(normalizeProfile(data));
        } catch (fetchError) {
            setProfile(null);
            setError(fetchError instanceof Error ? fetchError.message : "Falha ao carregar perfil.");
        } finally {
            setIsLoading(false);
        }
    }, [hasToken, isInitializing, token]);

    useEffect(() => {
        validateTokenInCookies();
    }, [validateTokenInCookies]);

    useEffect(() => {
        void fetchProfile();
    }, [fetchProfile]);

    const updateProfile = useCallback(
        async (payload: SettingsProfileUpdatePayload) => {
            if (!hasToken || !token) {
                throw new Error("Você precisa estar autenticado para atualizar configurações.");
            }

            setIsSaving(true);
            setSaveError(null);

            try {
                const sessionResponse = await fetch(`${getApiBaseUrl()}${SESSION_ENDPOINT}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                const sessionData = await parseJsonResponse<SettingsProfileResponseDto>(sessionResponse);
                if (!sessionResponse.ok) {
                    throw new Error(sessionData?.message || "Não foi possível validar sessão no backend.");
                }

                if (!sessionData) {
                    throw new Error("Resposta inválida ao validar sessão.");
                }

                if (!isUserRole(sessionData.role)) {
                    throw new Error("Tipo de usuário inválido no retorno da API.");
                }

                const profileEndpoint = sessionData.role === "PACIENTE"
                    ? PACIENTE_PROFILE_ENDPOINT
                    : FISIOTERAPEUTA_PROFILE_ENDPOINT;

                const rolePayload = sessionData.role === "PACIENTE"
                    ? {
                        telefone: payload.telefone,
                        cpf: payload.cpf,
                        convenio: payload.convenio,
                        cuidados: payload.cuidados,
                    }
                    : {
                        telefone: payload.telefone,
                        bio: payload.bio,
                        crefito: payload.crefito,
                        especialidade: payload.especialidade,
                        raioAtendimento: payload.raioAtendimento,
                        valorAtendimento: payload.valorSessao ? Number(payload.valorSessao) : undefined,
                    };

                const updateResponse = await fetch(`${getApiBaseUrl()}${profileEndpoint}`, {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(rolePayload),
                });

                const updatedData = await parseJsonResponse<SettingsProfileResponseDto>(updateResponse);
                if (!updateResponse.ok) {
                    throw new Error(updatedData?.message || "Falha ao atualizar configurações.");
                }

                const addressResponse = await fetch(`${getApiBaseUrl()}${ADDRESS_PROFILE_ENDPOINT}`, {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload.endereco || {}),
                });

                const addressData = await parseJsonResponse<SettingsProfileResponseDto>(addressResponse);
                if (!addressResponse.ok) {
                    throw new Error(addressData?.message || "Falha ao atualizar configurações.");
                }

                const refreshedSessionResponse = await fetch(`${getApiBaseUrl()}${SESSION_ENDPOINT}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    cache: "no-store",
                });

                const refreshedSessionData = await parseJsonResponse<SettingsProfileResponseDto>(refreshedSessionResponse);
                if (!refreshedSessionResponse.ok) {
                    throw new Error(refreshedSessionData?.message || "Dados salvos, mas não foi possível recarregar perfil.");
                }

                if (!refreshedSessionData) {
                    throw new Error("Resposta inválida ao recarregar perfil.");
                }

                if (!isUserRole(refreshedSessionData.role)) {
                    throw new Error("Tipo de usuário inválido no retorno da API.");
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

    const generateProfessionalBio = useCallback(
        async (payload: GenerateProfessionalBioPayload) => {
            if (!hasToken || !token) {
                throw new Error("Você precisa estar autenticado para gerar a bio.");
            }

            const response = await fetch(`${getApiBaseUrl()}${GENERATE_BIO_ENDPOINT}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    nome: payload.nome,
                    especialidade: payload.especialidade,
                    ano_formacao: payload.anoFormacao,
                    instituicao_ensino: payload.instituicaoEnsino,
                    tempo_experiencia: payload.tempoExperiencia,
                }),
            });

            const rawBody = await response.text();

            let generatedBio: string | null = null;
            let apiMessage: string | null = null;

            if (rawBody.trim().length > 0) {
                try {
                    const parsed = JSON.parse(rawBody) as unknown;

                    if (typeof parsed === "string") {
                        generatedBio = parsed.trim();
                    } else if (parsed && typeof parsed === "object") {
                        const record = parsed as Record<string, unknown>;

                        apiMessage = typeof record.message === "string" ? record.message : null;

                        generatedBio =
                            (typeof record.bio === "string" ? record.bio : null) ||
                            (typeof record.content === "string" ? record.content : null) ||
                            (record.data && typeof record.data === "object" && typeof (record.data as Record<string, unknown>).bio === "string"
                                ? ((record.data as Record<string, unknown>).bio as string)
                                : null);
                    }
                } catch {
                    generatedBio = rawBody.trim();
                }
            }

            if (!response.ok) {
                throw new Error(apiMessage || "A funcionalidade de IA ainda não está disponível no backend.");
            }

            if (!generatedBio || generatedBio.trim().length === 0) {
                throw new Error("A rota de IA não retornou uma bio válida.");
            }

            const normalizedBio = generatedBio.trim();
            setProfile((current) => (current ? { ...current, bio: normalizedBio } : current));

            return normalizedBio;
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
        generateProfessionalBio,
        refetch: fetchProfile,
    };
}
