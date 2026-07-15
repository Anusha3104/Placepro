const asyncHandler = require('express-async-handler');
const Result = require('../models/Result');
const Question = require('../models/Question');
const Progress = require('../models/Progress');
const Company = require('../models/Company');

// Helper: Calculate topic scores from answers
const calcTopicScores = async (answers) => {
  const topicMap = {};
  for (const ans of answers) {
    const q = await Question.findById(ans.questionId);
    if (!q) continue;
    const topic = q.category;
    if (!topicMap[topic]) topicMap[topic] = { correct: 0, total: 0 };
    topicMap[topic].total++;
    if (ans.isCorrect) topicMap[topic].correct++;
  }
  const scores = {};
  for (const [topic, data] of Object.entries(topicMap)) {
    scores[topic] = Math.round((data.correct / data.total) * 100);
  }
  return scores;
};

// Helper: Detect strengths/weaknesses
const detectWeaknesses = (topicScores) => {
  const strengths = [];
  const weaknesses = [];
  for (const [topic, score] of Object.entries(topicScores)) {
    if (score >= 70) strengths.push(topic);
    else weaknesses.push(topic);
  }
  return { strengths, weaknesses };
};

// @desc    Submit test result
// @route   POST /api/results
const submitResult = asyncHandler(async (req, res) => {
  const { testType, answers, timeTaken, companyName, hrAnswers } = req.body;

  // Grade answers
  let correct = 0;
  const gradedAnswers = [];

  for (const ans of answers || []) {
    const q = await Question.findById(ans.questionId);
    if (!q) continue;
    const isCorrect = q.correctAnswer === ans.selectedAnswer;
    if (isCorrect) correct++;
    gradedAnswers.push({ questionId: ans.questionId, selectedAnswer: ans.selectedAnswer, isCorrect });
  }

  const totalQ = gradedAnswers.length || 1;
  const scorePercent = Math.round((correct / totalQ) * 100);
  const topicScores = await calcTopicScores(gradedAnswers);
  const { strengths, weaknesses } = detectWeaknesses(topicScores);

  let aptitudeScore = 0, codingScore = 0, coreScore = 0;
  if (testType === 'aptitude') aptitudeScore = scorePercent;
  else if (testType === 'technical') codingScore = scorePercent;
  else if (testType === 'core') coreScore = scorePercent;

  // Compute readiness if companyName provided
  let readinessScore = 0;
  if (companyName) {
    const company = await Company.findOne({ companyName });
    if (company) {
      readinessScore = Math.round(
        (aptitudeScore * company.aptitudeWeight / 100) +
        (codingScore * company.codingWeight / 100) +
        (coreScore * company.coreWeight / 100)
      );
    }
  }

  const result = await Result.create({
    userId: req.user._id,
    testType,
    aptitudeScore,
    codingScore,
    coreScore,
    readinessScore,
    companyName,
    strengths,
    weaknesses,
    topicScores,
    totalQuestions: totalQ,
    correctAnswers: correct,
    timeTaken,
    answers: gradedAnswers,
    hrAnswers: hrAnswers || [],
  });

  // Update progress per topic
  for (const [topic, score] of Object.entries(topicScores)) {
    await Progress.findOneAndUpdate(
      { userId: req.user._id, topic },
      {
        $inc: { completedQuestions: 1, totalQuestions: 1 },
        $set: { accuracy: score, lastAttempted: new Date() },
      },
      { upsert: true, new: true }
    );
  }

  res.status(201).json({
    success: true,
    data: {
      ...result.toObject(),
      scorePercent,
      correct,
      totalQ,
      topicScores,
      strengths,
      weaknesses,
    },
  });
});

// @desc    Get user results
// @route   GET /api/results
const getUserResults = asyncHandler(async (req, res) => {
  const results = await Result.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: results });
});

// @desc    Get single result
// @route   GET /api/results/:id
const getResult = asyncHandler(async (req, res) => {
  const result = await Result.findOne({ _id: req.params.id, userId: req.user._id })
    .populate('answers.questionId');
  if (!result) { res.status(404); throw new Error('Result not found'); }
  res.json({ success: true, data: result });
});

// @desc    Generate personalized roadmap
// @route   GET /api/results/roadmap
const getRoadmap = asyncHandler(async (req, res) => {
  const results = await Result.find({ userId: req.user._id }).sort({ createdAt: -1 });

  const topicAccMap = {};
  for (const r of results) {
    if (r.topicScores) {
      for (const [topic, score] of r.topicScores.entries()) {
        if (!topicAccMap[topic]) topicAccMap[topic] = [];
        topicAccMap[topic].push(score);
      }
    }
  }

  const avgScores = {};
  for (const [topic, scores] of Object.entries(topicAccMap)) {
    avgScores[topic] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  const allTopics = [
    'Arrays', 'Strings', 'Linked Lists', 'Stack', 'Queue', 'Trees', 'Graphs', 'Dynamic Programming',
    'DBMS', 'Operating Systems', 'Computer Networks', 'OOPs', 'SQL',
    'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability',
  ];

  const weakTopics = allTopics.filter(t => !avgScores[t] || avgScores[t] < 70);
  const strongTopics = allTopics.filter(t => avgScores[t] && avgScores[t] >= 70);

  // Group into weeks
  const weeks = [];
  const chunkSize = 3;
  for (let i = 0; i < weakTopics.length; i += chunkSize) {
    weeks.push({
      week: Math.floor(i / chunkSize) + 1,
      topics: weakTopics.slice(i, i + chunkSize),
      focus: i === 0 ? 'Foundation Building' : i < chunkSize * 2 ? 'Core Strengthening' : 'Advanced Practice',
    });
  }

  res.json({
    success: true,
    data: {
      weakTopics,
      strongTopics,
      topicScores: avgScores,
      roadmap: weeks,
    },
  });
});

module.exports = { submitResult, getUserResults, getResult, getRoadmap };
