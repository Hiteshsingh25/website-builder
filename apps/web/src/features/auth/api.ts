import { apiFetch } from '@/lib/api-client';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  emailVerifiedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: UserProfile;
}

export interface ForgotPasswordResponse {
  message: string;
  devResetToken?: string;
}

export const authApi = {
  me: () => apiFetch<AuthResponse>('/auth/me'),
  register: (input: { name: string; email: string; password: string }) =>
    apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  login: (input: { email: string; password: string }) =>
    apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  logout: () =>
    apiFetch<void>('/auth/logout', {
      method: 'POST',
    }),
  forgotPassword: (input: { email: string }) =>
    apiFetch<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
  resetPassword: (input: { token: string; newPassword: string }) =>
    apiFetch<{ message: string }>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
};
