"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { UserRole, isUserRole, type AuthResponse, type LoginPayload, type RegisterPayload } from "@/dtos";
import { getApiBaseUrl, isTokenExpired } from "@/utils/api";
export { UserRole, isUserRole };

const AUTH_TOKEN_COOKIE = "fisiolink_auth_token";
const AUTH_ROLE_COOKIE = "fisiolink_auth_role";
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

function subscribeToAuthStore(onStoreChange: () => void) {
    if (typeof window === "undefined") {
        return () => undefined;
    }

    const handleStoreChange = () => {
        onStoreChange();
    };

    window.addEventListener(AUTH_TOKEN_CHANGED_EVENT, handleStoreChange);

    return () => {
        window.removeEventListener(AUTH_TOKEN_CHANGED_EVENT, handleStoreChange);
    };
}

function getTokenSnapshot() {
    return parseCookie(AUTH_TOKEN_COOKIE);
}

function getRoleSnapshot() {
    const savedRole = parseCookie(AUTH_ROLE_COOKIE);
    return isUserRole(savedRole) ? savedRole : null;
}

function getHydrationSnapshot() {
    return true;
}

function getServerHydrationSnapshot() {
    return false;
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
    const readTokenFromCookies = useCallback(() => {
        const savedToken = getTokenSnapshot();
        if (process.env.NODE_ENV === "development") {
            console.debug(
                "[AuthCookie] reading cookie:",
                savedToken ? `${savedToken.slice(0, 8)}...` : "null",
            );
        }
        return savedToken;
    }, []);

    const readRoleFromCookies = useCallback(() => {
        return getRoleSnapshot();
    }, []);
    const token = useSyncExternalStore(subscribeToAuthStore, getTokenSnapshot, () => null);
    const role = useSyncExternalStore(subscribeToAuthStore, getRoleSnapshot, () => null);
    const isHydrated = useSyncExternalStore(
        subscribeToAuthStore,
        getHydrationSnapshot,
        getServerHydrationSnapshot,
    );
    const isInitializing = !isHydrated;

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



    const setToken = useCallback((newToken: string, newRole?: UserRole | null, maxAgeInSeconds = AUTH_COOKIE_MAX_AGE_SECONDS) => {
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

        if (newRole) {
            document.cookie = `${AUTH_ROLE_COOKIE}=${encodeURIComponent(newRole)}; path=/; max-age=${maxAgeInSeconds}; samesite=lax`;
        }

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
        document.cookie = `${AUTH_ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`;
        notifyTokenChanged(null);
    }, [notifyTokenChanged]);

    const validateTokenInCookies = useCallback(() => {
        const savedToken = readTokenFromCookies();

        if (savedToken && isTokenExpired(savedToken)) {
            if (process.env.NODE_ENV === "development") {
                console.warn("[AuthCookie] token found in cookies is EXPIRED, clearing session...");
            }
            removeToken();
            return false;
        }

        if (!savedToken && token) {
            if (process.env.NODE_ENV === "development") {
                console.warn("[AuthCookie] token cookie MISSING but state exists, clearing state...");
            }
            notifyTokenChanged(null);
            return false;
        }

        const savedRole = readRoleFromCookies();

        if (savedToken !== token || savedRole !== role) {
            notifyTokenChanged(savedToken);
        }

        return Boolean(savedToken);
    }, [notifyTokenChanged, readRoleFromCookies, readTokenFromCookies, removeToken, role, token]);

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

            setToken(data.token, data.role);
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

            setToken(data.token, data.role);
            return data;
        },
        [setToken],
    );

    const hasToken = useMemo(() => Boolean(token), [token]);

    return {
        token,
        role,
        hasToken,
        isInitializing,
        validateTokenInCookies,
        login,
        register,
        setToken,
        removeToken,
    };
}