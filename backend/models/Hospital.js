const mongoose = require('mongoose');

const hospitalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true },
  region: { type: String, enum: ['urban', 'semi_urban', 'rural', 'hilly', 'tribal'], required: true },
  location: { lat: Number, lng: Number },
  capabilities: {
    ot: { type: Boolean, default: false },
    blood: { type: Boolean, default: false },
    obstetrician: { type: Boolean, default: false },
    anaesthesia: { type: Boolean, default: false },
    nicu: { type: Boolean, default: false }
  },
  acceptingEmergencies: { type: Boolean, default: true },
  createdByAdminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('Hospital', hospitalSchema);
