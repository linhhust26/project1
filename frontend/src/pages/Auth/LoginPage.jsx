import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, Typography, message, Modal, Alert } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI, testConnection } from '../../utils/api';

const { Title } = Typography;

const LoginPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [backendConnected, setBackendConnected] = useState(null);

  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  useEffect(() => {
    // Test backend connection on mount
    testConnection().then(connected => {
      setBackendConnected(connected);
      if (!connected) {
        message.warning('Không thể kết nối đến backend! Vui lòng đảm bảo backend đang chạy tại http://localhost:5000');
      }
    });
  }, []);

  // --- XỬ LÝ ĐĂNG NHẬP ---
  const onFinish = async (values) => {
    setLoading(true);
    try {
      const { email, password } = values;
      
      console.log('🔵 Attempting login with:', { email });
      const response = await authAPI.login(email, password);
      
      console.log('🟢 Login response:', response);
      
      if (response.error) {
        // Hiển thị lỗi chi tiết hơn
        const errorMsg = typeof response.error === 'string' 
          ? response.error 
          : JSON.stringify(response.error);
        console.error('❌ Login error:', errorMsg);
        message.error({
          content: errorMsg,
          duration: 5, // Hiển thị lâu hơn
        });
        setLoading(false);
        return;
      }

      if (!response.token || !response.user) {
        message.error('Phản hồi từ server không hợp lệ!');
        setLoading(false);
        return;
      }

      // Lưu token và user info
      localStorage.setItem('token', response.token);
      localStorage.setItem('user_info', JSON.stringify(response.user));
      window.dispatchEvent(new Event("user-update"));

      // Điều hướng theo role (Admin, Teacher, Student)
      const role = response.user.role;
      if (role === 'Admin') {
        message.success('Chào mừng Admin!');
        navigate('/admin');
      } else if (role === 'Teacher') {
        message.success(`Chào mừng ${response.user.name}!`);
        navigate('/teacher');
      } else if (role === 'Student') {
        message.success(`Chào mừng ${response.user.name}!`);
        navigate('/student');
      } else {
        message.success(`Chào mừng ${response.user.name}!`);
        navigate('/student');
      }
    } catch (error) {
      console.error('Login error:', error);
      message.error('Đăng nhập thất bại. Vui lòng kiểm tra console để xem chi tiết lỗi!');
    } finally {
      setLoading(false);
    }
  };

  const handleSendResetLink = async (values) => {
    setForgotLoading(true);
    try {
      console.log('🔵 Requesting password reset for:', values.email);
      const response = await authAPI.forgotPassword(values.email);
      
      if (response.error) {
        message.error(response.error);
        setForgotLoading(false);
        return;
      }
      
      // Hiển thị thông báo thành công
      message.success({
        content: `Mật khẩu mới đã được gửi về email: ${values.email}`,
        duration: 5,
      });
      
      // Trong môi trường dev, hiển thị mật khẩu mới trong console
      if (response.newPassword) {
        console.log('🔐 Mật khẩu mới (dev only):', response.newPassword);
        console.log('📧 Email:', values.email);
      }
      
      setIsForgotModalOpen(false);
    } catch (error) {
      console.error('Error sending reset link:', error);
      message.error('Không thể gửi yêu cầu quên mật khẩu. Vui lòng thử lại!');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh',
      backgroundColor: '#f0f2f5', backgroundImage: 'url("https://hust.edu.vn/uploads/sys/logo-hust-eng.png")',
      backgroundSize: 'cover', backgroundPosition: 'center', backgroundBlendMode: 'overlay', backgroundColor: 'rgba(255,255,255,0.9)'
    }}>
      <Card style={{ width: 400, boxShadow: '0 4px 12px rgba(0,0,0,0.15)', borderRadius: 10 }} bordered={false}>

        {/* --- TIÊU ĐỀ ĐÃ SỬA --- */}
        <div style={{ textAlign: 'center', marginBottom: 30 }}>
          <Title level={2} style={{ color: '#b71c1c', margin: 0 }}>HUST CLASSROOM</Title>
        </div>

        {/* Backend connection warning */}
        {backendConnected === false && (
          <Alert
            message="Backend chưa kết nối"
            description="Vui lòng chạy backend tại port 5000 trước khi đăng nhập!"
            type="error"
            showIcon
            style={{ marginBottom: 20 }}
          />
        )}

        <Form 
          name="login_form" 
          initialValues={{ remember: true }} 
          onFinish={onFinish} 
          onFinishFailed={(errorInfo) => {
            console.error('Form validation failed:', errorInfo);
          }}
          size="large"
        >
          <Form.Item 
            name="email" 
            rules={[
              { required: true, message: 'Vui lòng nhập Email!' }, 
              { type: 'email', message: 'Email không đúng định dạng!' }
            ]}
          >
            <Input 
              prefix={<UserOutlined className="site-form-item-icon" />} 
              placeholder="Email" 
              disabled={loading}
            />
          </Form.Item>

          <Form.Item 
            name="password" 
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password 
              prefix={<LockOutlined className="site-form-item-icon" />} 
              placeholder="Mật khẩu" 
              disabled={loading}
            />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              className="login-form-button" 
              block 
              loading={loading} 
              disabled={backendConnected === false}
              style={{ backgroundColor: '#b71c1c', borderColor: '#b71c1c', fontWeight: 'bold' }}
            >
              {loading ? 'Đang xử lý...' : 'ĐĂNG NHẬP'}
            </Button>
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <a onClick={() => setIsForgotModalOpen(true)} style={{ color: '#1890ff', cursor: 'pointer' }}>Quên mật khẩu?</a>
            <Link to="/register" style={{ color: '#52c41a', fontWeight: 'bold' }}>Đăng ký ngay</Link>
          </div>
        </Form>
      </Card>

      <Modal title="Khôi phục mật khẩu" open={isForgotModalOpen} onCancel={() => setIsForgotModalOpen(false)} footer={null}>
        <p>Vui lòng nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.</p>
        <Form onFinish={handleSendResetLink} layout="vertical">
            <Form.Item name="email" rules={[{ required: true, message: 'Vui lòng nhập email!', type: 'email' }]}>
                <Input prefix={<MailOutlined />} placeholder="Nhập email của bạn" />
            </Form.Item>
            <Form.Item>
                <Button type="primary" htmlType="submit" block loading={forgotLoading}>Gửi yêu cầu</Button>
            </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LoginPage;