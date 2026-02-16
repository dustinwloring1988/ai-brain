import { ClientOptions, RequestOptions, Response, ApiError } from './types';

export class AIBrainClient {
  private apiKey: string;
  private baseUrl: string;
  private timeout: number;

  constructor(options: ClientOptions = {}) {
    this.apiKey = options.apiKey || '';
    this.baseUrl = options.baseUrl || 'https://api.example.com';
    this.timeout = options.timeout || 30000;
  }

  setApiKey(apiKey: string): void {
    this.apiKey = apiKey;
  }

  async request<T>(
    method: string,
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<Response<T>> {
    const url = new URL(endpoint, this.baseUrl);
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url.toString(), {
        method,
        headers,
        signal: controller.signal,
        body: method !== 'GET' && options.params 
          ? JSON.stringify(options.params) 
          : undefined,
      });

      clearTimeout(timeoutId);

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new ApiError(
          `Request failed with status ${response.status}`,
          response.status,
          data
        );
      }

      return {
        data: data as T,
        status: response.status,
        ok: response.ok,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        error instanceof Error ? error.message : 'Unknown error',
        0
      );
    }
  }

  async get<T>(endpoint: string, options?: RequestOptions): Promise<Response<T>> {
    return this.request<T>('GET', endpoint, options);
  }

  async post<T>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<Response<T>> {
    return this.request<T>('POST', endpoint, options);
  }

  async put<T>(endpoint: string, options?: RequestOptions): Promise<Response<T>> {
    return this.request<T>('PUT', endpoint, options);
  }

  async delete<T>(
    endpoint: string,
    options?: RequestOptions
  ): Promise<Response<T>> {
    return this.request<T>('DELETE', endpoint, options);
  }
}

export function createClient(options?: ClientOptions): AIBrainClient {
  return new AIBrainClient(options);
}
