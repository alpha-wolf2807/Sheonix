const mongoose = require('mongoose');

const visitReportSchema = new mongoose.Schema({
  visitId: { type: mongoose.Schema.Types.ObjectId, ref: 'VisitAssignment', required: true, index: true },
  vitals: {
    bp: String,
    temp: Number,
    pulse: Number,
    spo2: Number,
    hemoglobin: Number,
    bloodSugar: Number,
    fetalHeartRate: Number,
    edemaGrade: { type: String, enum: ['none', 'mild', 'moderate', 'severe'], default: 'none' },
    proteinuriaLevel: { type: String, enum: ['none', '1+', '2+', '3+'], default: 'none' },
    weight: Number,
    bmi: Number
  },
  symptoms: [{ type: String }],
  recommendations: String
}, { timestamps: true });

module.exports = mongoose.model('VisitReport', visitReportSchema);
