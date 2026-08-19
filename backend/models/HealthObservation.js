const mongoose = require('mongoose');

const healthObservationSchema = new mongoose.Schema({
  motherId: { type: mongoose.Schema.Types.ObjectId, ref: 'MotherProfile', required: true, index: true },
  type: {
    type: String,
    enum: ['bp', 'hemoglobin', 'bloodSugar', 'fetalHeartRate', 'edemaProteinuria', 'weightBmi',
      'obstetricHistory', 'age', 'distance', 'symptom'],
    required: true
  },
  value: mongoose.Schema.Types.Mixed,
  source: { type: String, enum: ['doctor', 'nurse', 'mother', 'system'], required: true },
  enteredBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verified: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('HealthObservation', healthObservationSchema);
