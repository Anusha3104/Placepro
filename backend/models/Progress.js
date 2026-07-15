const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  completedQuestions: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  accuracy: { type: Number, default: 0 },
  lastAttempted: { type: Date },
}, { timestamps: true });

progressSchema.index({ userId: 1, topic: 1 }, { unique: true });

module.exports = mongoose.model('Progress', progressSchema);
