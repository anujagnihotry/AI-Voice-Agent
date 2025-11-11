const DEFAULT_API_BASE_URL = 'http://localhost:8000/api';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? DEFAULT_API_BASE_URL;

export interface ApiError {
  message: string;
  status?: number;
  details?: unknown;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }
  const text = await response.text();
  return text as T;
}

export async function apiFetch<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  const response = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorBody = await parseResponse<unknown>(response);
    const error: ApiError = {
      message: (errorBody as { detail?: string })?.detail ?? response.statusText,
      status: response.status,
      details: errorBody,
    };
    throw error;
  }

  return parseResponse<T>(response);
}

export { API_BASE_URL };
