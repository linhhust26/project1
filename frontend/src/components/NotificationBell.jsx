import React, { useState, useEffect } from 'react';
import { Popover, Badge, Button, List, Typography, Spin } from 'antd';
import { BellOutlined, WarningOutlined, InfoCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { notificationAPI } from '../utils/api';
import { formatRelativeTime } from '../utils/dateUtils';

const { Text } = Typography;

const NotificationBell = ({ role }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Lấy userInfo từ localStorage
  const getUserInfo = () => {
    try {
      const userInfoStr = localStorage.getItem('user_info');
      return userInfoStr ? JSON.parse(userInfoStr) : null;
    } catch (error) {
      console.error('Error parsing userInfo:', error);
      return null;
    }
  };

  // --- HÀM LOAD THÔNG BÁO TỪ API ---
  const loadNotifications = async () => {
    const userInfo = getUserInfo();
    if (!userInfo || !userInfo.id) {
      console.warn('⚠️ No user info found');
      setNotifications([]);
      return;
    }

    setLoading(true);
    try {
      const data = await notificationAPI.getByUser(userInfo.id);
      console.log('🔵 Loaded notifications:', data);
      
      // Chuyển đổi dữ liệu từ API sang format hiển thị
      const formattedNotifications = data.map(notif => ({
        id: notif.id,
        title: notif.title,
        desc: notif.description || '',
        read: notif.read || false,
        createdAt: notif.createdAt,
        role: notif.role || 'all'
      }));
      
      setNotifications(formattedNotifications);
    } catch (error) {
      console.error('❌ Error loading notifications:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    // Auto-refresh mỗi 30 giây để cập nhật thời gian thực
    const interval = setInterval(() => {
      loadNotifications();
    }, 30000);

    return () => clearInterval(interval);
  }, [role]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAsRead = async (id) => {
    // Cập nhật UI ngay lập tức
    const updatedList = notifications.map(item => item.id === id ? { ...item, read: true } : item);
    setNotifications(updatedList);

    // Gọi API để đánh dấu đã đọc
    try {
      await notificationAPI.markAsRead(id);
    } catch (error) {
      console.error('❌ Error marking as read:', error);
      // Nếu lỗi, revert lại state
      setNotifications(notifications);
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    navigate(`/${role}/notifications`);
  };

  const getIcon = (title) => {
      if (title.includes('vắng') || title.includes('Vắng')) return <WarningOutlined style={{ color: 'red' }} />;
      if (title.includes('Muộn') || title.includes('muộn')) return <InfoCircleOutlined style={{ color: 'orange' }} />;
      return <BellOutlined style={{ color: '#1890ff' }} />;
  };

  const content = (
    <div style={{ width: 320 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #f0f0f0' }}>
          <Text strong>Thông báo</Text>
          {unreadCount > 0 && <Text type="secondary" style={{fontSize: 12}}>({unreadCount} chưa đọc)</Text>}
      </div>
      {loading ? (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <Spin />
        </div>
      ) : (
        <List
          dataSource={notifications}
          renderItem={(item) => (
            <List.Item
              onClick={() => handleMarkAsRead(item.id)}
              style={{
                  padding: '12px 15px', cursor: 'pointer', transition: 'all 0.3s',
                  background: item.read ? 'white' : '#e6f7ff',
                  borderLeft: item.read ? 'none' : '3px solid #1890ff'
              }}
            >
              <List.Item.Meta
                avatar={getIcon(item.title)}
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: item.read ? 'normal' : 'bold', fontSize: 13 }}>{item.title}</span>
                    <span style={{ fontSize: 10, color: '#999' }}>{item.createdAt ? formatRelativeTime(item.createdAt) : ''}</span>
                  </div>
                }
                description={<div style={{ fontSize: 12, color: item.read ? '#666' : '#000' }}>{item.desc}</div>}
              />
            </List.Item>
          )}
          style={{ maxHeight: 350, overflowY: 'auto' }}
          locale={{ emptyText: 'Không có thông báo mới' }}
        />
      )}
      <Button type="link" block onClick={handleViewAll} style={{ borderTop: '1px solid #f0f0f0', marginTop: 0 }}>Xem tất cả</Button>
    </div>
  );

  return (
    <Popover content={content} trigger="click" open={open} onOpenChange={setOpen} placement="bottomRight" styles={{ body: { padding: 0 } }}>
      <Badge count={unreadCount} style={{ cursor: 'pointer' }}>
        <Button type="text" icon={<BellOutlined style={{ fontSize: 20 }} />} />
      </Badge>
    </Popover>
  );
};

export default NotificationBell;