export interface Brain {
  id: string;
  name: string;
  description: string;
  apiKey: string;
  createdAt: string;
  updatedAt: string;
}

export interface Memory {
  id: string;
  brainId: string;
  content: string;
  metadata: Record<string, unknown>;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateBrainRequest {
  name: string;
  description?: string;
}

export interface UpdateBrainRequest {
  name?: string;
  description?: string;
}

export interface CreateMemoryRequest {
  content: string;
  metadata?: Record<string, unknown>;
  tags?: string[];
}

export interface UpdateMemoryRequest {
  content?: string;
  metadata?: Record<string, unknown>;
  tags?: string[];
}

export interface SearchMemoriesRequest {
  query?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
