const mongoose = require('mongoose');

const motherProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  age: { type: Number, required: true },
  pregnancyWeek: { type: Number, default: 0 },
  LMPDate: { type: Date },
  region: { type: String, enum: ['urban', 'semi_urban', 'rural', 'hilly', 'tribal'], required: true },
  stage: { type: String, enum: ['prenatal', 'postnatal'], default: 'prenatal' },
  emergencyContact: { type: String },
  distanceToHospitalKm: { type: Number, default: 8 },

  assignedDoctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedNurseId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  nurseVisitActive: { type: Boolean, default: false },

  gravidaPara: {
    gravida: { type: Number, default: 1 },
    para: { type: Number, default: 0 }
  },
  isMultiplePregnancy: { type: Boolean, default: false },
  priorComplications: [{ type: String }],

  bpl: { type: Boolean, default: null },
  scst: { type: Boolean, default: null },
  eligibleSchemes: [{ type: String }],

  hospitalOnboarded: { type: Boolean, default: false },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' }
}, { timestamps: true });

module.exports = mongoose.model('MotherProfile', motherProfileSchema);
