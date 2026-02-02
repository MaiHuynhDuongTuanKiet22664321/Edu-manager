'use client';

import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Card,
  Input,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
  Typography,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { schoolsService } from '@/services/schools.service';
import { School, CreateSchoolDto } from '@/types';

const { Title } = Typography;

export default function SchoolsPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingSchool, setEditingSchool] = useState<School | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchSchools = async (page = 1, limit = 10, searchText = '') => {
    setLoading(true);
    try {
      const result = await schoolsService.getAll({ page, limit, search: searchText });
      setSchools(result.data);
      setPagination({
        current: result.pagination.page,
        pageSize: result.pagination.limit,
        total: result.pagination.total,
      });
    } catch (error) {
      message.error('Không thể tải danh sách trường học');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const handleTableChange = (pag: TablePaginationConfig) => {
    fetchSchools(pag.current, pag.pageSize, search);
  };

  const handleSearch = () => {
    fetchSchools(1, pagination.pageSize, search);
  };

  const handleCreate = () => {
    setEditingSchool(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (school: School) => {
    setEditingSchool(school);
    form.setFieldsValue(school);
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await schoolsService.delete(id);
      message.success('Đã xóa trường học');
      fetchSchools(pagination.current, pagination.pageSize, search);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Không thể xóa trường học');
    }
  };

  const handleSubmit = async (values: CreateSchoolDto) => {
    setSubmitting(true);
    try {
      if (editingSchool) {
        await schoolsService.update(editingSchool._id, values);
        message.success('Đã cập nhật trường học');
      } else {
        await schoolsService.create(values);
        message.success('Đã tạo trường học mới');
      }
      setModalVisible(false);
      fetchSchools(pagination.current, pagination.pageSize, search);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnsType<School> = [
    {
      title: 'Mã trường',
      dataIndex: 'code',
      key: 'code',
      width: 120,
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: 'Tên trường',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
      ellipsis: true,
    },
    {
      title: 'Điện thoại',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Hoạt động' : 'Ngừng'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Xác nhận xóa trường này?"
            onConfirm={() => handleDelete(record._id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý trường học</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Thêm trường
        </Button>
      </div>

      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space>
          <Input
            placeholder="Tìm theo tên hoặc mã trường..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 300 }}
          />
          <Button type="primary" onClick={handleSearch}>
            Tìm kiếm
          </Button>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={schools}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} trường`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <Modal
        title={editingSchool ? 'Cập nhật trường học' : 'Thêm trường học mới'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{ marginTop: 16 }}
        >
          <Form.Item
            name="code"
            label="Mã trường"
            rules={[
              { required: true, message: 'Vui lòng nhập mã trường' },
              { pattern: /^[A-Z0-9]+$/, message: 'Chỉ chấp nhận chữ in hoa và số' },
            ]}
          >
            <Input placeholder="VD: TH01" disabled={!!editingSchool} />
          </Form.Item>

          <Form.Item
            name="name"
            label="Tên trường"
            rules={[{ required: true, message: 'Vui lòng nhập tên trường' }]}
          >
            <Input placeholder="VD: Trường THPT ABC" />
          </Form.Item>

          <Form.Item name="address" label="Địa chỉ">
            <Input.TextArea rows={2} placeholder="Địa chỉ trường" />
          </Form.Item>

          <Form.Item name="phone" label="Số điện thoại">
            <Input placeholder="0123-456-789" />
          </Form.Item>

          <Form.Item name="email" label="Email">
            <Input type="email" placeholder="email@truong.edu.vn" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {editingSchool ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
