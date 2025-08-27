const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  orgId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', index: true },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
  subject: { type: String, required: true },
  description: { type: String },
  channel: { type: String, enum: ['email','portal'], default: 'portal' },
  status: { type: String, enum: ['open','in_progress','resolved','closed','reopened'], default: 'open', index: true },
  priority: { type: String, enum: ['low','normal','high','urgent'], default: 'normal' },
  category: { type: String, default: 'other' },
  assigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  watchers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  attachments: [{ name: String, url: String, size: Number }],
  sla: { targetHours: Number, dueAt: Date },
  tags: [String],
  code: { type: String, unique: true, index: true }
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
