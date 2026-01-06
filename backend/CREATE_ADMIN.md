# Hướng dẫn tạo tài khoản Admin

## Cách 1: Tạo qua SQL (Nhanh nhất)

### Bước 1: Kết nối database
```bash
psql -U postgres -d classroom_db
```

### Bước 2: Chạy lệnh SQL
```sql
-- Tạo Admin
INSERT INTO users (name, email, password, role, created_at)
VALUES ('Admin HUST', 'admin@hust.edu.vn', 'admin123', 'Admin', CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

-- Tạo Teacher (nếu cần)
INSERT INTO users (name, email, password, role, created_at)
VALUES ('Giáo viên Test', 'teacher@hust.edu.vn', 'teacher123', 'Teacher', CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

-- Tạo Student (nếu cần)
INSERT INTO users (name, email, password, role, mssv, created_at)
VALUES ('Sinh viên Test', 'student@hust.edu.vn', 'student123', 'Student', '20236041', CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;
```

### Bước 3: Đăng nhập
- **Admin**: admin@hust.edu.vn / admin123
- **Teacher**: teacher@hust.edu.vn / teacher123
- **Student**: student@hust.edu.vn / student123

## Cách 2: Tạo qua Register Page (Chỉ Student và Teacher)

1. Vào trang đăng ký: http://localhost:5173/register
2. Chọn tab "Sinh viên" hoặc "Giáo viên"
3. Điền thông tin và đăng ký

**Lưu ý**: RegisterPage không cho phép đăng ký Admin, phải tạo qua SQL.

## Cách 3: Tạo Admin sau khi đã có Admin khác

1. Đăng nhập bằng admin hiện có
2. Vào trang "Quản lý Tài khoản" (/admin/users)
3. Click "Thêm Người dùng"
4. Chọn role "Quản trị viên (Admin)"
5. Điền thông tin và tạo


