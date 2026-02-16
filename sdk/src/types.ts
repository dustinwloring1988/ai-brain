export interface ClientOptions {
  apiKey?: string;
  baseUrl?: string;
  timeout?: number;
}

export interface RequestOptions {
  params?: Record<string, unknown>;
  headers?: Record<string, string>;
}

export interface Response<T> {
  data: T;
  status: number;
  ok: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public response?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
