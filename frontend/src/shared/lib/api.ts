import { mini } from './telegram';

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

// Telegram may open the app in an iframe without access to cookies.
let sessionToken: string | undefined;

export function setSessionToken(value?: string) {
  sessionToken = value;
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: object;
};

export async function api<T>(
  path: string,
  { method = 'GET', body }: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Wishwish': '1',
      ...(mini ? { 'X-Wishwish-Client': 'native' } : {}),
      ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new ApiError(response.status);
  return response.json();
}
