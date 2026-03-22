import axios from 'axios';

import { getAccessToken, removeAccessToken } from '../utils/auth';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://127.0.0.1:8000';

interface ValidationErrorItem {
  loc: Array<string | number>;
  msg: string;
}

interface ApiErrorPayload {
  detail?: string | ValidationErrorItem[];
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeAccessToken();
    }

    return Promise.reject(error);
  },
);

export const getApiErrorMessage = (error: unknown, fallbackMessage: string): string => {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const detail = error.response?.data?.detail;

    if (Array.isArray(detail)) {
      const messages = detail.map((item) => item.msg).filter(Boolean);

      if (messages.length > 0) {
        return messages.join('. ');
      }
    }

    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }

    if (error.message) {
      return error.message;
    }
  }

  return fallbackMessage;
};
