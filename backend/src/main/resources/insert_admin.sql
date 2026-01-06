-- Script để tạo tài khoản Admin mặc định
-- Mật khẩu: admin123 (chưa hash, cần hash trong production)

-- Xóa admin cũ nếu có (tùy chọn)
-- DELETE FROM users WHERE email = 'admin@hust.edu.vn';

-- Tạo admin mặc định
INSERT INTO users (name, email, password, role, created_at)
VALUES ('Admin HUST', 'admin@hust.edu.vn', 'admin123', 'Admin', CURRENT_TIMESTAMP)
ON CONFLICT (email) DO NOTHING;

-- Hoặc tạo admin khác
-- INSERT INTO users (name, email, password, role, created_at)
-- VALUES ('Quản trị viên', 'admin@sis.hust.edu.vn', 'admin123', 'Admin', CURRENT_TIMESTAMP)
-- ON CONFLICT (email) DO NOTHING;


