const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const schema = new mongoose.Schema({
  orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  email: { type: String, unique: true, required: true, index: true },
  fullName: { type: String, required: true },
  role: { type: String, enum: ['customer','operator','agent','admin'], default: 'customer' },
  passwordHash: { type: String, required: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

schema.methods.setPassword = async function(pw){
  this.passwordHash = await bcrypt.hash(pw, 10);
};

schema.methods.checkPassword = function(pw){
  return bcrypt.compare(pw, this.passwordHash);
};

module.exports = mongoose.model('User', schema);
