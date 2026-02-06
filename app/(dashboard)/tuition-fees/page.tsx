'use client';

import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Card,
  Select,
  message,
  Tag,
  Typography,
  Modal,
  Form,
  DatePicker,
  Statistic,
  Row,
  Col,
} from 'antd';
import {
  PlusOutlined,
  DownloadOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import dayjs from 'dayjs';
import apiClient from '@/lib/api/client';
import { tuitionFeesService } from '@/services/tuition-fees.service';
import { classesService } from '@/services/classes.service';
import { schoolsService } from '@/services/schools.service';
import { TuitionFee, ClassData, School, GenerateMonthlyFeesDto } from '@/types';

const { Title } = Typography;
const { Option } = Select;

const statusColors: Record<string, string> = {
  pending: 'orange',
  paid: 'green',
  overdue: 'red',
  cancelled: 'gray',
};

const statusLabels: Record<string, string> = {
  pending: 'Chờ thu',
  paid: 'Đã thu',
  overdue: 'Quá hạn',
  cancelled: 'Đã hủy',
};

export default function TuitionFeesPage() {
  const [fees, setFees] = useState<TuitionFee[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [classes, setClasses] = useState<ClassData[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [schoolFilter, setSchoolFilter] = useState<string | undefined>();
  const [classFilter, setClassFilter] = useState<string | undefined>();
  const [monthFilter, setMonthFilter] = useState<number>(new Date().getMonth() + 1);
  const [yearFilter, setYearFilter] = useState<number>(new Date().getFullYear());
  const [statusFilter, setStatusFilter] = useState<string | undefined>();
  const [modalVisible, setModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState<any>({});
  const [form] = Form.useForm();

  const fetchFees = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const result = await tuitionFeesService.getAll({
        page,
        limit,
        classId: classFilter,
        month: monthFilter,
        year: yearFilter,
        status: statusFilter,
      });
      setFees(result.data);
      setPagination({
        current: result.pagination.page,
        pageSize: result.pagination.limit,
        total: result.pagination.total,
      });
    } catch (error) {
      message.error('Không thể tải danh sách học phí');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const result = await tuitionFeesService.getStatistics({
        classId: classFilter,
        month: monthFilter,
        year: yearFilter,
      });
      setStats(result);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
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
  }, []);

  useEffect(() => {
    fetchFees();
    fetchStats();
  }, [classFilter, monthFilter, yearFilter, statusFilter]);

  const handleSchoolChange = async (schoolId?: string) => {
    setSchoolFilter(schoolId);
    setClassFilter(undefined);
    if (schoolId) {
      const classesList = await classesService.getBySchool(schoolId);
      setClasses(classesList);
    } else {
      fetchClasses();
    }
  };

  const handleTableChange = (pag: TablePaginationConfig) => {
    fetchFees(pag.current, pag.pageSize);
  };

  const handleGenerate = () => {
    form.resetFields();
    setModalVisible(true);
  };

  const handleGenerateSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      const data: GenerateMonthlyFeesDto = {
        classId: values.classId,
        month: values.month.month() + 1,
        year: values.month.year(),
        dueDate: values.dueDate?.toISOString(),
      };
      const result = await tuitionFeesService.generateMonthlyFees(data);
      message.success(`Đã tạo ${result.created} phiếu học phí${result.skipped > 0 ? `, bỏ qua ${result.skipped} phiếu đã tồn tại` : ''}`);
      setModalVisible(false);
      fetchFees();
      fetchStats();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Tạo học phí thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!classFilter) {
      message.warning('Vui lòng chọn lớp để tải PDF');
      return;
    }
    
    try {
      message.loading({ content: 'Đang tạo PDF...', key: 'pdf_download' });
      const response = await apiClient.get(
        `/pdf/class/${classFilter}/${monthFilter}/${yearFilter}`,
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `hoc-phi-lop-${classFilter}-${monthFilter}-${yearFilter}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      message.success({ content: 'Tải PDF thành công', key: 'pdf_download' });
    } catch (error) {
      console.error('Download error:', error);
      message.error({ content: 'Lỗi tải PDF', key: 'pdf_download' });
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await tuitionFeesService.updateStatus(id, status);
      message.success('Đã cập nhật trạng thái');
      fetchFees(pagination.current, pagination.pageSize);
      fetchStats();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Cập nhật thất bại');
    }
  };

  const columns: ColumnsType<TuitionFee> = [
    {
      title: 'Mã chuyển khoản',
      dataIndex: 'transferCode',
      key: 'transferCode',
      width: 180,
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: 'Học sinh',
      dataIndex: 'studentId',
      key: 'studentId',
      render: (student: any) => student?.name || '',
    },
    {
      title: 'Lớp',
      dataIndex: 'classId',
      key: 'classId',
      render: (classData: ClassData) => classData?.name || '',
    },
    {
      title: 'Tháng/Năm',
      key: 'monthYear',
      width: 100,
      render: (_, record) => `${record.month}/${record.year}`,
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (amount) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={statusColors[status]}>
          {statusLabels[status]}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small">
          <Select
            size="small"
            value={record.status}
            style={{ width: 100 }}
            onChange={(status) => handleUpdateStatus(record._id, status)}
          >
            <Option value="pending">Chờ thu</Option>
            <Option value="paid">Đã thu</Option>
            <Option value="overdue">Quá hạn</Option>
            <Option value="cancelled">Đã hủy</Option>
          </Select>
          <Button
            size="small"
            icon={<QrcodeOutlined />}
            onClick={() => {
              console.log('Downloading invoice for:', record._id);
              tuitionFeesService.downloadInvoicePdf(record._id);
            }}
            title="Tải phiếu thu PDF"
          />
        </Space>
      ),
    },
  ];

  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý học phí</Title>
        <Space>
          <Button icon={<DownloadOutlined />} onClick={handleDownloadPdf} disabled={!classFilter}>
            Tải PDF lớp
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleGenerate}>
            Tạo học phí tháng
          </Button>
        </Space>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={12} sm={6}>
          <Card bordered={false}>
            <Statistic title="Tổng phiếu" value={stats.total || 0} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false}>
            <Statistic title="Chờ thu" value={stats.pending || 0} valueStyle={{ color: '#fa8c16' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false}>
            <Statistic title="Đã thu" value={stats.paid || 0} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card bordered={false}>
            <Statistic
              title="Tổng tiền thu"
              value={stats.totalAmount || 0}
              formatter={(val) => new Intl.NumberFormat('vi-VN').format(Number(val))}
              suffix="đ"
            />
          </Card>
        </Col>
      </Row>

      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            allowClear
            placeholder="Chọn trường"
            style={{ width: 180 }}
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
            style={{ width: 180 }}
            value={classFilter}
            onChange={setClassFilter}
          >
            {classes.map((cls) => (
              <Option key={cls._id} value={cls._id}>{cls.name}</Option>
            ))}
          </Select>
          <Select value={monthFilter} onChange={setMonthFilter} style={{ width: 100 }}>
            {months.map((m) => (
              <Option key={m} value={m}>Tháng {m}</Option>
            ))}
          </Select>
          <Select value={yearFilter} onChange={setYearFilter} style={{ width: 100 }}>
            {years.map((y) => (
              <Option key={y} value={y}>{y}</Option>
            ))}
          </Select>
          <Select
            allowClear
            placeholder="Trạng thái"
            style={{ width: 120 }}
            value={statusFilter}
            onChange={setStatusFilter}
          >
            <Option value="pending">Chờ thu</Option>
            <Option value="paid">Đã thu</Option>
            <Option value="overdue">Quá hạn</Option>
            <Option value="cancelled">Đã hủy</Option>
          </Select>
        </Space>
      </Card>

      <Card bordered={false}>
        <Table
          columns={columns}
          dataSource={fees}
          rowKey="_id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} phiếu`,
          }}
          onChange={handleTableChange}
        />
      </Card>

      <Modal
        title="Tạo học phí tháng"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleGenerateSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="classId"
            label="Lớp học"
            rules={[{ required: true, message: 'Chọn lớp' }]}
          >
            <Select placeholder="Chọn lớp">
              {classes.map((cls) => (
                <Option key={cls._id} value={cls._id}>
                  {cls.name} - {new Intl.NumberFormat('vi-VN').format(cls.feePerMonth)}đ
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="month"
            label="Tháng/Năm"
            rules={[{ required: true, message: 'Chọn tháng' }]}
          >
            <DatePicker picker="month" style={{ width: '100%' }} format="MM/YYYY" />
          </Form.Item>

          <Form.Item name="dueDate" label="Hạn đóng">
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Hủy</Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Tạo học phí
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
