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
  DatePicker,
  message,
  Popconfirm,
  Tag,
  Typography,
  Checkbox,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import dayjs from 'dayjs';
import { studentsService } from '@/services/students.service';
import { classesService } from '@/services/classes.service';
import { schoolsService } from '@/services/schools.service';
import { Student, ClassData, School, CreateStudentDto } from '@/types';

const { Title } = Typography;
const { Option } = Select;

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState<string | undefined>();
  const [classFilter, setClassFilter] = useState<string | undefined>();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [modalClasses, setModalClasses] = useState<ClassData[]>([]);
  const [form] = Form.useForm();
  const [autoGenerateCode, setAutoGenerateCode] = useState(false);

  const fetchStudents = async (page = 1, limit = 10, searchText = '', classId?: string, schoolId?: string) => {
    setLoading(true);
    try {
      const result = await studentsService.getAll({ page, limit, search: searchText, classId, schoolId });
      setStudents(result.data);
      setPagination({
        current: result.pagination.page,
        pageSize: result.pagination.limit,
        total: result.pagination.total,
      });
    } catch (error) {
      message.error('Không thể tải danh sách học sinh');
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

  const fetchClasses = async (schoolId?: string) => {
    try {
      if (schoolId) {
        const result = await classesService.getBySchool(schoolId);
        setClasses(result);
      } else {
        const result = await classesService.getAll({ limit: 100 });
        setClasses(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error);
    }
  };

  useEffect(() => {
    fetchSchools();
    fetchClasses();
    fetchStudents();
  }, []);

  const handleSchoolChange = async (schoolId?: string) => {
    setSchoolFilter(schoolId);
    setClassFilter(undefined);
    if (schoolId) {
      const classesList = await classesService.getBySchool(schoolId);
      setClasses(classesList);
    } else {
      fetchClasses();
    }
    fetchStudents(1, pagination.pageSize, search, undefined, schoolId);
  };

  const handleTableChange = (pag: TablePaginationConfig) => {
    fetchStudents(pag.current, pag.pageSize, search, classFilter, schoolFilter);
  };

  const handleSearch = () => {
    fetchStudents(1, pagination.pageSize, search, classFilter, schoolFilter);
  };

  const handleCreate = async () => {
    setEditingStudent(null);
    form.resetFields();
    setModalClasses([]); // Reset modal classes, will be loaded when user selects a school
    setAutoGenerateCode(false); // Reset auto generate option
    setModalVisible(true);
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    const classData = student.classId as ClassData;
    const schoolData = classData?.schoolId as School;
    
    if (schoolData?._id) {
      classesService.getBySchool(schoolData._id).then(setModalClasses);
    }
    
    form.setFieldsValue({
      ...student,
      schoolId: schoolData?._id,
      classId: classData?._id,
      enrollDate: student.enrollDate ? dayjs(student.enrollDate) : undefined,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await studentsService.delete(id);
      message.success('Đã xóa học sinh');
      fetchStudents(pagination.current, pagination.pageSize, search, classFilter, schoolFilter);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Không thể xóa học sinh');
    }
  };

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const data: CreateStudentDto = {
        ...values,
        enrollDate: values.enrollDate?.toISOString(),
      };
      delete (data as any).schoolId;

      if (editingStudent) {
        const { studentCode, classId, ...updateData } = data;
        await studentsService.update(editingStudent._id, updateData);
        message.success('Đã cập nhật học sinh');
      } else {
        if (autoGenerateCode) {
          // Use auto-create endpoint that generates student code automatically
          const { studentCode, ...createData } = data;
          await studentsService.createWithAutoCode(createData);
          message.success('Đã thêm học sinh mới với mã tự động');
        } else {
          await studentsService.create(data);
          message.success('Đã thêm học sinh mới');
        }
      }
      setModalVisible(false);
      fetchStudents(pagination.current, pagination.pageSize, search, classFilter, schoolFilter);
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Thao tác thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalSchoolChange = async (schoolId: string) => {
    form.setFieldValue('classId', undefined);
    form.setFieldValue('studentCode', ''); // Reset student code when school changes
    if (schoolId) {
      const classesList = await classesService.getBySchool(schoolId);
      setModalClasses(classesList);
    } else {
      setModalClasses([]);
    }
  };

  const handleModalClassChange = async (classId: string) => {
    if (autoGenerateCode && classId) {
      try {
        const studentCode = await studentsService.generateStudentCode(classId);
        form.setFieldValue('studentCode', studentCode);
      } catch (error) {
        message.error('Không thể tạo mã học sinh tự động');
      }
    }
  };

  const handleAutoGenerateToggle = (checked: boolean) => {
    setAutoGenerateCode(checked);
    if (checked && form.getFieldValue('classId')) {
      handleModalClassChange(form.getFieldValue('classId'));
    } else if (!checked) {
      form.setFieldValue('studentCode', '');
    }
  };

  const columns: ColumnsType<Student> = [
    {
      title: 'Mã HS',
      dataIndex: 'studentCode',
      key: 'studentCode',
      width: 100,
      render: (code) => <Tag color="cyan">{code}</Tag>,
    },
    {
      title: 'Họ và tên',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Lớp',
      dataIndex: 'classId',
      key: 'classId',
      render: (classData: ClassData) => classData?.name || '',
    },
    {
      title: 'SĐT học sinh',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
    },
    {
      title: 'Phụ huynh',
      dataIndex: 'parentName',
      key: 'parentName',
    },
    {
      title: 'SĐT phụ huynh',
      dataIndex: 'parentPhone',
      key: 'parentPhone',
      width: 120,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      key: 'isActive',
      width: 100,
      render: (isActive) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Đang học' : 'Nghỉ'}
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
            title="Xác nhận xóa học sinh này?"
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
        <Title level={4} style={{ margin: 0 }}>Quản lý học sinh</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          Thêm học sinh
        </Button>
      </div>

      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            allowClear
            placeholder="Chọn trường"
            style={{ width: 200 }}
            value={schoolFilter}
            onChange={handleSchoolChange}
          >
            {schools.map((school) => (
              <Option key={school._id} value={school._id}>{school.name}</Option>
            ))}
          </Select>
          <Select
            allowClear
            placeholder="Chọn lớp"
            style={{ width: 200 }}
            value={classFilter}
            onChange={(value) => {
              setClassFilter(value);
              fetchStudents(1, pagination.pageSize, search, value, schoolFilter);
            }}
          >
            {classes.map((cls) => (
              <Option key={cls._id} value={cls._id}>{cls.name}</Option>
            ))}
          </Select>
          <Input
            placeholder="Tìm theo tên hoặc mã..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onPressEnter={handleSearch}
            style={{ width: 200 }}
          />
          <Button type="primary" onClick={handleSearch}>Tìm kiếm</Button>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={students}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} học sinh`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <Modal
        title={editingStudent ? 'Cập nhật học sinh' : 'Thêm học sinh mới'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
        width={700}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Space style={{ width: '100%' }} size={16}>
            <Form.Item
              name="schoolId"
              label="Trường"
              rules={[{ required: true, message: 'Chọn trường' }]}
              style={{ flex: 1 }}
            >
              <Select placeholder="Chọn trường" onChange={handleModalSchoolChange} disabled={!!editingStudent}>
                {schools.map((school) => (
                  <Option key={school._id} value={school._id}>{school.name}</Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="classId"
              label="Lớp"
              rules={[{ required: true, message: 'Chọn lớp' }]}
              style={{ flex: 1 }}
            >
              <Select 
                placeholder={modalClasses.length === 0 ? "Chọn trường trước" : "Chọn lớp"} 
                disabled={!!editingStudent || modalClasses.length === 0}
                notFoundContent="Vui lòng chọn trường trước"
                onChange={handleModalClassChange}
              >
                {modalClasses.map((cls) => (
                  <Option key={cls._id} value={cls._id}>{cls.name}</Option>
                ))}
              </Select>
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} size={16}>
            <Form.Item
              name="studentCode"
              label="Mã học sinh"
              rules={[{ required: !autoGenerateCode, message: 'Nhập mã HS' }]}
              style={{ flex: 1 }}
            >
              <Input 
                placeholder="VD: HS001" 
                disabled={!!editingStudent || autoGenerateCode}
                addonAfter={
                  !editingStudent && (
                    <Button 
                      type="text" 
                      size="small" 
                      icon={<ReloadOutlined />}
                      onClick={() => {
                        const classId = form.getFieldValue('classId');
                        if (classId) {
                          handleModalClassChange(classId);
                        } else {
                          message.warning('Vui lòng chọn lớp trước');
                        }
                      }}
                      disabled={autoGenerateCode}
                      title="Tạo mã tự động"
                    />
                  )
                }
              />
            </Form.Item>
            <Form.Item
              name="name"
              label="Họ và tên"
              rules={[{ required: true, message: 'Nhập họ tên' }]}
              style={{ flex: 2 }}
            >
              <Input placeholder="Nguyễn Văn A" />
            </Form.Item>
          </Space>

          {!editingStudent && (
            <Form.Item>
              <Checkbox
                checked={autoGenerateCode}
                onChange={(e) => handleAutoGenerateToggle(e.target.checked)}
              >
                Tự động tạo mã học sinh (không trùng lặp)
              </Checkbox>
            </Form.Item>
          )}

          <Space style={{ width: '100%' }} size={16}>
            <Form.Item name="phone" label="SĐT học sinh" style={{ flex: 1 }}>
              <Input placeholder="0123456789" />
            </Form.Item>
            <Form.Item name="email" label="Email" style={{ flex: 1 }}>
              <Input placeholder="email@example.com" />
            </Form.Item>
            <Form.Item name="enrollDate" label="Ngày nhập học" style={{ flex: 1 }}>
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          </Space>

          <Space style={{ width: '100%' }} size={16}>
            <Form.Item name="parentName" label="Tên phụ huynh" style={{ flex: 1 }}>
              <Input placeholder="Tên phụ huynh" />
            </Form.Item>
            <Form.Item name="parentPhone" label="SĐT phụ huynh" style={{ flex: 1 }}>
              <Input placeholder="0123456789" />
            </Form.Item>
          </Space>

          <Form.Item name="address" label="Địa chỉ">
            <Input.TextArea rows={2} placeholder="Địa chỉ" />
          </Form.Item>

          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} placeholder="Ghi chú thêm" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                {editingStudent ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
