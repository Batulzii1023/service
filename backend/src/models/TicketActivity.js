const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', index: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: { type: String, enum: ['comment','status_change','assign','update'], required: true },
  message: { type: String },
  fromStatus: String,
  toStatus: String,
  toAssigneeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  attachments: [{ name: String, url: String, size: Number }]
}, { timestamps: true });

module.exports = mongoose.model('TicketActivity', schema);
