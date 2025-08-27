const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  name: { type: String, required: true },
  domain: { type: String, index: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Organization', schema);
