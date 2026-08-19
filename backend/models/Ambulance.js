const mongoose = require('mongoose');

const ambulanceSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  hospitalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital', default: null },
  independent: { type: Boolean, default: false },
  driverName: { type: String, required: true },
  phone: { type: String, required: true },
  status: { type: String, enum: ['available', 'on_trip'], default: 'available' },
  currentLocation: { lat: Number, lng: Number }
}, { timestamps: true });

module.exports = mongoose.model('Ambulance', ambulanceSchema);
