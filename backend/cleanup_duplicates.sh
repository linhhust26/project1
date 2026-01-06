#!/bin/bash

# Script để xóa các submission trùng lặp
# Sử dụng: ./cleanup_duplicates.sh

echo "🔵 Đang xóa các bài nộp trùng lặp..."

# Gọi API cleanup
curl -X DELETE http://localhost:5000/api/grading/cleanup-duplicates \
  -H "Content-Type: application/json" \
  -w "\n"

echo ""
echo "✅ Hoàn tất!"


