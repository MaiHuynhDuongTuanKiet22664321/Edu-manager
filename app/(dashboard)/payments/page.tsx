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
  Tabs,
  Timeline,
  Badge,
} from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import {
  ArrowUpOutlined,
  ArrowDownOutlined,
  WalletOutlined,
  HistoryOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import apiClient from '@/lib/api/client';
import { Payment, TuitionFee } from '@/types';
import { balanceService, BalanceHistory, BalanceTransaction } from '@/services/balance.service';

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
  const [activeTab, setActiveTab] = useState('payments');
  
  // Balance history states
  const [balanceHistory, setBalanceHistory] = useState<BalanceHistory | null>(null);
  const [currentBalance, setCurrentBalance] = useState<number>(0);
  const [balanceLoading, setBalanceLoading] = useState(false);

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

  const fetchBalanceHistory = async () => {
    setBalanceLoading(true);
    try {
      const history = await balanceService.getBalanceHistory(
        dateRange?.[0]?.toDate(),
        dateRange?.[1]?.toDate()
      );
      setBalanceHistory(history);
      setCurrentBalance(history.currentBalance);
    } catch (error) {
      console.error('Failed to fetch balance history:', error);
    } finally {
      setBalanceLoading(false);
    }
  };

  const fetchCurrentBalance = async () => {
    try {
      const balance = await balanceService.getCurrentBalance();
      setCurrentBalance(balance);
    } catch (error) {
      console.error('Failed to fetch current balance:', error);
    }
  };

  useEffect(() => {
    if (activeTab === 'payments') {
      fetchPayments();
      fetchStats();
    } else if (activeTab === 'balance') {
      fetchBalanceHistory();
      fetchCurrentBalance();
    }
  }, [dateRange, activeTab]);

  const handleTableChange = (pag: TablePaginationConfig) => {
    fetchPayments(pag.current, pag.pageSize);
  };

  const balanceColumns: ColumnsType<BalanceTransaction> = [
    {
      title: 'Ngày giao dịch',
      dataIndex: 'transactionDate',
      key: 'transactionDate',
      width: 150,
      render: (date) => dayjs(date).format('DD/MM/YYYY HH:mm'),
      sorter: (a, b) => new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime(),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type) => (
        <Badge
          status={type === 'IN' ? 'success' : 'error'}
          text={type === 'IN' ? 'Thu' : 'Chi'}
        />
      ),
      filters: [
        { text: 'Thu', value: 'IN' },
        { text: 'Chi', value: 'OUT' },
      ],
      onFilter: (value, record) => record.type === value,
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      width: 150,
      render: (amount, record) => (
        <span style={{ 
          color: record.type === 'IN' ? '#52c41a' : '#ff4d4f', 
          fontWeight: 600 
        }}>
          {record.type === 'IN' ? '+' : '-'}
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)}
        </span>
      ),
      sorter: (a, b) => a.amount - b.amount,
    },
    {
      title: 'Số dư sau GD',
      dataIndex: 'balanceAfter',
      key: 'balanceAfter',
      width: 150,
      render: (balance) => (
        <span style={{ fontWeight: 600 }}>
          {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(balance)}
        </span>
      ),
      sorter: (a, b) => a.balanceAfter - b.balanceAfter,
    },
    {
      title: 'Nội dung',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Mã GD',
      dataIndex: 'referenceNumber',
      key: 'referenceNumber',
      width: 120,
      render: (ref) => ref ? <Tag color="blue">{ref}</Tag> : '-',
    },
  ];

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

      <Tabs 
        activeKey={activeTab} 
        onChange={setActiveTab}
        items={[
          {
            key: 'payments',
            label: (
              <span>
                <HistoryOutlined />
                Thanh toán học phí
              </span>
            ),
            children: (
              <>
                <Row gutter={16} style={{ marginBottom: 16 }}>
                  <Col xs={12} sm={6}>
                    <Card bordered={false}>
                      <Statistic title="Tổng giao dịch" value={stats.total || 0} />
                    </Card>
                  </Col>
                  <Col xs={12} sm={6}>
                    <Card bordered={false}>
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
                    <Card bordered={false}>
                      <Statistic
                        title="Hôm nay"
                        value={stats.today || 0}
                        formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
                        suffix="đ"
                      />
                    </Card>
                  </Col>
                  <Col xs={12} sm={6}>
                    <Card bordered={false}>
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
              </>
            ),
          },
          {
            key: 'balance',
            label: (
              <span>
                <WalletOutlined />
                Biến động số dư
              </span>
            ),
            children: (
              <>
                <Row gutter={16} style={{ marginBottom: 16 }}>
                  <Col xs={24} sm={8}>
                    <Card bordered={false}>
                      <Statistic
                        title="Số dư hiện tại"
                        value={currentBalance}
                        formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
                        suffix="đ"
                        valueStyle={{ color: '#1890ff', fontSize: '24px' }}
                        prefix={<WalletOutlined />}
                      />
                    </Card>
                  </Col>
                  <Col xs={12} sm={8}>
                    <Card bordered={false}>
                      <Statistic
                        title="Tổng thu"
                        value={balanceHistory?.totalIn || 0}
                        formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
                        suffix="đ"
                        valueStyle={{ color: '#52c41a' }}
                        prefix={<ArrowUpOutlined />}
                      />
                    </Card>
                  </Col>
                  <Col xs={12} sm={8}>
                    <Card bordered={false}>
                      <Statistic
                        title="Tổng chi"
                        value={balanceHistory?.totalOut || 0}
                        formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
                        suffix="đ"
                        valueStyle={{ color: '#ff4d4f' }}
                        prefix={<ArrowDownOutlined />}
                      />
                    </Card>
                  </Col>
                </Row>

                {balanceHistory && (
                  <Row gutter={16} style={{ marginBottom: 16 }}>
                    <Col xs={24} sm={12}>
                      <Card bordered={false}>
                        <Statistic
                          title="Biến động ròng"
                          value={balanceHistory.netChange}
                          formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
                          suffix="đ"
                          valueStyle={{ 
                            color: balanceHistory.netChange >= 0 ? '#52c41a' : '#ff4d4f' 
                          }}
                          prefix={balanceHistory.netChange >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Card bordered={false}>
                        <Statistic
                          title="Số giao dịch"
                          value={balanceHistory.transactions.length}
                          suffix="giao dịch"
                        />
                      </Card>
                    </Col>
                  </Row>
                )}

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
                    columns={balanceColumns}
                    dataSource={balanceHistory?.transactions || []}
                    rowKey="id"
                    loading={balanceLoading}
                    pagination={{
                      showSizeChanger: true,
                      showTotal: (total) => `Tổng ${total} giao dịch`,
                    }}
                    scroll={{ x: 800 }}
                  />
                </Card>
              </>
            ),
          },
        ]}
      />
    </div>
  );
}
