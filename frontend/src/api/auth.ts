import { apiClient } from './client';

import type { AuthToken, LoginPayload, RegisterPayload, User } from '../types/auth';

export const registerUser = async (payload: RegisterPayload) => {
  const response = await apiClient.post<User>('/auth/register', payload);
  return response.data;
};

export const loginUser = async (payload: LoginPayload) => {
  const response = await apiClient.post<AuthToken>('/auth/login', payload);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await apiClient.get<User>('/auth/me');
  return response.data;
};
