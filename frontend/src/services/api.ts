import { Brain, Memory, CreateBrainRequest, CreateMemoryRequest, ApiResponse, PaginatedResponse } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

async function fetchApi<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const brainApi = {
  getAll: () => fetchApi<ApiResponse<Brain[]>>('/api/brains'),
  getById: (id: string) => fetchApi<ApiResponse<Brain>>(`/api/brains/${id}`),
  create: (data: CreateBrainRequest) =>
    fetchApi<ApiResponse<Brain>>('/api/brains', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchApi<ApiResponse<null>>(`/api/brains/${id}`, {
      method: 'DELETE',
    }),
  regenerateKey: (id: string) =>
    fetchApi<ApiResponse<Brain>>(`/api/brains/${id}/regenerate-key`, {
      method: 'POST',
    }),
};

export const memoryApi = {
  create: (apiKey: string, data: CreateMemoryRequest) =>
    fetchApi<ApiResponse<Memory>>('/api/memories', {
      method: 'POST',
      headers: { 'X-API-Key': apiKey },
      body: JSON.stringify(data),
    }),
  getAll: (apiKey: string, limit = 100, offset = 0) =>
    fetchApi<ApiResponse<PaginatedResponse<Memory>>>(`/api/memories?limit=${limit}&offset=${offset}`, {
      headers: { 'X-API-Key': apiKey },
    }),
  search: (apiKey: string, query: string, tags?: string[]) => {
    let url = `/api/memories/search?query=${encodeURIComponent(query)}`;
    if (tags && tags.length > 0) {
      url += `&tags=${tags.join(',')}`;
    }
    return fetchApi<ApiResponse<PaginatedResponse<Memory>>>(url, {
      headers: { 'X-API-Key': apiKey },
    });
  },
  delete: (apiKey: string, id: string) =>
    fetchApi<ApiResponse<null>>(`/api/memories/${id}`, {
      method: 'DELETE',
      headers: { 'X-API-Key': apiKey },
    }),
};
