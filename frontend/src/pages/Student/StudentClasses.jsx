import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Input, Modal, message, Progress, Tag } from 'antd';
import { ArrowRightOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { classAPI } from '../../utils/api';

const StudentClasses = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
      console.log('🔵 Loading classes for student:', userInfo.id);
      
      if (!userInfo.id) {
        console.error('❌ No user ID found');
        message.error('Không tìm thấy thông tin người dùng! Vui lòng đăng nhập lại.');
        return;
      }
      
      const data = await classAPI.getAll(userInfo.id, 'Student');
      console.log('🔵 Classes loaded:', data);
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('❌ Error loading classes:', error);
      message.error('Không thể tải danh sách lớp học');
      setClasses([]);
    }
  };

  const handleJoinClass = async () => {
    if (!joinCode) return message.error('Vui lòng nhập mã lớp!');

    try {
      const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
      
      if (!userInfo.id) {
        message.error('Không tìm thấy thông tin người dùng! Vui lòng đăng nhập lại.');
        return;
      }
      
      console.log('🔵 Joining class with code:', joinCode);
      const response = await classAPI.enroll(userInfo.id, joinCode);
      
      console.log('🔵 Join class response:', response);
      
      if (response.error) {
        const errorMsg = typeof response.error === 'string' 
          ? response.error 
          : JSON.stringify(response.error);
        message.error(errorMsg);
        return;
      }
      
      const className = response.class?.tenLop || response.class?.name || 'Thành công';
      message.success(`Đã tham gia lớp học: ${className}`);
      setIsModalOpen(false);
      setJoinCode('');
      
      // Reload danh sách lớp
      setTimeout(() => {
        loadClasses();
      }, 500);
    } catch (error) {
      console.error('❌ Error joining class:', error);
      message.error('Tham gia lớp học thất bại: ' + (error.message || 'Lỗi không xác định'));
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2>🎓 Lớp học của tôi</h2>
        <Button type="primary" style={{ backgroundColor: '#52c41a' }} icon={<PlusCircleOutlined />} onClick={() => setIsModalOpen(true)}>
            Tham gia lớp mới
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        {classes.map((cls) => (
          <Col xs={24} sm={12} md={8} key={cls.classID || cls.id}>
            <Card
              hoverable
              title={cls.tenLop || cls.name}
              extra={
                <Button type="link" onClick={() => navigate(`/student/class/${cls.classID || cls.id}`)}>
                  Vào học <ArrowRightOutlined />
                </Button>
              }
            >
              <p>Mã lớp: <b>{cls.maThamGia || cls.code || 'Không có'}</b></p>
              {cls.moTa && <p>Mô tả: {cls.moTa}</p>}
            </Card>
          </Col>
        ))}
      </Row>

      {/* Modal Nhập mã lớp */}
      <Modal title="Tham gia lớp học" open={isModalOpen} onOk={handleJoinClass} onCancel={() => setIsModalOpen(false)}>
        <p>Vui lòng nhập mã tham gia do giảng viên cung cấp:</p>
        <Input
            placeholder="Ví dụ: HUST_PRJ1"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default StudentClasses;