"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { AuthResponse, LoginPayload, RegisterPayload } from "@/dtos";
export { UserRole, isUserRole } from "@/dtos";

const AUTH_TOKEN_COOKIE = "fisiolink_auth_token";
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const AUTH_TOKEN_CHANGED_EVENT = "fisiolink-auth-token-changed";
const BACKEND_CONNECTION_ERROR_MESSAGE = "Não foi possível conectar ao backend. Verifique se a API está online e tente novamente.";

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
    return process.env.NEXT_PUBLIC_API_URL!;
}

function stripHtmlTags(value: string): string {
    return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

async function getResponseErrorMessage(response: Response, fallbackMessage: string): Promise<string> {
    const contentType = response.headers.get("content-type")?.toLowerCase() || "";

    try {
        if (response.status === 404 && !contentType.includes("application/json")) {
            return BACKEND_CONNECTION_ERROR_MESSAGE;
        }

        if (contentType.includes("application/json")) {
            const data = (await response.json()) as { message?: string | string[] };
            if (Array.isArray(data.message)) {
                const joined = data.message.join(" ").trim();
                return joined || fallbackMessage;
            }

            if (typeof data.message === "string" && data.message.trim()) {
                if (data.message.includes("ECONNREFUSED") || data.message.includes("ENOTFOUND")) {
                    return BACKEND_CONNECTION_ERROR_MESSAGE;
                }
                return data.message.trim();
            }

            return fallbackMessage;
        }

        const rawText = (await response.text()).trim();
        if (!rawText) {
            return fallbackMessage;
        }

        if (rawText.includes("<") && rawText.includes(">")) {
            const stripped = stripHtmlTags(rawText);
            if (
                rawText.includes("<!DOCTYPE html") ||
                rawText.includes("This page could not be found") ||
                rawText.includes("__next_f.push")
            ) {
                return BACKEND_CONNECTION_ERROR_MESSAGE;
            }
            return stripped || fallbackMessage;
        }

        if (rawText.includes("This page could not be found") || rawText.includes("__next_f.push")) {
            return BACKEND_CONNECTION_ERROR_MESSAGE;
        }

        if (rawText.length > 240) {
            return fallbackMessage;
        }

        return rawText;
    } catch {
        return fallbackMessage;
    }
}

export function useAuthCookie() {
    const [token, setTokenState] = useState<string | null>(null);

    const readTokenFromCookies = useCallback(() => {
        const savedToken = parseCookie(AUTH_TOKEN_COOKIE);
        if (process.env.NODE_ENV === "development") {
            console.debug(
                "[AuthCookie] read token from cookie:",
                savedToken ? `${savedToken.slice(0, 8)}...` : null,
            );
        }
        return savedToken;
    }, []);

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

        if (process.env.NODE_ENV === "development") {
            console.debug(
                "[AuthCookie] set token to cookie:",
                `${newToken.slice(0, 8)}...`,
            );
        }

        document.cookie = `${AUTH_TOKEN_COOKIE}=${encodeURIComponent(newToken)}; path=/; max-age=${maxAgeInSeconds}; samesite=lax`;
        setTokenState(newToken);
        notifyTokenChanged(newToken);
    }, [notifyTokenChanged]);

    const removeToken = useCallback(() => {
        if (typeof document === "undefined") {
            return;
        }

        if (process.env.NODE_ENV === "development") {
            console.debug("[AuthCookie] remove token from cookie");
        }

        document.cookie = `${AUTH_TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax`;
        setTokenState(null);
        notifyTokenChanged(null);
    }, [notifyTokenChanged]);

    const login = useCallback(
        async (payload: LoginPayload): Promise<AuthResponse> => {
            let response: Response;

            try {
                response = await fetch(`${getApiBaseUrl()}/auth/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });
            } catch {
                throw new Error(BACKEND_CONNECTION_ERROR_MESSAGE);
            }

            if (!response.ok) {
                const message = await getResponseErrorMessage(response, "Não foi possível fazer login.");
                throw new Error(message);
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
            let response: Response;

            try {
                response = await fetch(`${getApiBaseUrl()}/auth/register`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });
            } catch {
                throw new Error(BACKEND_CONNECTION_ERROR_MESSAGE);
            }

            if (!response.ok) {
                const message = await getResponseErrorMessage(response, "Não foi possível concluir cadastro.");
                throw new Error(message);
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