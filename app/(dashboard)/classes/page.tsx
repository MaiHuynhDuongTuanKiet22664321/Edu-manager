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
  Select,
  InputNumber,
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
import { classesService } from '@/services/classes.service';
import { schoolsService } from '@/services/schools.service';
import { ClassData, School, CreateClassDto } from '@/types';

const { Title } = Typography;
const { Option } = Select;

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState<string | undefined>();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassData | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchClasses = async (page = 1, limit = 10, searchText = '', schoolId?: string) => {
    setLoading(true);
    try {
      const result = await classesService.getAll({ page, limit, search: searchText, schoolId });
      setClasses(result.data);
      setPagination({
        current: result.pagination.page,
        pageSize: result.pagination.limit,
        total: result.pagination.total,
      });
    } catch (error) {
      message.error('Không thể tải danh sách lớp học');
    } finally {
      setLoading(false);
    }
  };

  const fetchSchools = async () => {
    try {
      const result = await schoolsService.getActive();
      setSchools(result);
    } catch (error) {
      console.error('Failed to fetch schools:', error);
    }
  };

  useEffect(() => {
    fetchSchools();
    fetchClasses();
  }, []);

  const handleTableChange = (pag: TablePaginationConfig) => {
    fetchClasses(pag.current, pag.pageSize, search, schoolFilter);
  };

  const handleSearch = () => {
    fetchClasses(1, pagination.pageSize, search, schoolFilter);
  };

  const handleCreate = () => {
    setEditingClass(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (classData: ClassData) => {
    setEditingClass(classData);
    form.setFieldsValue({
      ...classData,
      schoolId: typeof classData.schoolId === 'object' ? classData.schoolId._id : classData.schoolId,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await classesService.delete(id);
      message.success('Đã xóa lớp học');
      fetchClasses(pagination.current, pagination.pageSize, search, schoolFilter);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Không thể xóa lớp học');
    }
  };

  const handleSubmit = async (values: CreateClassDto) => {
    setSubmitting(true);
    try {
      if (editingClass) {
        const { schoolId, ...updateData } = values;
        await classesService.update(editingClass._id, updateData);
        message.success('Đã cập nhật lớp học');
      } else {
        await classesService.create(values);
        message.success('Đã tạo lớp học mới');
      }
      setModalVisible(false);
      fetchClasses(pagination.current, pagination.pageSize, search, schoolFilter);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const columns: ColumnsType<ClassData> = [
    {
      title: 'Mã lớp',
      dataIndex: 'code',
      key: 'code',
      width: 100,
      render: (code) => <Tag color="purple">{code}</Tag>,
    },
    {
      title: 'Tên lớp',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Trường',
      dataIndex: 'schoolId',
      key: 'schoolId',
      render: (school) => (school && typeof school === 'object' ? school.name : ''),
    },
    {
      title: 'Học phí/tháng',
      dataIndex: 'feePerMonth',
      key: 'feePerMonth',
      width: 140,
      render: (fee) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(fee),
    },
    {
      title: 'Giáo viên',
      dataIndex: 'teacher',
      key: 'teacher',
      ellipsis: true,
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
      width: 120,
      render: (_, record) => (
        <Space size="small">
          <Button type="text" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm
            title="Xác nhận xóa lớp này?"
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
        <Title level={4} style={{ margin: 0 }}>Quản lý lớp học</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Thêm lớp
        </Button>
      </div>

      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            allowClear
            placeholder="Chọn trường"
            style={{ width: 200 }}
            value={schoolFilter}
            onChange={(value) => {
              setSchoolFilter(value);
              fetchClasses(1, pagination.pageSize, search, value);
            }}
          >
            {schools.map((school) => (
              <Option key={school._id} value={school._id}>{school.name}</Option>
            ))}
          </Select>
          <Input
            placeholder="Tìm theo tên hoặc mã lớp..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 250 }}
          />
          <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={classes}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} lớp`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <Modal
        title={editingClass ? 'Cập nhật lớp học' : 'Thêm lớp học mới'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="schoolId"
            label="Trường"
            rules={[{ required: true, message: 'Vui lòng chọn trường' }]}
          >
            <Select placeholder="Chọn trường" disabled={!!editingClass}>
              {schools.map((school) => (
                <Option key={school._id} value={school._id}>{school.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Space style={{ width: '100%' }} size={16}>
            <Form.Item
              name="code"
              label="Mã lớp"
              rules={[{ required: true, message: 'Vui lòng nhập mã lớp' }]}
              style={{ flex: 1 }}
            >
              <Input placeholder="VD: LOP01" disabled={!!editingClass} />
            </Form.Item>

            <Form.Item
              name="name"
              label="Tên lớp"
              rules={[{ required: true, message: 'Vui lòng nhập tên lớp' }]}
              style={{ flex: 2 }}
            >
              <Input placeholder="VD: Lớp Toán 10A" />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} size={16}>
            <Form.Item
              name="feePerMonth"
              label="Học phí (VNĐ/tháng)"
              rules={[{ required: true, message: 'Vui lòng nhập học phí' }]}
              style={{ flex: 1 }}
            >
              <InputNumber
                style={{ width: '100%' }}
                min={0}
                step={50000}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => Number(value?.replace(/,/g, '') || 0) as any}
                placeholder="500,000"
              />
            </Form.Item>

            <Form.Item name="teacher" label="Giáo viên" style={{ flex: 1 }}>
              <Input placeholder="Tên giáo viên" />
            </Form.Item>
          </Space>

          <Form.Item name="schedule" label="Lịch học">
            <Input placeholder="VD: Thứ 2, 4, 6 - 18:00" />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={2} placeholder="Mô tả về lớp học" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {editingClass ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
