const express = require('express');
const router = express.Router();
const User = require('../models/User');

// --- ĐĂNG KÝ ---
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, mssv } = req.body;

    // Kiểm tra xem email đã tồn tại chưa
    const exists = await User.findOne({ where: { email } });
    if (exists) {
        return res.status(400).json("Email này đã được sử dụng!");
    }

    // Tạo user mới
    const newUser = await User.create({ name, email, password, role, mssv });
    res.status(200).json(newUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- ĐĂNG NHẬP ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Tìm user theo email
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json("Không tìm thấy người dùng!");

    // 2. So sánh mật khẩu (Đây là so sánh thô, thực tế nên mã hóa)
    if (user.password !== password) {
      return res.status(400).json("Sai mật khẩu!");
    }

    // 3. Trả về thông tin (Bỏ password ra khỏi kết quả trả về)
    const userData = user.toJSON();
    delete userData.password;

    res.status(200).json(userData);
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;