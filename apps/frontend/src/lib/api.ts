import axios, { AxiosError, AxiosRequestConfig } from 'axios';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  'http://localhost:3333';

export interface ApiErrorPayload {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

const withAuth = (token?: string): AxiosRequestConfig => {
  if (!token) {
    return {};
  }

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const apiGet = async <T>(path: string, token?: string): Promise<T> => {
  const response = await client.get<T>(path, withAuth(token));
  return response.data;
};

export const apiPost = async <TResponse, TBody>(
  path: string,
  body: TBody,
  token?: string,
): Promise<TResponse> => {
  const response = await client.post<TResponse>(path, body, withAuth(token));
  return response.data;
};

export const apiPatch = async <TResponse, TBody>(
  path: string,
  body: TBody,
  token?: string,
): Promise<TResponse> => {
  const response = await client.patch<TResponse>(path, body, withAuth(token));
  return response.data;
};

export const getApiErrorMessage = (error: unknown): string => {
  const axiosError = error as AxiosError<ApiErrorPayload>;
  const payloadMessage = axiosError.response?.data?.message;

  if (Array.isArray(payloadMessage) && payloadMessage.length > 0) {
    return payloadMessage.join(', ');
  }

  if (typeof payloadMessage === 'string' && payloadMessage.length > 0) {
    return payloadMessage;
  }

  if (axiosError.message) {
    return axiosError.message;
  }

  return 'Ocorreu um erro inesperado ao comunicar com a API.';
};
