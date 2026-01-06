#!/bin/bash

# Script tạo database cho HUST Classroom Backend
# Password: 2232005 (từ application.properties)

echo "🔵 Đang tạo database classroom_db..."

# Tạo database
PGPASSWORD=2232005 psql -U postgres -c "CREATE DATABASE classroom_db;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Database classroom_db đã được tạo thành công!"
    echo ""
    echo "📝 Bạn có thể chạy backend ngay bây giờ:"
    echo "   cd backend"
    echo "   mvn spring-boot:run"
    echo ""
    echo "💡 Lưu ý: Spring Boot sẽ tự động tạo các bảng khi khởi động (ddl-auto=update)"
elif [ $? -eq 2 ]; then
    echo "⚠️  Database classroom_db đã tồn tại!"
    echo "✅ Bạn có thể chạy backend ngay bây giờ"
else
    echo "❌ Lỗi khi tạo database!"
    echo ""
    echo "🔧 Hãy thử tạo thủ công:"
    echo "   psql -U postgres"
    echo "   CREATE DATABASE classroom_db;"
    echo "   \\q"
fi



