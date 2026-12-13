import { parseApiErrorResponse } from '@/lib/api-error';

const envBaseUrl =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.VITE_API_BASE_URL as string | undefined)
    : undefined;

const API_BASE_URL = envBaseUrl ?? '';

export async function customFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const init: RequestInit = options ?? {};
  const targetUrl = `${API_BASE_URL}${url}`;
  const headers = new Headers(init.headers);

  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(targetUrl, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    throw await parseApiErrorResponse(response);
  }

  if (response.status === 204 || response.status === 205) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
