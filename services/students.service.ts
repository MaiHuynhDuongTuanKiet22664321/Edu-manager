import apiClient from '@/lib/api/client';
import { Student, CreateStudentDto, PaginatedResponse } from '@/types';

export interface StudentQuery {
  classId?: string;
  schoolId?: string;
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}

export const studentsService = {
  async getAll(query: StudentQuery = {}): Promise<PaginatedResponse<Student>> {
    const params = new URLSearchParams();
    if (query.classId) params.append('classId', query.classId);
    if (query.schoolId) params.append('schoolId', query.schoolId);
    if (query.search) params.append('search', query.search);
    if (query.isActive !== undefined) params.append('isActive', String(query.isActive));
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));

    const response = await apiClient.get(`/students?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<Student> {
    const response = await apiClient.get(`/students/${id}`);
    return response.data;
  },

  async getByClass(classId: string): Promise<Student[]> {
    const response = await apiClient.get(`/students/class/${classId}`);
    return response.data;
  },

  async create(data: CreateStudentDto): Promise<Student> {
    const response = await apiClient.post('/students', data);
    return response.data;
  },

  async update(id: string, data: Partial<Omit<CreateStudentDto, 'studentCode'> & { isActive?: boolean }>): Promise<Student> {
    const response = await apiClient.put(`/students/${id}`, data);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/students/${id}`);
  },

  async generateStudentCode(classId: string): Promise<string> {
    const response = await apiClient.post(`/students/generate-code/${classId}`);
    return response.data.studentCode;
  },

  async createWithAutoCode(data: Omit<CreateStudentDto, 'studentCode'>): Promise<Student> {
    const response = await apiClient.post('/students/auto-create', data);
    return response.data;
  },
};
