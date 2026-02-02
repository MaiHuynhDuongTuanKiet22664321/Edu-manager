'use client';

import React, { useState, useEffect } from 'react';
import {
  Table,
  Card,
  Select,
  Typography,
  Tag,
  Statistic,
  Row,
  Col,
  DatePicker,
  Space,
  message,
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import dayjs from 'dayjs';
import apiClient from '@/lib/api/client';
import { Payment, TuitionFee } from '@/types';

const { Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface PaymentWithDetails extends Payment {
  tuitionFeeId: TuitionFee & {
    studentId: { name: string; studentCode: string };
    classId: { name: string };
  };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [stats, setStats] = useState<any>({});

  const fetchPayments = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', String(page));
      params.append('limit', String(limit));
      
      if (dateRange) {
        params.append('startDate', dateRange[0].toISOString());
        params.append('endDate', dateRange[1].toISOString());
      }

      const response = await apiClient.get(`/payments?${params.toString()}`);
      setPayments(response.data.data);
      setPagination({
        current: response.data.pagination.page,
        pageSize: response.data.pagination.limit,
        total: response.data.pagination.total,
      });
    } catch (error) {
      message.error('Không thể tải danh sách thanh toán');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const params = new URLSearchParams();
      if (dateRange) {
        params.append('startDate', dateRange[0].toISOString());
        params.append('endDate', dateRange[1].toISOString());
      }
      
      const response = await apiClient.get(`/payments/statistics?${params.toString()}`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    fetchPayments();
    fetchStats();
  }, [dateRange]);

  const handleTableChange = (pag: TablePaginationConfig) => {
    fetchPayments(pag.current, pag.pageSize);
  };

  const columns: ColumnsType<PaymentWithDetails> = [
    {
      title: 'Ngày thanh toán',
      dataIndex: 'paidAt',
      key: 'paidAt',
      width: 150,
      render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Học sinh',
      key: 'student',
      render: (_, record) => {
        const student = (record.tuitionFeeId as any)?.studentId;
        return student ? (
          <div>
            <div>{student.name}</div>
            <Tag color="blue" style={{ fontSize: 11 }}>{student.studentCode}</Tag>
          </div>
        ) : '';
      },
    },
    {
      title: 'Lớp',
      key: 'class',
      render: (_, record) => (record.tuitionFeeId as any)?.classId?.name || '',
    },
    {
      title: 'Tháng/Năm',
      key: 'monthYear',
      width: 100,
      render: (_, record) => {
        const fee = record.tuitionFeeId as any;
        return fee ? `${fee.month}/${fee.year}` : '';
      },
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      width: 130,
      render: (amount) => (
        <span style={{ color: '#52c41a', fontWeight: 600 }}>
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}
        </span>
      ),
    },
    {
      title: 'Nội dung CK',
      dataIndex: 'transferContent',
      key: 'transferContent',
      ellipsis: true,
    },
    {
      title: 'Mã GD ngân hàng',
      dataIndex: 'bankRef',
      key: 'bankRef',
      width: 120,
      render: (ref) => ref ? <Tag>{ref}</Tag> : '-',
    },
    {
      title: 'Ghi chú',
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Lịch sử thanh toán</Title>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card bordered={false} size="small">
            <Statistic title="Tổng giao dịch" value={stats.total || 0} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false} size="small">
            <Statistic
              title="Tổng tiền thu"
              value={stats.totalAmount || 0}
              formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
              suffix="đ"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false} size="small">
            <Statistic
              title="Hôm nay"
              value={stats.today || 0}
              formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
              suffix="đ"
            />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false} size="small">
            <Statistic
              title="Tháng này"
              value={stats.thisMonth || 0}
              formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
              suffix="đ"
            />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space>
          <span>Lọc theo ngày:</span>
          <RangePicker
            value={dateRange}
            onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs] | null)}
            format="DD/MM/YYYY"
            allowClear
          />
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={payments}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} giao dịch`,
          }}
          onChange={handleTableChange}
        />
      </Card>
    </div>
  );
}
