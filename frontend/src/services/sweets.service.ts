import { api } from '../config/api';

export interface Sweet {
  id: string;
  name: string;
  category: string;
  price: number | string;
  quantity: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSweetRequest {
  name: string;
  category: string;
  price: number;
  quantity?: number;
}

export interface UpdateSweetRequest {
  name?: string;
  category?: string;
  price?: number;
  quantity?: number;
}

export interface SearchParams {
  name?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const sweetsService = {
  async getAll(): Promise<Sweet[]> {
    const response = await api.get<Sweet[]>('/api/sweets');
    return response.data;
  },

  async search(params: SearchParams): Promise<Sweet[]> {
    const response = await api.get<Sweet[]>('/api/sweets/search', { params });
    return response.data;
  },

  async create(data: CreateSweetRequest): Promise<Sweet> {
    const response = await api.post<Sweet>('/api/sweets', data);
    return response.data;
  },

  async update(id: string, data: UpdateSweetRequest): Promise<Sweet> {
    const response = await api.put<Sweet>(`/api/sweets/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/api/sweets/${id}`);
  },

  async purchase(id: string): Promise<Sweet> {
    const response = await api.post<Sweet>(`/api/sweets/${id}/purchase`);
    return response.data;
  },

  async restock(id: string, quantity: number): Promise<Sweet> {
    const response = await api.post<Sweet>(`/api/sweets/${id}/restock`, { quantity });
    return response.data;
  },
};
