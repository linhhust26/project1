import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, message, Tabs, Modal } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, IdcardOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../../utils/api';

const { Title } = Typography;

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // Chuẩn hóa role theo enum VaiTro: Admin, Teacher, Student
      const role = values.role === 'Student' ? 'Student' : 
                   values.role === 'Teacher' ? 'Teacher' : 'Student';
      
      const userData = {
        name: values.name,
        email: values.email,
        password: values.password,
        role: role,
        mssv: values.mssv || null,
      };

      console.log('🔵 Attempting register with:', { ...userData, password: '***' });
      const response = await authAPI.register(userData);
      
      console.log('🟢 Register response:', response);
      console.log('🟢 Has error?', !!response.error);
      
      if (response && response.error) {
        const errorMsg = typeof response.error === 'string' 
          ? response.error 
          : (response.error.message || JSON.stringify(response.error));
        console.error('❌ Register error:', errorMsg);
        setLoading(false);
        
        // Hiển thị modal lỗi
        setErrorMessage(errorMsg);
        setErrorModalVisible(true);
        return;
      }

      if (response && response.token) {
        message.success('Đăng ký thành công! Vui lòng đăng nhập.');
        navigate('/login');
      } else {
        console.warn('⚠️ Unexpected response format:', response);
        message.warning('Đăng ký thành công nhưng response không đúng định dạng.');
        navigate('/login');
      }
    } catch (error) {
      console.error('Register error:', error);
      setLoading(false);
      const errorMsg = error.message || 'Đăng ký thất bại. Vui lòng kiểm tra console để xem chi tiết lỗi!';
      setErrorMessage(errorMsg);
      setErrorModalVisible(true);
    } finally {
      setLoading(false);
    }
  };

  // Form Fields chung
  const renderCommonFields = () => (
    <>
      <Form.Item name="name" rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}>
        <Input prefix={<UserOutlined />} placeholder="Họ và tên" />
      </Form.Item>
      <Form.Item name="email" rules={[{ required: true, type: 'email', message: 'Email không hợp lệ!' }]}>
        <Input prefix={<MailOutlined />} placeholder="Email" />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}>
        <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" />
      </Form.Item>
      <Form.Item
        name="confirm"
        dependencies={['password']}
        hasFeedback
        rules={[
          { required: true, message: 'Vui lòng xác nhận mật khẩu!' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) return Promise.resolve();
              return Promise.reject(new Error('Mật khẩu xác nhận không khớp!'));
            },
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} placeholder="Xác nhận mật khẩu" />
      </Form.Item>
    </>
  );

  const items = [
    {
      key: 'student',
      label: 'Sinh viên',
      children: (
        <Form name="student_register" onFinish={(values) => onFinish({ ...values, role: 'Student' })} size="large" layout="vertical">
          {renderCommonFields()}
          <Form.Item name="mssv" rules={[{ required: true, message: 'Vui lòng nhập MSSV!' }]}>
            <Input prefix={<IdcardOutlined />} placeholder="Mã số Sinh viên" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading} style={{ background: '#52c41a', borderColor: '#52c41a', height: 40 }}>
            Đăng ký Sinh viên
          </Button>
        </Form>
      ),
    },
    {
      key: 'teacher',
      label: 'Giáo viên',
      children: (
        <Form name="teacher_register" onFinish={(values) => onFinish({ ...values, role: 'Teacher' })} size="large" layout="vertical">
          {renderCommonFields()}
          <Form.Item name="department" rules={[{ required: true, message: 'Vui lòng nhập Khoa/Viện!' }]}>
            <Input prefix={<IdcardOutlined />} placeholder="Khoa / Viện công tác" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading} style={{ background: '#1890ff', borderColor: '#1890ff', height: 40 }}>
            Đăng ký Giáo viên
          </Button>
        </Form>
      ),
    },
  ];

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh',
      background: '#f0f2f5', backgroundImage: 'url("https://hust.edu.vn/uploads/sys/logo-hust-eng.png")',
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundBlendMode: 'overlay', backgroundColor: 'rgba(255,255,255,0.9)'
    }}>
      <Card style={{ width: 450, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', borderRadius: 10, marginTop: 20, marginBottom: 20 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <Title level={2} style={{ color: '#b71c1c' }}>ĐĂNG KÝ</Title>
        </div>
        <Tabs defaultActiveKey="student" items={items} centered />
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          Đã có tài khoản? <Link to="/login" style={{fontWeight: 'bold', color: '#1890ff'}}>Đăng nhập ngay</Link>
        </div>
      </Card>

      {/* Modal hiển thị lỗi */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚠️</span>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#ff4d4f' }}>Lỗi đăng ký</span>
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

export default RegisterPage;