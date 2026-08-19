const mongoose = require('mongoose');

const smsLogSchema = new mongoose.Schema({
  toPhone: { type: String, required: true },
  message: { type: String, required: true },
  purpose: { type: String, enum: ['sos', 'visit_reminder', 'scheme_alert'], required: true },
  status: { type: String, default: 'sent' }
}, { timestamps: true });

module.exports = mongoose.model('SMSLog', smsLogSchema);
