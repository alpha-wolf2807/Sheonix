const mongoose = require('mongoose');

const riskLogSchema = new mongoose.Schema({
  motherId: { type: mongoose.Schema.Types.ObjectId, ref: 'MotherProfile', required: true, index: true },
  calibratedScore: { type: Number, required: true },
  uncalibratedScore: { type: Number, required: true },
  multiplierApplied: { type: Number, required: true },
  factorBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['assessment_pending', 'stable', 'needs_attention', 'urgent'], default: 'assessment_pending' },
  silentFlags: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('RiskLog', riskLogSchema);
