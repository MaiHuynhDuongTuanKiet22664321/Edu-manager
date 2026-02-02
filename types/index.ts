// School types
export interface School {
  _id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Class types
export interface ClassData {
  _id: string;
  schoolId: string | School;
  name: string;
  code: string;
  description?: string;
  feePerMonth: number;
  schedule?: string;
  teacher?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Student types
export interface Student {
  _id: string;
  classId: string | ClassData;
  studentCode: string;
  name: string;
  phone?: string;
  parentName?: string;
  parentPhone?: string;
  email?: string;
  address?: string;
  enrollDate: string;
  note?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Tuition Fee types
export type TuitionFeeStatus = 'pending' | 'paid' | 'overdue' | 'cancelled';

export interface TuitionFee {
  _id: string;
  studentId: string | Student;
  classId: string | ClassData;
  month: number;
  year: number;
  amount: number;
  status: TuitionFeeStatus;
  dueDate?: string;
  transferCode: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// Payment types
export interface Payment {
  _id: string;
  tuitionFeeId: string | TuitionFee;
  amount: number;
  paidAt: string;
  transferContent?: string;
  bankRef?: string;
  note?: string;
  createdAt: string;
}

// Auth types
export interface Admin {
  id: string;
  username: string;
  name: string;
}

export interface LoginResponse {
  accessToken: string;
  user: Admin;
}

// API Response types
export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationInfo;
}

// Form DTOs
export interface CreateSchoolDto {
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
}

export interface CreateClassDto {
  schoolId: string;
  name: string;
  code: string;
  description?: string;
  feePerMonth: number;
  schedule?: string;
  teacher?: string;
}

export interface CreateStudentDto {
  classId: string;
  studentCode: string;
  name: string;
  phone?: string;
  parentName?: string;
  parentPhone?: string;
  email?: string;
  address?: string;
  enrollDate?: string;
  note?: string;
}

export interface GenerateMonthlyFeesDto {
  classId: string;
  month: number;
  year: number;
  dueDate?: string;
}
