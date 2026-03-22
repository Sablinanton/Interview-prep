import { useSyncExternalStore } from 'react';

export const ACCESS_TOKEN_KEY = 'interview-prep-access-token';
export const AUTH_CHANGE_EVENT = 'interview-prep-auth-change';

const isBrowser = typeof window !== 'undefined';

const emitAuthChange = () => {
  if (!isBrowser) {
    return;
  }

  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
};

export const getAccessToken = (): string | null => {
  if (!isBrowser) {
    return null;
  }

  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const setAccessToken = (token: string) => {
  if (!isBrowser) {
    return;
  }

  window.localStorage.setItem(ACCESS_TOKEN_KEY, token);
  emitAuthChange();
};

export const removeAccessToken = () => {
  if (!isBrowser) {
    return;
  }

  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  emitAuthChange();
};

const subscribeToAuth = (callback: () => void) => {
  if (!isBrowser) {
    return () => undefined;
  }

  const handleChange = () => callback();

  window.addEventListener(AUTH_CHANGE_EVENT, handleChange);
  window.addEventListener('storage', handleChange);

  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, handleChange);
    window.removeEventListener('storage', handleChange);
  };
};

export const useAccessToken = () =>
  useSyncExternalStore(subscribeToAuth, getAccessToken, () => null);
