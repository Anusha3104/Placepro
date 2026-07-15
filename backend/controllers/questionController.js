const asyncHandler = require('express-async-handler');
const Question = require('../models/Question');

// @desc    Get questions (with optional filters)
// @route   GET /api/questions
const getQuestions = asyncHandler(async (req, res) => {
  const { type, category, difficulty, limit = 20 } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (category) filter.category = category;
  if (difficulty) filter.difficulty = difficulty;

  const questions = await Question.find(filter).limit(Number(limit));
  res.json({ success: true, count: questions.length, data: questions });
});

// @desc    Get random questions for test
// @route   GET /api/questions/random
const getRandomQuestions = asyncHandler(async (req, res) => {
  const { type, count = 20 } = req.query;
  const filter = {};
  if (type) filter.type = type;

  const questions = await Question.aggregate([
    { $match: filter },
    { $sample: { size: Number(count) } },
  ]);
  res.json({ success: true, data: questions });
});

// @desc    Create question
// @route   POST /api/questions
const createQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create(req.body);
  res.status(201).json({ success: true, data: question });
});

// @desc    Update question
// @route   PUT /api/questions/:id
const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
    new: true, runValidators: true,
  });
  if (!question) { res.status(404); throw new Error('Question not found'); }
  res.json({ success: true, data: question });
});

// @desc    Delete question
// @route   DELETE /api/questions/:id
const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);
  if (!question) { res.status(404); throw new Error('Question not found'); }
  res.json({ success: true, message: 'Question deleted' });
});

// @desc    Get questions by type (for test)
// @route   GET /api/questions/test/:type
const getTestQuestions = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const { count = 15 } = req.query;

  const questions = await Question.aggregate([
    { $match: { type } },
    { $sample: { size: Number(count) } },
  ]);
  // Strip correct answers for student view
  const sanitized = questions.map(q => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options,
    category: q.category,
    difficulty: q.difficulty,
    type: q.type,
  }));
  res.json({ success: true, data: sanitized });
});

module.exports = { getQuestions, getRandomQuestions, createQuestion, updateQuestion, deleteQuestion, getTestQuestions };
