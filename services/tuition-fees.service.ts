import apiClient from '@/lib/api/client';
import { message } from 'antd';
import { TuitionFee, GenerateMonthlyFeesDto, PaginatedResponse } from '@/types';

export interface TuitionFeeQuery {
  studentId?: string;
  classId?: string;
  month?: number;
  year?: number;
  status?: string;
  page?: number;
  limit?: number;
}

export const tuitionFeesService = {
  async getAll(query: TuitionFeeQuery = {}): Promise<PaginatedResponse<TuitionFee>> {
    const params = new URLSearchParams();
    if (query.studentId) params.append('studentId', query.studentId);
    if (query.classId) params.append('classId', query.classId);
    if (query.month) params.append('month', String(query.month));
    if (query.year) params.append('year', String(query.year));
    if (query.status) params.append('status', query.status);
    if (query.page) params.append('page', String(query.page));
    if (query.limit) params.append('limit', String(query.limit));

    const response = await apiClient.get(`/tuition-fees?${params.toString()}`);
    return response.data;
  },

  async getById(id: string): Promise<TuitionFee> {
    const response = await apiClient.get(`/tuition-fees/${id}`);
    return response.data;
  },

  async generateMonthlyFees(data: GenerateMonthlyFeesDto): Promise<{ created: number; skipped: number; fees: TuitionFee[] }> {
    const response = await apiClient.post('/tuition-fees/generate', data);
    return response.data;
  },

  async updateStatus(id: string, status: string): Promise<TuitionFee> {
    const response = await apiClient.patch(`/tuition-fees/${id}/status`, { status });
    return response.data;
  },

  async getStatistics(query: { classId?: string; month?: number; year?: number } = {}) {
    const params = new URLSearchParams();
    if (query.classId) params.append('classId', query.classId);
    if (query.month) params.append('month', String(query.month));
    if (query.year) params.append('year', String(query.year));

    const response = await apiClient.get(`/tuition-fees/statistics?${params.toString()}`);
    return response.data;
  },

  getQRCodeUrl(id: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    return `${baseUrl}/tuition-fees/${id}/qr`;
  },

  getPdfUrl(classId: string, month: number, year: number): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    return `${baseUrl}/pdf/class/${classId}/${month}/${year}`;
  },

  async downloadInvoicePdf(id: string): Promise<void> {
    try {
      message.loading({ content: 'Đang tải PDF...', key: 'invoice_pdf' });
      const response = await apiClient.get(`/pdf/invoice/${id}`, { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      message.success({ content: 'Tải PDF thành công', key: 'invoice_pdf' });
    } catch (error) {
      console.error('Download invoice error:', error);
      message.error({ content: 'Lỗi tải PDF', key: 'invoice_pdf' });
    }
  },

  getInvoicePdfUrl(id: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    return `${baseUrl}/pdf/invoice/${id}/public`;
  },
};
