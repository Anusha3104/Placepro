const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Result = require('../models/Result');
const Question = require('../models/Question');
const Company = require('../models/Company');

// @desc    Get all users
// @route   GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ role: 'student' }).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, data: users });
});

// @desc    Get admin analytics
// @route   GET /api/admin/analytics
const getAdminAnalytics = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: 'student' });
  const totalQuestions = await Question.countDocuments();
  const totalResults = await Result.countDocuments();
  const totalCompanies = await Company.countDocuments();

  const recentUsers = await User.find({ role: 'student' }).sort({ createdAt: -1 }).limit(5);
  const questionsByType = await Question.aggregate([
    { $group: { _id: '$type', count: { $sum: 1 } } }
  ]);
  const questionsByDifficulty = await Question.aggregate([
    { $group: { _id: '$difficulty', count: { $sum: 1 } } }
  ]);

  res.json({
    success: true,
    data: {
      totalUsers, totalQuestions, totalResults, totalCompanies,
      recentUsers, questionsByType, questionsByDifficulty,
    },
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'User deleted' });
});

module.exports = { getAllUsers, getAdminAnalytics, deleteUser };
