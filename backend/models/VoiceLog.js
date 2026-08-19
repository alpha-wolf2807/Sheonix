const mongoose = require('mongoose');

const voiceLogSchema = new mongoose.Schema({
  motherId: { type: mongoose.Schema.Types.ObjectId, ref: 'MotherProfile' },
  transcript: { type: String, required: true },
  matchedQAId: { type: mongoose.Schema.Types.ObjectId, ref: 'VoiceQA', default: null },
  matchedConfidence: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('VoiceLog', voiceLogSchema);
