"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const AUTH_TOKEN_COOKIE = "fisiolink_auth_token";
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const AUTH_TOKEN_CHANGED_EVENT = "fisiolink-auth-token-changed";

type LoginPayload = {
    email: string;
    password: string;
};

type RegisterPayload = {
    name: string;
    email: string;
    password: string;
    role?: "PACIENTE" | "FISIOTERAPEUTA";
    cpf?: string;
    convenio?: string;
    cuidados?: string;
    crefito?: string;
    especialidade?: string;
    raioAtendimento?: number;
    valorSessao?: string;
    endereco?: {
        cep: string;
        rua: string;
        numero: string;
        bairro: string;
        cidade: string;
        estado: string;
        complemento?: string;
    };
};

type AuthResponse = {
    token?: string;
    [key: string]: unknown;
};

function parseCookie(name: string): string | null {
    if (typeof document === "undefined") {
        return null;
    }

    const target = `${name}=`;
    const cookies = document.cookie.split(";");

    for (const cookieEntry of cookies) {
        const cookie = cookieEntry.trim();
        if (cookie.startsWith(target)) {
            return decodeURIComponent(cookie.substring(target.length));
        }
    }

    return null;
}

function getApiBaseUrl(): string {
    return process.env.NEXT_PUBLIC_API_URL || "https://fisiolink-backend.vercel.app";
}

export function useAuthCookie() {
    const [token, setTokenState] = useState<string | null>(null);

    const readTokenFromCookies = useCallback(() => parseCookie(AUTH_TOKEN_COOKIE), []);

    useEffect(() => {
        setTokenState(readTokenFromCookies());
    }, [readTokenFromCookies]);

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        const handleTokenChanged = (event: Event) => {
            const customEvent = event as CustomEvent<{ token: string | null }>;
            const nextToken = customEvent.detail?.token ?? readTokenFromCookies();
            setTokenState(nextToken);
        };

        window.addEventListener(AUTH_TOKEN_CHANGED_EVENT, handleTokenChanged as EventListener);

        return () => {
            window.removeEventListener(AUTH_TOKEN_CHANGED_EVENT, handleTokenChanged as EventListener);
        };
    }, [readTokenFromCookies]);

    const notifyTokenChanged = useCallback((nextToken: string | null) => {
        if (typeof window === "undefined") {
            return;
        }

        window.dispatchEvent(
            new CustomEvent(AUTH_TOKEN_CHANGED_EVENT, {
                detail: { token: nextToken },
            }),
        );
    }, []);

    const validateTokenInCookies = useCallback(() => {
        const savedToken = readTokenFromCookies();
        setTokenState(savedToken);
        return Boolean(savedToken);
    }, [readTokenFromCookies]);

    const setToken = useCallback((newToken: string, maxAgeInSeconds = AUTH_COOKIE_MAX_AGE_SECONDS) => {
        if (typeof document === "undefined") {
            return;
        }

        document.cookie = `${AUTH_TOKEN_COOKIE}=${encodeURIComponent(newToken)}; path=/; max-age=${maxAgeInSeconds}; samesite=lax`;
        setTokenState(newToken);
        notifyTokenChanged(newToken);
    }, [notifyTokenChanged]);

    const removeToken = useCallback(() => {
        if (typeof document === "undefined") {
            return;
        }

        document.cookie = `${AUTH_TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax`;
        setTokenState(null);
        notifyTokenChanged(null);
    }, [notifyTokenChanged]);

    const login = useCallback(
        async (payload: LoginPayload): Promise<AuthResponse> => {
            const response = await fetch(`${getApiBaseUrl()}/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Nao foi possivel fazer login.");
            }

            const data = (await response.json()) as AuthResponse;
            if (!data.token) {
                throw new Error("Resposta de login sem token.");
            }

            setToken(data.token);
            return data;
        },
        [setToken],
    );

    const register = useCallback(
        async (payload: RegisterPayload): Promise<AuthResponse> => {
            const response = await fetch(`${getApiBaseUrl()}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Nao foi possivel concluir cadastro.");
            }

            const data = (await response.json()) as AuthResponse;
            if (!data.token) {
                throw new Error("Resposta de cadastro sem token.");
            }

            setToken(data.token);
            return data;
        },
        [setToken],
    );

    const hasToken = useMemo(() => Boolean(token), [token]);

    return {
        token,
        hasToken,
        validateTokenInCookies,
        login,
        register,
        setToken,
        removeToken,
    };
}