const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  motherId: { type: mongoose.Schema.Types.ObjectId, ref: 'MotherProfile', required: true, index: true },
  triggeredVia: { type: String, enum: ['app', 'remote', 'remote_simulator', 'sms_fallback'], default: 'app' },
  status: {
    type: String,
    enum: ['triggered', 'matching', 'hospital_accepted', 'ambulance_assigned', 'in_transit', 'arrived', 'closed'],
    default: 'triggered'
  },
  requiredCapabilities: [{ type: String }],
  candidateHospitals: [{
    hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    rank: Number,
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' }
  }],
  assignedHospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
  assignedAmbulanceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ambulance' },
  etaMinutes: Number,
  timeline: [{
    event: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Emergency', emergencySchema);
