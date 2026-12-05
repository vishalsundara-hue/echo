export interface ApiRequestConfig {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  status: number;
  details?: Record<string, unknown>;
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: Record<string, unknown>;

  constructor(payload: ApiErrorPayload) {
    super(payload.message);
    this.name = 'ApiClientError';
    this.code = payload.code;
    this.status = payload.status;
    this.details = payload.details;
  }
}

export const API_ENV = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
  mode: (import.meta.env.VITE_API_MODE ?? 'demo') as 'demo' | 'live',
  entraClientId: import.meta.env.VITE_ENTRA_CLIENT_ID ?? 'demo-entra-client-id',
};

/**
 * Central HTTP client for FastAPI modular monolith endpoints.
 * Automatically injects bearer token (Microsoft Entra ID MSAL in production)
 * and active organisation isolation header `X-Echo-Org-Id`.
 */
export class ApiClient {
  private getAccessToken: () => string | null;
  private getActiveOrgId: () => string;

  constructor(
    getAccessToken: () => string | null = () => null,
    getActiveOrgId: () => string = () => 'org-apex',
  ) {
    this.getAccessToken = getAccessToken;
    this.getActiveOrgId = getActiveOrgId;
  }

  async request<T>(path: string, config: ApiRequestConfig = {}): Promise<T> {
    const url = `${API_ENV.baseUrl}${path}`;
    const token = this.getAccessToken();
    const headers: Record<string, string> = {
      'X-Echo-Org-Id': this.getActiveOrgId(),
      ...(config.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...config.headers,
    };

    const response = await fetch(url, {
      method: config.method ?? 'GET',
      headers,
      body:
        config.body === undefined
          ? undefined
          : config.body instanceof FormData
            ? config.body
            : JSON.stringify(config.body),
      signal: config.signal,
    });

    if (!response.ok) {
      let errBody: Partial<ApiErrorPayload> = {};
      try {
        const json = (await response.json()) as { error?: Partial<ApiErrorPayload> };
        errBody = json.error ?? {};
      } catch {
        // Non-JSON error response
      }
      throw new ApiClientError({
        code: errBody.code ?? 'HTTP_ERROR',
        message: errBody.message ?? `Request failed with status ${response.status}`,
        status: response.status,
        details: errBody.details,
      });
    }

    return (await response.json()) as T;
  }
}

export const apiClient = new ApiClient();
