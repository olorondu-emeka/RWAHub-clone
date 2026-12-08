import axios from 'axios';
import { API_BASE_URL } from '@/utils/apiBase';

export interface AuthApiUser {
  id: string;
  email?: string;
  name?: string;
  roles: string[];
  stats?: {
    assetsBought?: number;
    assetsSold?: number;
  };
}

interface LoginResponse {
  user: AuthApiUser;
  token: string;
}

function isAuthApiUser(value: unknown): value is AuthApiUser {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const user = value as Partial<AuthApiUser>;
  return typeof user.id === 'string' && Boolean(user.id) && Array.isArray(user.roles);
}

export async function signIn(email: string, password: string, signal: AbortSignal) {
  const { data } = await axios.post<Partial<LoginResponse>>(
    `${API_BASE_URL}/auth/login`,
    { email, password },
    { signal, timeout: 10000 }
  );

  if (!isAuthApiUser(data?.user) || typeof data?.token !== 'string' || !data.token.trim()) {
    throw new Error('The server did not return a valid sign-in session.');
  }

  return { user: data.user, token: data.token };
}

export function getSignInError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) {
      return 'Invalid email or password.';
    }

    if (error.response?.status === 400) {
      return 'Enter a valid email address and password.';
    }

    if (error.response?.status === 429) {
      return 'Too many sign-in attempts. Try again in a few minutes.';
    }

    return 'Could not sign in. Please try again.';
  }

  return error instanceof Error ? error.message : 'Could not sign in. Please try again.';
}
