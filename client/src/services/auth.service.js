import { request } from './api.js';

export async function register(details) {
  const { user } = await request('/auth/register', { method: 'POST', body: details });
  return user;
}

export async function login(credentials) {
  const { user } = await request('/auth/login', { method: 'POST', body: credentials });
  return user;
}

export function logout() {
  return request('/auth/logout', { method: 'POST' });
}

/** Returns null when nobody is logged in. */
export async function fetchCurrentUser() {
  try {
    const { user } = await request('/auth/me');
    return user;
  } catch (error) {
    if (error.status === 401) {
      return null;
    }
    throw error;
  }
}
