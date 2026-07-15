const express = require('express');
const router = express.Router();
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

router.get('/profile', protect, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user });
}));

router.put('/profile', protect, asyncHandler(async (req, res) => {
  const { name, college, branch, graduationYear, targetCompanies } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, college, branch, graduationYear, targetCompanies },
    { new: true, runValidators: true }
  );
  res.json({ success: true, data: user });
}));

module.exports = router;
