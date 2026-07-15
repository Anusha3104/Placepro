const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  companyName: { type: String, required: true, unique: true },
  aptitudeWeight: { type: Number, required: true },
  codingWeight: { type: Number, required: true },
  coreWeight: { type: Number, required: true },
  description: { type: String },
  difficultyLevel: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  logoColor: { type: String, default: '#6366f1' },
  package: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
