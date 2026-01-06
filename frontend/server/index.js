const express = require('express');
const cors = require('cors');
const { connectDB, sequelize } = require('./config/db');
require('dotenv').config();

const app = express();

// Middleware xử lý JSON và cho phép Frontend gọi API
app.use(express.json());
app.use(cors());

// Kết nối Database PostgreSQL
connectDB();

// Đồng bộ các Model (Tạo bảng nếu chưa có)
sequelize.sync({ alter: true }).then(() => {
    console.log("✅ Đã đồng bộ các bảng trong PostgreSQL");
});

// Routes (Đường dẫn API)
app.use('/api/auth', require('./routes/auth'));

// Chạy Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server chạy tại port ${PORT}`));