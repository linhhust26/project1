import React, { useState, useEffect } from 'react';
import { Table, Tag, Space, Button, Modal, Form, Input, Select, message, Popconfirm, Switch } from 'antd';
import { EditOutlined, DeleteOutlined, UserAddOutlined, StopOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { userAPI } from '../../utils/api';

const { Option } = Select;

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const data = await userAPI.getAll();
      setUsers(data.map(u => ({ ...u, key: u.id.toString() })));
    } catch (error) {
      console.error('Error loading users:', error);
      message.error('Không thể tải danh sách người dùng');
    }
  };

  // 2. XỬ LÝ THÊM / SỬA
  const handleAddOrUpdate = async (values) => {
    setLoading(true);
    try {
      if (editingUser) {
        // Logic SỬA
        const result = await userAPI.update(editingUser.id, values);
        console.log('🔵 Update user result:', result);
        if (result && result.error) {
          const errorMsg = typeof result.error === 'string' ? result.error : (result.error.message || JSON.stringify(result.error));
          console.error('❌ Update user error:', errorMsg);
          setLoading(false);
          // Hiển thị thông báo lỗi bằng message.error trước
          message.error(errorMsg, 5);
          // Sau đó hiển thị modal error để đảm bảo người dùng thấy
          setTimeout(() => {
            Modal.error({
              title: 'Lỗi cập nhật người dùng',
              content: errorMsg,
              okText: 'Đóng',
              width: 500,
              onOk: () => {
                setIsModalOpen(false);
              },
            });
          }, 100);
          return;
        }
        setIsModalOpen(false);
        form.resetFields();
        setEditingUser(null);
        message.success('Cập nhật thông tin thành công!');
        loadUsers();
      } else {
        // Logic THÊM MỚI
        const newUser = {
          name: values.name,
          email: values.email,
          role: values.role,
          password: values.password || '123456', // Default password
          mssv: values.mssv || null,
        };
        console.log('🔵 Creating new user:', { ...newUser, password: '***' });
        const result = await userAPI.create(newUser);
        console.log('🔵 Create user result:', result);
        if (result && result.error) {
          const errorMsg = typeof result.error === 'string' ? result.error : (result.error.message || JSON.stringify(result.error));
          console.error('❌ Create user error:', errorMsg);
          setLoading(false);
          
          // Đóng modal form
          setIsModalOpen(false);
          
          // Set error message và hiển thị modal lỗi
          setErrorMessage(errorMsg);
          // Đợi một chút để modal form đóng hoàn toàn
          setTimeout(() => {
            setErrorModalVisible(true);
          }, 300);
          return;
        }
        setIsModalOpen(false);
        form.resetFields();
        setEditingUser(null);
        message.success('Thêm người dùng mới thành công!');
        loadUsers();
      }
    } catch (error) {
      console.error('Error saving user:', error);
      message.error({
        content: 'Lưu người dùng thất bại: ' + (error.message || error),
        duration: 6,
      });
    } finally {
      setLoading(false);
    }
  };

  // 3. XỬ LÝ XÓA
  const handleDelete = async (id) => {
    try {
      console.log('🔵 Deleting user with id:', id);
      const result = await userAPI.delete(id);
      console.log('🔵 Delete user result:', result);
      
      if (result && result.error) {
        const errorMsg = typeof result.error === 'string' ? result.error : (result.error.message || JSON.stringify(result.error));
        console.error('❌ Delete user error:', errorMsg);
        setErrorMessage(errorMsg);
        setTimeout(() => {
          setErrorModalVisible(true);
        }, 300);
        return;
      }
      
      message.success('Đã xóa người dùng khỏi hệ thống');
      loadUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      const errorMsg = error.message || 'Xóa người dùng thất bại';
      setErrorMessage(errorMsg);
      setTimeout(() => {
        setErrorModalVisible(true);
      }, 300);
    }
  };

  // 4. XỬ LÝ VÔ HIỆU HÓA / KÍCH HOẠT (Toggle Status) - Removed vì schema mới không có status
  const toggleStatus = async (record) => {
    message.info('Tính năng này đã được loại bỏ trong schema mới');
  };

  const openModal = (record = null) => {
    setEditingUser(record);
    if (record) {
      form.setFieldsValue(record);
    } else {
      form.resetFields();
    }
    setIsModalOpen(true);
  };

  const columns = [
    {
      title: 'Họ Tên',
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <span style={{ opacity: record.status === 'inactive' ? 0.5 : 1 }}>
            <b>{text}</b>
        </span>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Vai trò',
      key: 'role',
      dataIndex: 'role',
      render: (role) => {
        let color = role === 'Teacher' ? 'geekblue' : 'green';
        if (role === 'Admin') color = 'volcano';
        const roleMap = { 'Student': 'Sinh viên', 'Teacher': 'Giáo viên', 'Admin': 'Admin' };
        return <Tag color={color}>{roleMap[role] || role}</Tag>;
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="primary" ghost size="small" icon={<EditOutlined />} onClick={() => openModal(record)}>Sửa</Button>
          <Popconfirm title="Xóa vĩnh viễn tài khoản này?" onConfirm={() => handleDelete(record.id)}>
            <Button type="primary" danger size="small" icon={<DeleteOutlined />}>Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>👤 Quản lý Tài khoản</h2>
        <Button type="primary" icon={<UserAddOutlined />} onClick={() => openModal(null)}>
          Thêm Người dùng
        </Button>
      </div>

      <Table columns={columns} dataSource={users} pagination={{ pageSize: 6 }} />

      <Modal
        title={editingUser ? "Cập nhật thông tin" : "Thêm người dùng mới"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        onOk={() => form.submit()}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" onFinish={handleAddOrUpdate}>
          <Form.Item name="name" label="Họ và tên" rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}>
            <Input placeholder="Ví dụ: Nguyễn Văn A" />
          </Form.Item>

          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="Ví dụ: a@sis.hust.edu.vn" />
          </Form.Item>

          <Form.Item name="role" label="Vai trò" rules={[{ required: true }]}>
            <Select placeholder="Chọn vai trò">
              <Option value="Student">Sinh viên</Option>
              <Option value="Teacher">Giáo viên</Option>
              <Option value="Admin">Quản trị viên</Option>
            </Select>
          </Form.Item>
          
          {!editingUser && (
            <Form.Item name="password" label="Mật khẩu" rules={[{ required: true }]}>
              <Input.Password placeholder="Mật khẩu mặc định: 123456" />
            </Form.Item>
          )}

          <Form.Item name="mssv" label="Mã số SV (Nếu có)">
            <Input placeholder="Chỉ nhập cho sinh viên" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal hiển thị lỗi */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚠️</span>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#ff4d4f' }}>Lỗi</span>
          </div>
        }
        open={errorModalVisible}
        onOk={() => setErrorModalVisible(false)}
        onCancel={() => setErrorModalVisible(false)}
        okText="Đóng"
        cancelButtonProps={{ style: { display: 'none' } }}
        width={520}
        centered
        styles={{
          header: {
            borderBottom: '1px solid #ffccc7',
            paddingBottom: '16px',
          },
          body: {
            padding: '24px',
          },
          footer: {
            borderTop: '1px solid #f0f0f0',
            paddingTop: '12px',
          }
        }}
      >
        <div style={{
          color: '#595959',
          fontSize: '15px',
          padding: '20px',
          backgroundColor: '#fff2f0',
          border: '1px solid #ffccc7',
          borderRadius: '8px',
          lineHeight: '1.8',
          marginBottom: '8px',
        }}>
          {errorMessage}
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;