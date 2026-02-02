import apiClient from '@/lib/api/client';
import { School, CreateSchoolDto, PaginatedResponse } from '@/types';

export interface SchoolQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export const schoolsService = {
  async getAll(query: SchoolQuery = {}): Promise<PaginatedResponse<School>> {
    const params = new URLSearchParams();
    if (query.search) params.append('search', query.search);
    if (query.isActive !== undefined) params.append('isActive', String(query.isActive));
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));

    const response = await apiClient.get(`/schools?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<School> {
    const response = await apiClient.get(`/schools/${id}`);
    return response.data;
  },

  async getActive(): Promise<School[]> {
    const response = await apiClient.get('/schools/active');
    return response.data;
  },

  async create(data: CreateSchoolDto): Promise<School> {
    const response = await apiClient.post('/schools', data);
    return response.data;
  },

  async update(id: string, data: Partial<CreateSchoolDto & { isActive?: boolean }>): Promise<School> {
    const response = await apiClient.put(`/schools/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/schools/${id}`);
  },
};
