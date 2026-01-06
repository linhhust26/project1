#!/bin/bash

# Script để tạo tài khoản Admin, Teacher và Student mặc định
# Database: classroom_db
# User: postgres
# Password: 2232005

echo "🔵 Đang tạo tài khoản mặc định..."

PGPASSWORD=2232005 psql -U postgres -d classroom_db << EOF

-- Tạo Admin
INSERT INTO users (name, email, password, role)
VALUES ('Admin HUST', 'admin@hust.edu.vn', 'admin123', 'Admin')
ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password;

-- Tạo Teacher
INSERT INTO users (name, email, password, role)
VALUES ('Giáo viên Test', 'teacher@hust.edu.vn', 'teacher123', 'Teacher')
ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password;

-- Tạo Student
INSERT INTO users (name, email, password, role, mssv)
VALUES ('Sinh viên Test', 'student@hust.edu.vn', 'student123', 'Student', '20236041')
ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password;

-- Hiển thị danh sách users
SELECT id, name, email, role FROM users ORDER BY id;

EOF

echo ""
echo "✅ Hoàn tất! Bạn có thể đăng nhập với:"
echo "   Admin:   admin@hust.edu.vn / admin123"
echo "   Teacher: teacher@hust.edu.vn / teacher123"
echo "   Student: student@hust.edu.vn / student123"

