'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Layout, Menu, Button, Typography, Avatar, Dropdown, Spin, theme } from 'antd';
import {
  DashboardOutlined,
  BankOutlined,
  TeamOutlined,
  BookOutlined,
  DollarOutlined,
  CreditCardOutlined,
  LogoutOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useAuth } from '@/lib/auth/context';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/schools', icon: <BankOutlined />, label: 'Trường học' },
  { key: '/classes', icon: <BookOutlined />, label: 'Lớp học' },
  { key: '/students', icon: <TeamOutlined />, label: 'Học sinh' },
  { key: '/tuition-fees', icon: <DollarOutlined />, label: 'Học phí' },
  { key: '/payments', icon: <CreditCardOutlined />, label: 'Thanh toán' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading, isAuthenticated, logout } = useAuth();
  const { token } = theme.useToken();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: user?.name || 'Admin',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Đăng xuất',
      danger: true,
      onClick: logout,
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={240}
        style={{
          background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
          boxShadow: '2px 0 8px rgba(0, 0, 0, 0.15)',
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}>
          <Text strong style={{ color: '#fff', fontSize: 18 }}>
            🎓 Quản Lý Dạy Thêm
          </Text>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[pathname]}
          style={{
            background: 'transparent',
            borderRight: 'none',
            marginTop: 16,
          }}
          items={menuItems}
          onClick={({ key }) => router.push(key)}
          theme="dark"
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
          }}
        >
          <Text strong style={{ fontSize: 16 }}>
            {menuItems.find((item) => item.key === pathname)?.label || 'Dashboard'}
          </Text>

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Button type="text" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                }}
                icon={<UserOutlined />}
              />
              <Text>{user?.name}</Text>
            </Button>
          </Dropdown>
        </Header>

        <Content
          style={{
            margin: 24,
            padding: 24,
            background: token.colorBgContainer,
            borderRadius: 8,
            minHeight: 280,
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}
