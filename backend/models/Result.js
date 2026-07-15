const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  testType: { type: String, enum: ['aptitude', 'technical', 'core', 'simulator'], required: true },
  aptitudeScore: { type: Number, default: 0 },
  codingScore: { type: Number, default: 0 },
  coreScore: { type: Number, default: 0 },
  hrScore: { type: Number, default: 0 },
  readinessScore: { type: Number, default: 0 },
  companyName: { type: String },
  strengths: [{ type: String }],
  weaknesses: [{ type: String }],
  topicScores: { type: Map, of: Number, default: {} },
  totalQuestions: { type: Number, default: 0 },
  correctAnswers: { type: Number, default: 0 },
  timeTaken: { type: Number }, // in seconds
  answers: [{
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
    selectedAnswer: { type: Number },
    isCorrect: { type: Boolean },
  }],
  hrAnswers: [{
    question: String,
    answer: String,
  }],
}, { timestamps: true });

module.exports = mongoose.model('Result', resultSchema);
