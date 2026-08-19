const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  role: { type: String, enum: ['mother', 'nurse', 'doctor', 'hospital', 'ambulance', 'admin'], required: true },
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true, index: true },
  email: { type: String },
  passwordHash: { type: String, required: true },
  region: { type: String, enum: ['urban', 'semi_urban', 'rural', 'hilly', 'tribal'], default: 'urban' },
  status: { type: String, enum: ['active', 'pending'], default: 'active' },
  createdBy: { type: String, enum: ['self', 'hospital', 'admin'], default: 'self' },
  createdByHospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  linkedMotherProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'MotherProfile' },
  remoteToken: { type: String, unique: true, sparse: true }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
