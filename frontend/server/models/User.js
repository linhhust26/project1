const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('student', 'teacher', 'admin'), defaultValue: 'student' },
  mssv: { type: DataTypes.STRING, allowNull: true }, // Chỉ dành cho SV
  avatar: { type: DataTypes.STRING, allowNull: true }
});

module.exports = User;