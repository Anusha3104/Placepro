const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['aptitude', 'technical', 'core', 'hr'], required: true },
  duration: { type: Number, required: true }, // in minutes
  questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
  totalMarks: { type: Number },
  description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Test', testSchema);
