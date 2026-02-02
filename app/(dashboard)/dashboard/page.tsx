'use client';

import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Statistic, Typography, Spin } from 'antd';
import {
  BankOutlined,
  BookOutlined,
  TeamOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import apiClient from '@/lib/api/client';

const { Title } = Typography;

interface DashboardStats {
  schoolsCount: number;
  classesCount: number;
  studentsCount: number;
  pendingFeesCount: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    schoolsCount: 0,
    classesCount: 0,
    studentsCount: 0,
    pendingFeesCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [schoolsRes, classesRes, studentsRes, feesRes] = await Promise.all([
          apiClient.get('/schools?limit=1'),
          apiClient.get('/classes?limit=1'),
          apiClient.get('/students?limit=1'),
          apiClient.get('/tuition-fees?status=pending&limit=1'),
        ]);

        setStats({
          schoolsCount: schoolsRes.data.pagination?.total || 0,
          classesCount: classesRes.data.pagination?.total || 0,
          studentsCount: studentsRes.data.pagination?.total || 0,
          pendingFeesCount: feesRes.data.pagination?.total || 0,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Trường học',
      value: stats.schoolsCount,
      icon: <BankOutlined />,
      color: '#1890ff',
    },
    {
      title: 'Lớp học',
      value: stats.classesCount,
      icon: <BookOutlined />,
      color: '#52c41a',
    },
    {
      title: 'Học sinh',
      value: stats.studentsCount,
      icon: <TeamOutlined />,
      color: '#722ed1',
    },
    {
      title: 'Học phí chờ thu',
      value: stats.pendingFeesCount,
      icon: <DollarOutlined />,
      color: '#fa8c16',
    },
  ];

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>
        Tổng quan hệ thống
      </Title>

      <Row gutter={[24, 24]}>
        {statCards.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card
              style={{
                borderRadius: 12,
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
              }}
              bordered={false}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    background: `${stat.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 24,
                    color: stat.color,
                  }}
                >
                  {stat.icon}
                </div>
                <Statistic
                  title={stat.title}
                  value={stat.value}
                  valueStyle={{ color: stat.color, fontWeight: 600 }}
                />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
        <Col xs={24}>
          <Card
            title="Hướng dẫn nhanh"
            bordered={false}
            style={{ borderRadius: 12 }}
          >
            <div style={{ lineHeight: 2 }}>
              <p>1. <strong>Tạo trường học</strong> - Vào menu "Trường học" để thêm trường mới</p>
              <p>2. <strong>Tạo lớp học</strong> - Vào menu "Lớp học" để thêm lớp cho từng trường</p>
              <p>3. <strong>Thêm học sinh</strong> - Vào menu "Học sinh" để thêm học sinh vào lớp</p>
              <p>4. <strong>Tạo học phí</strong> - Vào menu "Học phí" để tạo phiếu thu hàng tháng</p>
              <p>5. <strong>Xuất PDF</strong> - Tải file PDF chứa mã QR VietQR để gửi phụ huynh</p>
              <p>6. <strong>Đối soát</strong> - Theo dõi thanh toán trong menu "Thanh toán"</p>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
