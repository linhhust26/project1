import React, { useState, useEffect } from 'react';
import { Layout, Menu, Button, theme, Avatar, Space, Dropdown, Modal } from 'antd';
import { ReadOutlined, SolutionOutlined, UserOutlined, MenuFoldOutlined, MenuUnfoldOutlined, LogoutOutlined, HomeOutlined } from '@ant-design/icons';
import { useNavigate, Outlet, useLocation } from 'react-router-dom';
import NotificationBell from '../components/NotificationBell';
import MyBreadcrumb from '../components/MyBreadcrumb';
import { doLogout } from '../utils/logout';

const { Header, Sider, Content } = Layout;

const TeacherLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [userInfo, setUserInfo] = useState({ name: 'Giáo viên', avatar: null });
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { token: { colorBgContainer, borderRadiusLG } } = theme.useToken();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const updateUserData = () => {
      const savedUser = localStorage.getItem('user_info');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUserInfo({ name: parsed.name, avatar: parsed.avatar });
      }
    };
    updateUserData();
    window.addEventListener('user-update', updateUserData);
    return () => window.removeEventListener('user-update', updateUserData);
  }, []);

  // --- SỬA LẠI PHẦN XỬ LÝ MENU ---
  const handleMenuClick = (e) => {
    const key = e?.key || e?.keyPath?.[0];
    
    // Đóng dropdown ngay lập tức
    setDropdownOpen(false);
    
    if (key === 'logout') {
      // Logout trực tiếp không cần modal xác nhận
      console.log('🔴 Logout clicked, calling doLogout directly');
      doLogout(navigate);
    } else if (key === 'profile') {
      navigate('/teacher/profile');
    }
  };

  const userMenuItems = [
    { 
      key: 'profile', 
      label: 'Hồ sơ cá nhân', 
      icon: <UserOutlined />
    },
    { type: 'divider' },
    { 
      key: 'logout', 
      label: 'Đăng xuất', 
      icon: <LogoutOutlined />, 
      danger: true
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} theme="light">
        <div style={{ height: 64, margin: 16, display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold', color: '#1890ff' }}>{collapsed ? 'GV' : 'Giáo viên'}</div>
        <Menu theme="light" mode="inline" defaultSelectedKeys={[location.pathname]} onClick={({ key }) => navigate(key)}
          items={[
            { key: '/teacher', icon: <HomeOutlined />, label: 'Trang chủ' },
            { key: '/teacher/classes', icon: <ReadOutlined />, label: 'Lớp học của tôi' },
            { key: '/teacher/grading', icon: <SolutionOutlined />, label: 'Chấm bài' },
          ]}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 24px', background: colorBgContainer, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setCollapsed(!collapsed)} style={{ fontSize: '16px', width: 64, height: 64 }} />
          <Space size="large">
            <NotificationBell role="teacher" />

            {/* Dropdown menu với onClick handler */}
            <Dropdown 
              menu={{ 
                items: userMenuItems,
                onClick: handleMenuClick
              }}
              trigger={['click']}
              open={dropdownOpen}
              onOpenChange={setDropdownOpen}
            >
              <Space style={{ cursor: 'pointer' }}>
                <Avatar style={{ backgroundColor: '#1890ff' }} icon={<UserOutlined />} src={userInfo.avatar} />
                <span>{userInfo.name}</span>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: '0 16px' }}>
          <MyBreadcrumb />
          <div style={{ padding: 24, minHeight: 360, background: colorBgContainer, borderRadius: borderRadiusLG }}>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default TeacherLayout;