# HUST Classroom Backend

Backend API cho hệ thống quản lý lớp học HUST, được xây dựng bằng Java Spring Boot.

## Công nghệ sử dụng

- **Java 17**
- **Spring Boot 3.2.0**
- **PostgreSQL** (Database)
- **Spring Data JPA** (ORM)
- **Lombok** (Giảm boilerplate code)
- **JWT** (JSON Web Token cho authentication)
- **Maven** (Build tool)

## Cấu trúc dự án

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/hust/classroom/
│   │   │   ├── controller/     # REST Controllers
│   │   │   ├── service/        # Business Logic
│   │   │   ├── repository/     # Data Access Layer
│   │   │   ├── entity/         # JPA Entities
│   │   │   ├── dto/            # Data Transfer Objects
│   │   │   ├── config/         # Configuration classes
│   │   │   └── exception/      # Exception handlers
│   │   └── resources/
│   │       ├── application.properties  # Application config
│   │       └── schema.sql              # Database schema
│   └── test/
└── pom.xml
```

## Yêu cầu hệ thống

1. **Java 17** hoặc cao hơn
2. **Maven 3.6+**
3. **PostgreSQL 12+**
4. **IDE** (IntelliJ IDEA, Eclipse, VS Code)

## Cài đặt và chạy

### 1. Tạo Database

```sql
CREATE DATABASE classroom_db;
```

### 2. Cấu hình Database

Chỉnh sửa file `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/classroom_db
spring.datasource.username=your_username
spring.datasource.password=your_password
```

### 3. Chạy schema.sql (Tùy chọn)

Nếu muốn tạo bảng thủ công, chạy file `src/main/resources/schema.sql` trong PostgreSQL.

**Lưu ý:** Spring Boot sẽ tự động tạo bảng nếu `spring.jpa.hibernate.ddl-auto=update` (đã được cấu hình).

### 4. Build và chạy ứng dụng

```bash
# Build project
mvn clean install

# Chạy ứng dụng
mvn spring-boot:run
```

Hoặc chạy trực tiếp từ IDE:
- Mở file `ClassroomApplication.java`
- Click Run hoặc Debug

### 5. Kiểm tra

Ứng dụng sẽ chạy tại: `http://localhost:5000`

API Base URL: `http://localhost:5000/api`

## API Endpoints

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/register` - Đăng ký

### Users
- `GET /api/users` - Lấy danh sách users
- `GET /api/users/{id}` - Lấy user theo ID
- `POST /api/users` - Tạo user mới
- `PUT /api/users/{id}` - Cập nhật user
- `DELETE /api/users/{id}` - Xóa user

### Classes
- `GET /api/classes` - Lấy danh sách lớp học
- `GET /api/classes/{id}` - Lấy lớp học theo ID
- `POST /api/classes` - Tạo lớp học mới
- `PUT /api/classes/{id}` - Cập nhật lớp học
- `DELETE /api/classes/{id}` - Xóa lớp học
- `POST /api/classes/enroll` - Sinh viên tham gia lớp
- `GET /api/classes/{id}/students` - Lấy danh sách sinh viên trong lớp
- `POST /api/classes/{id}/add-student` - Thêm sinh viên vào lớp

### Attendance
- `GET /api/attendance?classId={id}&date={date}` - Lấy điểm danh
- `GET /api/attendance/class/{classId}` - Lấy tất cả điểm danh của lớp
- `POST /api/attendance` - Lưu điểm danh

### Grading
- `GET /api/grading?teacherId={id}&classId={id}` - Lấy danh sách bài nộp
- `POST /api/grading` - Tạo bài nộp mới
- `PUT /api/grading/{submissionId}/grade` - Chấm điểm bài nộp

## CORS Configuration

Backend đã được cấu hình CORS để cho phép các frontend sau truy cập:
- `http://localhost:3000`
- `http://localhost:5173`
- `http://localhost:5174`

## JWT Authentication

JWT token được tạo khi đăng nhập/đăng ký và cần được gửi kèm trong header:

```
Authorization: Bearer <token>
```

## Lưu ý

1. **Mật khẩu:** Hiện tại mật khẩu được lưu dạng plain text. Trong production, nên sử dụng BCrypt để hash password.

2. **JWT Secret:** Nên thay đổi JWT secret trong `application.properties` cho production.

3. **Database:** Đảm bảo PostgreSQL đang chạy trước khi start ứng dụng.

## Troubleshooting

### Lỗi kết nối Database
- Kiểm tra PostgreSQL đã chạy chưa
- Kiểm tra username/password trong `application.properties`
- Kiểm tra database `classroom_db` đã được tạo chưa

### Lỗi Port đã được sử dụng
- Thay đổi `server.port` trong `application.properties`
- Hoặc dừng ứng dụng đang chạy trên port 5000

### Lỗi CORS
- Kiểm tra frontend đang chạy trên port nào
- Thêm port đó vào `CorsConfig.java` nếu cần

## Tác giả

HUST Classroom Management System - Backend API



