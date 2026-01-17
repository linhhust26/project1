import React, { useState, useEffect } from 'react';
import { Table, Radio, Button, DatePicker, Space, message, Card, Tag, Spin, Row, Col, Statistic, Modal, List, Divider } from 'antd';
import { SaveOutlined, EyeOutlined } from '@ant-design/icons';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import { attendanceAPI, classAPI, notificationAPI } from '../../utils/api';

const AttendanceTab = ({ classId }) => {
  const [selectedDate, setSelectedDate] = useState(null); // Không set mặc định, yêu cầu chọn ngày
  const [students, setStudents] = useState([]);
  const [savedStudents, setSavedStudents] = useState([]); // Lưu trạng thái đã lưu để so sánh
  const [loading, setLoading] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingStats, setLoadingStats] = useState(false);
  const [studentStats, setStudentStats] = useState({}); // { studentId: { absent: 0, late: 0 } }
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentDetail, setStudentDetail] = useState({ absentDates: [], lateDates: [] });
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Load danh sách sinh viên từ API
  useEffect(() => {
    if (classId) {
      loadStudents();
      loadStatistics(); // Load thống kê khi component mount
    }
  }, [classId]);

  // Load attendance data when date changes
  useEffect(() => {
    if (classId && students.length > 0 && selectedDate) {
      // Reset savedStudents khi thay đổi ngày để load lại từ đầu
      setSavedStudents([]);
      loadAttendance();
    } else if (selectedDate === null) {
      // Reset savedStudents khi bỏ chọn ngày
      setSavedStudents([]);
    }
  }, [classId, selectedDate, students.length]);

  const loadStudents = async () => {
    if (!classId) return;
    
    try {
      setLoadingStudents(true);
      const studentsData = await classAPI.getStudents(classId);
      console.log('🔵 AttendanceTab - Students data from API:', studentsData);
      
      // Chỉ set students nếu có dữ liệu từ API
      if (Array.isArray(studentsData) && studentsData.length > 0) {
        // Chuyển đổi sang format cho attendance với status mặc định là 'present'
        const studentsList = studentsData.map((sv, index) => ({
          key: index + 1,
          id: sv.mssv || sv.id,
          userId: sv.id, // User entity có field 'id', đây chính là userId để tạo thông báo
          name: sv.name,
          status: 'present'
        }));
        
        setStudents(studentsList);
      } else {
        // Nếu không có sinh viên, set rỗng
        console.log('🔵 AttendanceTab - No students found, setting empty array');
        setStudents([]);
      }
    } catch (error) {
      console.error('Error loading students:', error);
      message.error('Không thể tải danh sách sinh viên');
      setStudents([]); // Đảm bảo set rỗng nếu có lỗi
    } finally {
      setLoadingStudents(false);
    }
  };

  // Load thống kê điểm danh (số lần vắng và muộn) cho tất cả sinh viên
  const loadStatistics = async () => {
    if (!classId) return;
    
    try {
      setLoadingStats(true);
      const allAttendance = await attendanceAPI.getAllByClass(classId);
      console.log('🔵 AttendanceTab - All attendance records:', allAttendance);
      
      // Load danh sách students nếu chưa có để match
      let studentsList = students;
      if (studentsList.length === 0) {
        try {
          const studentsData = await classAPI.getStudents(classId);
          if (Array.isArray(studentsData) && studentsData.length > 0) {
            studentsList = studentsData.map((sv, index) => ({
              key: index + 1,
              id: sv.mssv || sv.id,
              userId: sv.id,
              name: sv.name,
            }));
          }
        } catch (e) {
          console.error('Error loading students for stats:', e);
        }
      }
      
      // Tính toán thống kê cho từng sinh viên
      const stats = {};
      
      allAttendance.forEach(attendance => {
        if (attendance.records && attendance.records !== 'null' && attendance.records !== '') {
          try {
            // Xử lý cả trường hợp records là string hoặc đã là object
            let records;
            if (typeof attendance.records === 'string') {
              // Thử parse, nếu fail thì có thể là format từ toString() của Java
              try {
                records = JSON.parse(attendance.records);
              } catch (parseError) {
                console.warn('⚠️ Failed to parse records as JSON, trying to fix format:', attendance.records);
                // Nếu là format từ Java toString() như [{key=1, id=20231111, ...}]
                // Thử convert sang JSON format
                try {
                  // Thay thế = thành : và thêm quotes cho keys
                  let fixed = attendance.records
                    .replace(/(\w+)=/g, '"$1":') // key= -> "key":
                    .replace(/:\s*([^,}\]]+)([,}\]])/g, ': "$1"$2') // : value, -> : "value",
                    .replace(/: "(\d+)"/g, ': $1') // : "123" -> : 123 (cho numbers)
                    .replace(/: "(true|false|null)"/g, ': $1'); // : "true" -> : true
                  
                  records = JSON.parse(fixed);
                  console.log('✅ Fixed and parsed records:', records);
                } catch (fixError) {
                  console.error('❌ Failed to fix format:', fixError);
                  return; // Skip record này
                }
              }
            } else {
              records = attendance.records;
            }
            
            console.log('🔵 AttendanceTab - Parsed records for stats:', records);
            
            if (Array.isArray(records)) {
              records.forEach(record => {
                // Ưu tiên dùng userId (ID từ database), sau đó mới dùng id/mssv
                // Convert sang string để đảm bảo match chính xác
                let studentId = null;
                
                // Thử tìm studentId từ record
                if (record.userId) {
                  studentId = String(record.userId);
                } else if (record.id) {
                  studentId = String(record.id);
                } else if (record.mssv) {
                  studentId = String(record.mssv);
                }
                
                // Nếu không có studentId từ record, thử tìm trong danh sách students
                if (!studentId && record.name && studentsList.length > 0) {
                  const matchedStudent = studentsList.find(s => 
                    s.name === record.name || 
                    (record.id && (s.id === record.id || s.id === record.mssv)) ||
                    (record.mssv && s.id === record.mssv)
                  );
                  if (matchedStudent) {
                    studentId = matchedStudent.userId ? String(matchedStudent.userId) : String(matchedStudent.id);
                    console.log(`🔵 Matched student by name/id: ${record.name} -> userId: ${studentId}`);
                  }
                }
                
                if (studentId && record.status && (record.status === 'absent' || record.status === 'late')) {
                  // Tạo key cho stats - dùng userId nếu có, không thì dùng id
                  const statsKey = studentId;
                  
                  if (!stats[statsKey]) {
                    stats[statsKey] = { absent: 0, late: 0 };
                  }
                  if (record.status === 'absent') {
                    stats[statsKey].absent++;
                    console.log(`✅ Incremented absent for ${statsKey}, now: ${stats[statsKey].absent}`);
                  } else if (record.status === 'late') {
                    stats[statsKey].late++;
                    console.log(`✅ Incremented late for ${statsKey}, now: ${stats[statsKey].late}`);
                  }
                } else {
                  console.warn('⚠️ Missing studentId or invalid status in record:', record);
                }
              });
            }
          } catch (e) {
            console.error('Error parsing attendance records:', e, 'records:', attendance.records);
          }
        }
      });
      
      console.log('🔵 AttendanceTab - Final calculated stats:', stats);
      console.log('🔵 Students list for matching:', studentsList.map(s => ({ userId: s.userId, id: s.id, name: s.name })));
      setStudentStats(stats);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadAttendance = async () => {
    if (!classId || students.length === 0 || !selectedDate) {
      console.log('🔵 AttendanceTab - Skipping loadAttendance: no classId, no students, or no date');
      return;
    }
    
    try {
      const dateStr = selectedDate.format('YYYY-MM-DD');
      console.log('🔵 AttendanceTab - Loading attendance for date:', dateStr);
      const data = await attendanceAPI.get(classId, dateStr);
      console.log('🔵 AttendanceTab - Attendance data:', data);
      
      if (data.records && data.records !== 'null' && data.records !== '') {
        try {
          // Xử lý cả trường hợp records là string hoặc đã là object
          let records;
          if (typeof data.records === 'string') {
            try {
              records = JSON.parse(data.records);
            } catch (parseError) {
              console.warn('⚠️ Failed to parse records as JSON, trying to fix format:', data.records);
              // Thử fix format từ toString()
              try {
                let fixed = data.records
                  .replace(/(\w+)=/g, '"$1":')
                  .replace(/:\s*([^,}\]]+)([,}\]])/g, ': "$1"$2')
                  .replace(/: "(\d+)"/g, ': $1')
                  .replace(/: "(true|false|null)"/g, ': $1');
                records = JSON.parse(fixed);
                console.log('✅ Fixed and parsed records:', records);
              } catch (fixError) {
                console.error('❌ Failed to fix format:', fixError);
                records = [];
              }
            }
          } else {
            records = data.records;
          }
          
          console.log('🔵 AttendanceTab - Parsed records:', records);
          console.log('🔵 Current students:', students.map(s => ({ name: s.name, userId: s.userId, id: s.id })));
          
          if (Array.isArray(records) && records.length > 0) {
            // Chỉ merge với sinh viên đã có trong danh sách (đã tham gia lớp)
            // Cải thiện logic match để đảm bảo chính xác
            const updatedStudents = students.map(sv => {
              const record = records.find(r => {
                // Convert tất cả sang string để so sánh chính xác
                const svUserId = sv.userId ? String(sv.userId) : null;
                const svId = sv.id ? String(sv.id) : null;
                const rUserId = r.userId ? String(r.userId) : null;
                const rId = r.id ? String(r.id) : null;
                const rMssv = r.mssv ? String(r.mssv) : null;
                
                // Ưu tiên match theo userId (chính xác nhất)
                if (svUserId && rUserId && svUserId === rUserId) {
                  console.log(`✅ Matched ${sv.name} by userId: ${svUserId}`);
                  return true;
                }
                // Match theo id (MSSV)
                if (svId && rId && svId === rId) {
                  console.log(`✅ Matched ${sv.name} by id: ${svId}`);
                  return true;
                }
                if (svId && rMssv && svId === rMssv) {
                  console.log(`✅ Matched ${sv.name} by id/mssv: ${svId}`);
                  return true;
                }
                // Match theo userId với id
                if (svUserId && rId && svUserId === rId) {
                  console.log(`✅ Matched ${sv.name} by userId/id: ${svUserId}`);
                  return true;
                }
                // Match theo name (ít chính xác nhất, chỉ dùng khi không có id)
                if (r.name && r.name === sv.name && !rUserId && !rId) {
                  console.log(`⚠️ Matched ${sv.name} by name only`);
                  return true;
                }
                return false;
              });
              
              if (record) {
                console.log(`✅ Found record for ${sv.name}: status = ${record.status}`);
                return { ...sv, status: record.status };
              } else {
                console.log(`⚠️ No record found for ${sv.name}, keeping default status: ${sv.status || 'present'}`);
                // Nếu không tìm thấy record, giữ nguyên status hiện tại hoặc set về 'present'
                return { ...sv, status: sv.status || 'present' };
              }
            });
            
            console.log('🔵 Updated students with attendance:', updatedStudents.map(s => ({ name: s.name, status: s.status })));
            setStudents(updatedStudents);
            
            // Lưu trạng thái đã load để so sánh (chỉ khi chưa có savedStudents)
            setSavedStudents(prev => {
              if (prev.length === 0) {
                const saved = JSON.parse(JSON.stringify(updatedStudents));
                console.log('🔵 Setting savedStudents from loadAttendance:', saved.map(s => ({ name: s.name, status: s.status })));
                return saved;
              }
              console.log('🔵 Keeping existing savedStudents, not overwriting');
              return prev; // Giữ nguyên nếu đã có (đã lưu rồi)
            });
          } else {
            // Nếu records là mảng rỗng, reset về 'present' cho tất cả
            console.log('🔵 AttendanceTab - Records array is empty, resetting to present');
            const updatedStudents = students.map(sv => ({ ...sv, status: 'present' }));
            setStudents(updatedStudents);
            // Nếu chưa có điểm danh, set savedStudents là mảng rỗng để có thể lưu
            setSavedStudents([]);
          }
        } catch (e) {
          console.error('Error parsing records:', e, 'data.records:', data.records);
        }
      } else {
        console.log('🔵 AttendanceTab - No attendance records found for this date');
        // Chỉ reset về 'present' nếu đây là lần đầu load (không phải sau khi lưu)
        // Để tránh reset sau khi lưu, ta kiểm tra xem students đã có status chưa
        const updatedStudents = students.map(sv => {
          // Nếu đã có status (không phải undefined), giữ nguyên
          return sv.status ? sv : { ...sv, status: 'present' };
        });
        setStudents(updatedStudents);
        // Chưa có điểm danh, set savedStudents là mảng rỗng
        setSavedStudents([]);
      }
    } catch (error) {
      console.error('Error loading attendance:', error);
      // Giữ danh sách sinh viên hiện tại, không thay đổi
    }
  };

  const handleStatusChange = (key, value) => {
    const updatedStudents = students.map((s) =>
      s.key === key ? { ...s, status: value } : s
    );
    setStudents(updatedStudents);
  };

  // Kiểm tra xem có thay đổi so với trạng thái đã lưu không
  const hasChanges = () => {
    // Nếu chưa có students, không có thay đổi
    if (students.length === 0) return false;
    
    // Nếu chưa lưu lần nào (savedStudents rỗng), kiểm tra xem có thay đổi so với mặc định (present) không
    if (savedStudents.length === 0) {
      const hasChange = students.some(s => s.status !== 'present');
      console.log('🔵 hasChanges (no saved):', hasChange);
      return hasChange;
    }
    
    // Nếu số lượng khác nhau, có thay đổi
    if (students.length !== savedStudents.length) {
      console.log('🔵 hasChanges (different length):', true);
      return true;
    }
    
    // So sánh theo userId hoặc id để đảm bảo chính xác
    const hasChange = students.some((student) => {
      const saved = savedStudents.find(s => 
        (s.userId && student.userId && s.userId === student.userId) ||
        (s.id && student.id && s.id === student.id) ||
        (s.key && student.key && s.key === student.key)
      );
      const changed = !saved || student.status !== saved.status;
      if (changed) {
        console.log('🔵 Found change:', { 
          student: { name: student.name, status: student.status, userId: student.userId, id: student.id },
          saved: saved ? { name: saved.name, status: saved.status, userId: saved.userId, id: saved.id } : null
        });
      }
      return changed;
    });
    
    console.log('🔵 hasChanges result:', hasChange, 'savedStudents count:', savedStudents.length, 'students count:', students.length);
    return hasChange;
  };

  // --- LOGIC MỚI: LƯU VÀ GỬI THÔNG BÁO ---
  const handleSave = async () => {
    if (!classId) {
      message.error('Không tìm thấy lớp học!');
      return;
    }

    if (!selectedDate) {
      message.warning('Vui lòng chọn ngày điểm danh trước khi lưu!');
      return;
    }

    message.loading({ content: 'Đang xử lý dữ liệu...', key: 'save' });
    setLoading(true);

    try {
      const dateStr = selectedDate.format('YYYY-MM-DD');
      
      console.log('🔵 Saving attendance:', { classId, dateStr, studentsCount: students.length });
      
      // Đảm bảo mỗi student record có đầy đủ thông tin để match lại sau này
      const studentsToSave = students.map(s => ({
        key: s.key,
        id: s.id,
        userId: s.userId, // Quan trọng: phải có userId để match lại
        mssv: s.id, // Thêm mssv để đảm bảo
        name: s.name,
        status: s.status
      }));
      
      console.log('🔵 Students to save:', studentsToSave);
      
      // Lưu vào backend
      const response = await attendanceAPI.save(classId, dateStr, studentsToSave);
      
      console.log('🔵 Save attendance response:', response);
      
      if (response.error) {
        const errorMsg = typeof response.error === 'string' 
          ? response.error 
          : JSON.stringify(response.error);
        console.error('❌ Error saving attendance:', errorMsg);
        message.error({ 
          content: `Lưu điểm danh thất bại: ${errorMsg}`, 
          duration: 5,
          key: 'save' 
        });
        return;
      }

      // 1. Lọc ra danh sách sinh viên bị Vắng hoặc Muộn
      const absentOrLateStudents = students.filter(s => s.status === 'absent' || s.status === 'late');

      // 2. Tạo thông báo qua API cho từng sinh viên
      let notificationCount = 0;
      for (const student of absentOrLateStudents) {
        try {
          const studentId = student.userId; // userId đã được set từ loadStudents
          if (!studentId) {
            console.warn('⚠️ No student ID found for student:', student);
            continue;
          }

          const title = student.status === 'absent' ? 'Cảnh báo vắng học' : 'Nhắc nhở đi muộn';
          const description = `Bạn bị đánh dấu ${student.status === 'absent' ? 'VẮNG' : 'MUỘN'} ngày ${selectedDate.format('DD/MM/YYYY')}.`;
          
          console.log('🔵 Creating notification for student:', { studentId, title, description });
          const result = await notificationAPI.create(studentId, title, description, 'student');
          if (!result.error) {
            console.log('✅ Notification created successfully:', result);
            notificationCount++;
          } else {
            console.error('❌ Error creating notification for student:', studentId, result.error);
          }
        } catch (error) {
          console.error('❌ Error creating notification:', error);
        }
      }

      message.success({ content: `Đã lưu điểm danh và gửi ${notificationCount} thông báo!`, key: 'save' });
      
      // Lưu trạng thái hiện tại như đã lưu (deep copy) - QUAN TRỌNG: Phải set trước khi reload
      const currentState = JSON.parse(JSON.stringify(students));
      setSavedStudents(currentState);
      console.log('🔵 Saved students state after save:', currentState.map(s => ({ name: s.name, status: s.status, userId: s.userId, id: s.id })));
      
      // Đợi một chút để backend xử lý xong, sau đó reload thống kê và attendance
      setTimeout(async () => {
        console.log('🔵 Reloading statistics after save...');
        // Reload statistics trước để cập nhật ngay
        await loadStatistics();
        // Sau đó reload attendance để đảm bảo đồng bộ
        // Lưu ý: loadAttendance có thể reset savedStudents, nên ta cần set lại sau khi load
        await loadAttendance();
        // Đảm bảo savedStudents vẫn giữ nguyên sau khi reload
        setSavedStudents(currentState);
        console.log('🔵 Statistics and attendance reloaded, savedStudents restored');
      }, 1500); // Tăng thời gian đợi để đảm bảo backend đã lưu xong
    } catch (error) {
      console.error('❌ Error saving attendance:', error);
      const errorMsg = error.message || 'Lưu điểm danh thất bại!';
      message.error({ 
        content: errorMsg, 
        duration: 5,
        key: 'save' 
      });
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { title: 'MSSV', dataIndex: 'id', key: 'id', width: 120 },
    { title: 'Họ và tên', dataIndex: 'name', key: 'name' },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_, record) => (
        <Radio.Group 
          value={record.status} 
          onChange={(e) => handleStatusChange(record.key, e.target.value)}
          disabled={!selectedDate}
        >
          <Radio value="present"><Tag color="success">Có mặt</Tag></Radio>
          <Radio value="late"><Tag color="warning">Muộn</Tag></Radio>
          <Radio value="absent"><Tag color="error">Vắng</Tag></Radio>
        </Radio.Group>
      ),
    },
  ];

  // Load chi tiết điểm danh cho một sinh viên (danh sách ngày vắng và muộn)
  const loadStudentDetail = async (student) => {
    if (!classId || !student) return;
    
    try {
      setLoadingDetail(true);
      setSelectedStudent(student);
      const allAttendance = await attendanceAPI.getAllByClass(classId);
      
      const absentDates = [];
      const lateDates = [];
      
      allAttendance.forEach(attendance => {
        if (attendance.records && attendance.records !== 'null' && attendance.records !== '') {
          try {
            let records;
            if (typeof attendance.records === 'string') {
              try {
                records = JSON.parse(attendance.records);
              } catch (e) {
                // Thử fix format từ toString()
                try {
                  let fixed = attendance.records
                    .replace(/(\w+)=/g, '"$1":')
                    .replace(/:\s*([^,}\]]+)([,}\]])/g, ': "$1"$2')
                    .replace(/: "(\d+)"/g, ': $1')
                    .replace(/: "(true|false|null)"/g, ': $1');
                  records = JSON.parse(fixed);
                } catch (fixError) {
                  return;
                }
              }
            } else {
              records = attendance.records;
            }
            
            if (Array.isArray(records)) {
              const record = records.find(r => {
                const studentId = student.userId || student.id;
                return (r.userId && String(r.userId) === String(studentId)) ||
                       (r.id && (String(r.id) === String(student.id) || String(r.id) === String(studentId))) ||
                       (r.mssv && String(r.mssv) === String(student.id)) ||
                       (r.name && r.name === student.name);
              });
              
              if (record) {
                const dateStr = attendance.date;
                if (record.status === 'absent') {
                  absentDates.push(dateStr);
                } else if (record.status === 'late') {
                  lateDates.push(dateStr);
                }
              }
            }
          } catch (e) {
            console.error('Error parsing attendance record:', e);
          }
        }
      });
      
      // Sắp xếp ngày theo thứ tự mới nhất trước
      absentDates.sort((a, b) => new Date(b) - new Date(a));
      lateDates.sort((a, b) => new Date(b) - new Date(a));
      
      setStudentDetail({ absentDates, lateDates });
      setDetailModalVisible(true);
    } catch (error) {
      console.error('Error loading student detail:', error);
      message.error('Không thể tải chi tiết điểm danh');
    } finally {
      setLoadingDetail(false);
    }
  };

  // Lấy thống kê cho một sinh viên
  const getStudentStats = (student) => {
    // Thử nhiều cách để match: userId, id, mssv
    // Convert sang string để match với key trong stats
    let studentId = student.userId 
      ? String(student.userId) 
      : (student.id ? String(student.id) : null);
    
    // Thử tìm stats với studentId
    let stats = studentStats[studentId] || null;
    
    // Nếu không tìm thấy với userId, thử với id
    if (!stats && student.id) {
      const idKey = String(student.id);
      stats = studentStats[idKey] || null;
      if (stats) {
        console.log(`🔵 Found stats by id key: ${idKey} for ${student.name}`);
      }
    }
    
    // Nếu vẫn không tìm thấy, thử tìm trong tất cả keys
    if (!stats) {
      const allKeys = Object.keys(studentStats);
      // Tìm key có chứa userId hoặc id của student
      const matchedKey = allKeys.find(key => {
        return key === String(student.userId) || 
               key === String(student.id) || 
               key === String(student.mssv);
      });
      if (matchedKey) {
        stats = studentStats[matchedKey];
        console.log(`🔵 Found stats by matched key: ${matchedKey} for ${student.name}`);
      }
    }
    
    const finalStats = stats || { absent: 0, late: 0 };
    
    // Debug log để kiểm tra
    if (studentId) {
      console.log(`🔵 getStudentStats for ${student.name} (userId: ${student.userId}, id: ${student.id}):`, finalStats, 'available keys:', Object.keys(studentStats));
    }
    
    return finalStats;
  };

  return (
    <div>
      {/* Header với DatePicker và Buttons */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={16} align="middle">
          <Col flex="auto">
            <Space>
              <span style={{ fontWeight: 600, fontSize: '16px' }}>Chọn ngày điểm danh:</span>
              <DatePicker 
                value={selectedDate} 
                onChange={(date) => setSelectedDate(date)} 
                format="DD/MM/YYYY" 
                allowClear={false}
                size="large"
                style={{ width: 200 }}
                placeholder="Chọn ngày tháng năm"
              />
            </Space>
          </Col>
          <Col>
            <Space>
              <Button 
                type="primary" 
                icon={<SaveOutlined />} 
                onClick={handleSave} 
                loading={loading}
                disabled={!selectedDate || !hasChanges()}
                size="large"
              >
                Lưu & Gửi thông báo
              </Button>
            </Space>
          </Col>
        </Row>
      </Card>

      {!selectedDate ? (
        // Khi chưa chọn ngày: Hiển thị thống kê điểm danh
        <Card title="Thống kê điểm danh" extra={loadingStats ? <Spin size="small" /> : null}>
          {loadingStudents ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" /> 
              <p style={{ marginTop: 10 }}>Đang tải danh sách sinh viên...</p>
            </div>
          ) : students.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
              <p style={{ fontSize: '16px', marginBottom: '10px' }}>Chưa có sinh viên nào trong lớp này.</p>
              <p style={{ fontSize: '14px' }}>Sinh viên cần tham gia lớp bằng mã tham gia do giáo viên cung cấp.</p>
            </div>
          ) : (
            <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
              {students.map((student, index) => {
                const stats = getStudentStats(student);
                return (
                  <Card 
                    key={student.key || index}
                    size="small" 
                    style={{ marginBottom: 12, border: '1px solid #f0f0f0' }}
                  >
                    <div style={{ marginBottom: 8 }}>
                      <strong>{student.name}</strong>
                      <div style={{ fontSize: '12px', color: '#999', marginTop: 4 }}>
                        MSSV: {student.id}
                      </div>
                    </div>
                    <Row gutter={16}>
                      <Col span={8}>
                        <Statistic
                          title="Số lần vắng"
                          value={stats.absent}
                          valueStyle={{ color: '#ff4d4f' }}
                        />
                      </Col>
                      <Col span={8}>
                        <Statistic
                          title="Số lần muộn"
                          value={stats.late}
                          valueStyle={{ color: '#faad14' }}
                        />
                      </Col>
                      <Col span={8} style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end' }}>
                        <Button 
                          type="link" 
                          icon={<EyeOutlined />}
                          onClick={() => loadStudentDetail(student)}
                          loading={loadingDetail && selectedStudent?.userId === student.userId}
                        >
                          Xem chi tiết
                        </Button>
                      </Col>
                    </Row>
                  </Card>
                );
              })}
            </div>
          )}
        </Card>
      ) : (
        // Khi đã chọn ngày: Hiển thị danh sách sinh viên để điểm danh
        <>
          {loadingStudents ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Spin size="large" /> 
              <p style={{ marginTop: 10 }}>Đang tải danh sách sinh viên...</p>
            </div>
          ) : students.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
              <p style={{ fontSize: '16px', marginBottom: '10px' }}>Chưa có sinh viên nào trong lớp này.</p>
              <p style={{ fontSize: '14px' }}>Sinh viên cần tham gia lớp bằng mã tham gia do giáo viên cung cấp.</p>
            </div>
          ) : (
            <Card title="Danh sách sinh viên" style={{ marginBottom: 16 }}>
              <Table 
                dataSource={students} 
                columns={columns} 
                pagination={false} 
                bordered
                size="middle"
                scroll={{ y: 500 }}
              />
              <Card style={{ marginTop: 16, background: '#f9f9f9' }} size="small">
                <Space size="large">
                  <span><b>Tổng số:</b> {students.length}</span>
                  <span style={{ color: '#52c41a' }}>
                    <b>Có mặt:</b> {students.filter(s => s.status === 'present').length}
                  </span>
                  <span style={{ color: '#faad14' }}>
                    <b>Muộn:</b> {students.filter(s => s.status === 'late').length}
                  </span>
                  <span style={{ color: '#ff4d4f' }}>
                    <b>Vắng:</b> {students.filter(s => s.status === 'absent').length}
                  </span>
                </Space>
              </Card>
            </Card>
          )}
        </>
      )}

      {/* Modal hiển thị chi tiết điểm danh */}
      <Modal
        title={
          selectedStudent ? (
            <div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{selectedStudent.name}</div>
              <div style={{ fontSize: '14px', color: '#999', marginTop: 4 }}>
                MSSV: {selectedStudent.id}
              </div>
            </div>
          ) : 'Chi tiết điểm danh'
        }
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false);
          setSelectedStudent(null);
          setStudentDetail({ absentDates: [], lateDates: [] });
        }}
        footer={[
          <Button key="close" onClick={() => {
            setDetailModalVisible(false);
            setSelectedStudent(null);
            setStudentDetail({ absentDates: [], lateDates: [] });
          }}>
            Đóng
          </Button>
        ]}
        width={600}
      >
        {loadingDetail ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" />
            <p style={{ marginTop: 10 }}>Đang tải chi tiết...</p>
          </div>
        ) : (
          <div>
            {/* Danh sách ngày vắng */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#ff4d4f', marginBottom: 12 }}>
                Số lần vắng: {studentDetail.absentDates.length}
              </div>
              {studentDetail.absentDates.length === 0 ? (
                <div style={{ color: '#999', fontStyle: 'italic', padding: '10px 0' }}>
                  Không có ngày vắng
                </div>
              ) : (
                <List
                  size="small"
                  bordered
                  dataSource={studentDetail.absentDates}
                  renderItem={(date) => (
                    <List.Item>
                      <Tag color="red">Vắng</Tag>
                      <span style={{ marginLeft: 8 }}>
                        {dayjs(date).format('DD/MM/YYYY')}
                      </span>
                    </List.Item>
                  )}
                />
              )}
            </div>

            <Divider />

            {/* Danh sách ngày muộn */}
            <div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#faad14', marginBottom: 12 }}>
                Số lần muộn: {studentDetail.lateDates.length}
              </div>
              {studentDetail.lateDates.length === 0 ? (
                <div style={{ color: '#999', fontStyle: 'italic', padding: '10px 0' }}>
                  Không có ngày muộn
                </div>
              ) : (
                <List
                  size="small"
                  bordered
                  dataSource={studentDetail.lateDates}
                  renderItem={(date) => (
                    <List.Item>
                      <Tag color="orange">Muộn</Tag>
                      <span style={{ marginLeft: 8 }}>
                        {dayjs(date).format('DD/MM/YYYY')}
                      </span>
                    </List.Item>
                  )}
                />
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AttendanceTab;