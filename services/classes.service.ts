import apiClient from '@/lib/api/client';
import { ClassData, CreateClassDto, PaginatedResponse } from '@/types';

export interface ClassQuery {
  schoolId?: string;
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export const classesService = {
  async getAll(query: ClassQuery = {}): Promise<PaginatedResponse<ClassData>> {
    const params = new URLSearchParams();
    if (query.schoolId) params.append('schoolId', query.schoolId);
    if (query.search) params.append('search', query.search);
    if (query.isActive !== undefined) params.append('isActive', String(query.isActive));
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));

    const response = await apiClient.get(`/classes?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<ClassData> {
    const response = await apiClient.get(`/classes/${id}`);
    return response.data;
  },

  async getBySchool(schoolId: string): Promise<ClassData[]> {
    const response = await apiClient.get(`/classes/by-school/${schoolId}`);
    return response.data;
  },

  async create(data: CreateClassDto): Promise<ClassData> {
    const response = await apiClient.post('/classes', data);
    return response.data;
  },

  async update(id: string, data: Partial<Omit<CreateClassDto, 'schoolId'> & { isActive?: boolean }>): Promise<ClassData> {
    const response = await apiClient.put(`/classes/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/classes/${id}`);
  },
};
