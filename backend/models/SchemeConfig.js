const mongoose = require('mongoose');

const schemeConfigSchema = new mongoose.Schema({
  schemeName: { type: String, required: true, unique: true },
  rules: { type: mongoose.Schema.Types.Mixed, required: true },
  amountText: { type: String, required: true },
  applyUrl: { type: String, required: true },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('SchemeConfig', schemeConfigSchema);
