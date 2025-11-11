import { apiFetch } from './client';

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
  token_type: string;
};

export type User = {
  id: number;
  email: string;
  full_name?: string | null;
  is_active: boolean;
  created_at: string;
};

export type AuthResponse = {
  user: User;
  tokens: AuthTokens;
};

export type SignupPayload = {
  email: string;
  password: string;
  full_name?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export async function signup(payload: SignupPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getCurrentUser(accessToken: string): Promise<User> {
  return apiFetch<User>('/auth/me', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
