# Hướng dẫn cấu hình Email để gửi mật khẩu mới

## Bước 1: Tạo App Password cho Gmail

1. Đăng nhập vào tài khoản Gmail của bạn
2. Truy cập: https://myaccount.google.com/apppasswords
3. Chọn "Mail" và "Other (Custom name)"
4. Nhập tên: "HUST Classroom"
5. Nhấn "Generate"
6. Copy mật khẩu ứng dụng (16 ký tự, không có khoảng trắng)

## Bước 2: Cấu hình trong application.properties

Mở file: `src/main/resources/application.properties`

Cập nhật các dòng sau:

```properties
# Email Configuration (Gmail SMTP)
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com  # Thay bằng email Gmail của bạn
spring.mail.password=your-app-password     # Thay bằng App Password đã tạo ở Bước 1
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
spring.mail.properties.mail.smtp.connectiontimeout=5000
spring.mail.properties.mail.smtp.timeout=5000
spring.mail.properties.mail.smtp.writetimeout=5000
```

**Ví dụ:**
```properties
spring.mail.username=quanglinh222605@gmail.com
spring.mail.password=abcd efgh ijkl mnop  # App Password (16 ký tự, có thể có khoảng trắng)
```

## Bước 3: Restart Backend Server

Sau khi cấu hình xong, restart backend server:

```bash
cd /Users/quanglinh/Desktop/backend
mvn spring-boot:run
```

## Lưu ý:

- **App Password** khác với mật khẩu Gmail thông thường
- Nếu không cấu hình email, hệ thống sẽ log mật khẩu mới ra console (terminal backend)
- Để test, có thể dùng email test như Mailtrap hoặc SendGrid

## Alternative: Sử dụng email service khác

Nếu không muốn dùng Gmail, có thể cấu hình với:
- **SendGrid**: `smtp.sendgrid.net`, port 587
- **Mailgun**: `smtp.mailgun.org`, port 587
- **Outlook**: `smtp-mail.outlook.com`, port 587


