const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: Number, required: true }, // index 0-3
  category: {
    type: String,
    required: true,
    enum: [
      'Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability',
      'Arrays', 'Strings', 'Linked Lists', 'Stack', 'Queue', 'Trees', 'Graphs', 'Dynamic Programming',
      'DBMS', 'Operating Systems', 'Computer Networks', 'OOPs', 'SQL'
    ]
  },
  topic: { type: String },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  type: { type: String, enum: ['aptitude', 'technical', 'core'], required: true },
  explanation: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
