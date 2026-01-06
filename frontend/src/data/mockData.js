// src/data/mockData.js

export const MOCK_NOTIFICATIONS = [
  { id: 1, title: 'Bài tập sắp hết hạn', desc: 'Project 1 - Hạn nộp: 23:59 Hôm nay', read: false, time: '10 phút trước' },
  { id: 2, title: 'Điểm số mới', desc: 'GV. Tuấn vừa chấm bài "Lập trình Web"', read: false, time: '1 giờ trước' },
  { id: 3, title: 'Thông báo lớp học', desc: 'Ngày mai lớp IT3040 nghỉ học', read: true, time: '1 ngày trước' },
];

export const MOCK_CLASSES = [
  { id: 1, name: 'Project 1 - Nhóm 01', teacher: 'Thầy Tuấn', progress: 80, status: 'Đang học' },
  { id: 2, name: 'Tín hiệu hệ thống', teacher: 'Cô Lan', progress: 30, status: 'Đang học' },
  { id: 3, name: 'Triết học Mác - Lênin', teacher: 'Thầy Hùng', progress: 100, status: 'Hoàn thành' },
];

export const MOCK_ACTIVITIES = [
  { color: 'green', children: 'Đã nộp bài tập "Cấu trúc dữ liệu" (Sớm 2 giờ)' },
  { color: 'blue', children: 'Tham gia lớp "Project 1"' },
  { color: 'red', children: 'GV. Phạm Mạnh Tuấn đã đăng thông báo mới' },
  { color: 'gray', children: 'Đăng nhập hệ thống thành công' },
];