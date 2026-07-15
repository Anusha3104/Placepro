const asyncHandler = require('express-async-handler');
const Question = require('../models/Question');
const Result = require('../models/Result');
const Company = require('../models/Company');

// @desc    Start simulator session - get all questions
// @route   GET /api/simulator/start
const startSimulator = asyncHandler(async (req, res) => {
  const { companyName } = req.query;

  const [aptitudeQs, technicalQs, coreQs] = await Promise.all([
    Question.aggregate([{ $match: { type: 'aptitude' } }, { $sample: { size: 15 } }]),
    Question.aggregate([{ $match: { type: 'technical' } }, { $sample: { size: 15 } }]),
    Question.aggregate([{ $match: { type: 'core' } }, { $sample: { size: 15 } }]),
  ]);

  const sanitize = (qs) => qs.map(q => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options,
    category: q.category,
    difficulty: q.difficulty,
    type: q.type,
  }));

  res.json({
    success: true,
    data: {
      companyName,
      rounds: {
        aptitude: { questions: sanitize(aptitudeQs), duration: 30, title: 'Round 1: Aptitude Test' },
        technical: { questions: sanitize(technicalQs), duration: 40, title: 'Round 2: Technical Round' },
        core: { questions: sanitize(coreQs), duration: 30, title: 'Round 3: Core Subjects' },
        hr: {
          questions: [
            { _id: 'hr1', questionText: 'Tell me about yourself.' },
            { _id: 'hr2', questionText: 'Why should we hire you?' },
            { _id: 'hr3', questionText: 'What are your greatest strengths?' },
            { _id: 'hr4', questionText: 'What are your weaknesses?' },
            { _id: 'hr5', questionText: 'Where do you see yourself in 5 years?' },
            { _id: 'hr6', questionText: 'Why do you want to join ' + (companyName || 'our company') + '?' },
          ],
          title: 'Round 4: HR Assessment',
        },
      },
    },
  });
});

// @desc    Submit full simulator result
// @route   POST /api/simulator/submit
const submitSimulator = asyncHandler(async (req, res) => {
  const { companyName, aptitudeAnswers, technicalAnswers, coreAnswers, hrAnswers, timeTaken } = req.body;

  const gradeAnswers = async (answers) => {
    let correct = 0;
    const graded = [];
    for (const ans of answers || []) {
      const q = await Question.findById(ans.questionId);
      if (!q) continue;
      const isCorrect = q.correctAnswer === ans.selectedAnswer;
      if (isCorrect) correct++;
      graded.push({ questionId: ans.questionId, selectedAnswer: ans.selectedAnswer, isCorrect });
    }
    const total = graded.length || 1;
    return { graded, score: Math.round((correct / total) * 100), correct, total };
  };

  const [aptGraded, techGraded, coreGraded] = await Promise.all([
    gradeAnswers(aptitudeAnswers),
    gradeAnswers(technicalAnswers),
    gradeAnswers(coreAnswers),
  ]);

  const company = await Company.findOne({ companyName });
  let readinessScore = 0;
  if (company) {
    readinessScore = Math.round(
      (aptGraded.score * company.aptitudeWeight / 100) +
      (techGraded.score * company.codingWeight / 100) +
      (coreGraded.score * company.coreWeight / 100)
    );
  }

  // Build combined topic scores
  const allGraded = [...aptGraded.graded, ...techGraded.graded, ...coreGraded.graded];
  const topicMap = {};
  for (const ans of allGraded) {
    const q = await Question.findById(ans.questionId);
    if (!q) continue;
    if (!topicMap[q.category]) topicMap[q.category] = { correct: 0, total: 0 };
    topicMap[q.category].total++;
    if (ans.isCorrect) topicMap[q.category].correct++;
  }
  const topicScores = new Map();
  const strengths = [], weaknesses = [];
  for (const [topic, data] of Object.entries(topicMap)) {
    const score = Math.round((data.correct / data.total) * 100);
    topicScores.set(topic, score);
    if (score >= 70) strengths.push(topic);
    else weaknesses.push(topic);
  }

  const result = await Result.create({
    userId: req.user._id,
    testType: 'simulator',
    aptitudeScore: aptGraded.score,
    codingScore: techGraded.score,
    coreScore: coreGraded.score,
    readinessScore,
    companyName,
    strengths,
    weaknesses,
    topicScores,
    totalQuestions: aptGraded.total + techGraded.total + coreGraded.total,
    correctAnswers: aptGraded.correct + techGraded.correct + coreGraded.correct,
    timeTaken,
    answers: allGraded,
    hrAnswers: hrAnswers || [],
  });

  res.status(201).json({
    success: true,
    data: {
      resultId: result._id,
      companyName,
      aptitudeScore: aptGraded.score,
      technicalScore: techGraded.score,
      coreScore: coreGraded.score,
      readinessScore,
      strengths,
      weaknesses,
      topicScores: Object.fromEntries(topicScores),
      passed: readinessScore >= 60,
    },
  });
});

module.exports = { startSimulator, submitSimulator };
