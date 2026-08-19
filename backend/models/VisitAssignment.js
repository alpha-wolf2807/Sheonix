const mongoose = require('mongoose');

const visitAssignmentSchema = new mongoose.Schema({
  motherId: { type: mongoose.Schema.Types.ObjectId, ref: 'MotherProfile', required: true, index: true },
  nurseId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  status: { type: String, enum: ['pending', 'started', 'completed'], default: 'pending' },
  requestedVia: { type: String, enum: ['app', 'remote', 'remote_simulator', 'sms_fallback'], default: 'app' },
  gpsStart: { lat: Number, lng: Number }
}, { timestamps: true });

module.exports = mongoose.model('VisitAssignment', visitAssignmentSchema);
