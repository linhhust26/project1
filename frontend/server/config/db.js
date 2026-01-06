const { Sequelize } = require('sequelize');
require('dotenv').config();

// Khởi tạo kết nối Sequelize với PostgreSQL
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false, // Tắt log SQL cho đỡ rối mắt
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Đã kết nối thành công tới PostgreSQL!');
  } catch (error) {
    console.error('❌ Không thể kết nối Database:', error);
  }
};

module.exports = { sequelize, connectDB };