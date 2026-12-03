import { createServiceClient, normalizeServiceError } from './apiClient';

export const AUTH_API_BASE_URL =
  import.meta.env.VITE_AUTH_API_BASE_URL || 'http://localhost:8080';

const authClient = createServiceClient(AUTH_API_BASE_URL, 'Auth Service');

export function normalizeAuthError(error) {
  return normalizeServiceError(error, 'Auth Service', AUTH_API_BASE_URL);
}

export async function registerStudent({ fullName, email, password }) {
  // Public registration never sends a role; Auth Service enforces STUDENT.
  const response = await authClient.post(
    '/api/auth/register',
    { fullName, email, password },
    { skipAuthHeader: true, skipAuthRedirect: true }
  );
  return response.data;
}

export async function loginUser({ email, password }) {
  const response = await authClient.post(
    '/api/auth/login',
    { email, password },
    { skipAuthHeader: true, skipAuthRedirect: true }
  );
  return response.data;
}

export async function getCurrentUser(signal, options = {}) {
  const response = await authClient.get('/api/auth/me', {
    signal,
    skipAuthRedirect: Boolean(options.skipAuthRedirect),
  });
  return response.data;
}
