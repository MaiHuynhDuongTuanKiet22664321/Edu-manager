import apiClient from '@/lib/api/client';
import { message } from 'antd';

export interface BalanceTransaction {
  id: string;
  amount: number;
  description: string;
  transactionDate: string;
  type: 'IN' | 'OUT';
  balanceAfter: number;
  referenceNumber?: string;
}

export interface BalanceHistory {
  accountNumber: string;
  currentBalance: number;
  transactions: BalanceTransaction[];
  totalIn: number;
  totalOut: number;
  netChange: number;
  startDate: string;
  endDate: string;
}

export const balanceService = {
  async getBalanceHistory(startDate?: Date, endDate?: Date): Promise<BalanceHistory> {
    try {
      const params = new URLSearchParams();
      if (startDate) params.append('startDate', startDate.toISOString());
      if (endDate) params.append('endDate', endDate.toISOString());
      
      const response = await apiClient.get(`/payments/balance-history?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching balance history:', error);
      message.error('Không thể tải lịch sử biến động số dư');
      throw error;
    }
  },

  async getCurrentBalance(): Promise<number> {
    try {
      const response = await apiClient.get('/payments/current-balance');
      return response.data.balance;
    } catch (error) {
      console.error('Error fetching current balance:', error);
      message.error('Không thể tải số dư hiện tại');
      throw error;
    }
  },
};
