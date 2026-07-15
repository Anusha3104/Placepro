// testRoutes.js
const express = require('express');
const router = express.Router();
const Test = require('../models/Test');
const asyncHandler = require('express-async-handler');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/', protect, asyncHandler(async (req, res) => {
  const tests = await Test.find().populate('questions', 'questionText category difficulty');
  res.json({ success: true, data: tests });
}));
router.post('/', protect, adminOnly, asyncHandler(async (req, res) => {
  const test = await Test.create(req.body);
  res.status(201).json({ success: true, data: test });
}));

module.exports = router;
