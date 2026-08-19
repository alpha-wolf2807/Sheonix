const mongoose = require('mongoose');

const voiceQASchema = new mongoose.Schema({
  question: { type: String, required: true },
  keywords: [{ type: String, required: true }],
  answer: { type: String, required: true },
  category: { type: String, default: 'general' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('VoiceQA', voiceQASchema);
