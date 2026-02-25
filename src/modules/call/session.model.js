const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  callerId: { type: String, required: true },
  hostId: { type: String, required: true },
  callType: { type: String, enum: ['audio', 'video'], required: true },
  state: {
    type: String,
    enum: ['initiated', 'ringing', 'active', 'ended', 'expired'],
    default: 'initiated',
  },
  startedAt: { type: Date, default: null },
  endedAt: { type: Date, default: null },
  durationSeconds: { type: Number, default: 0 },
  totalCharged: { type: Number, default: 0 },
  hostEarnings: { type: Number, default: 0 },
  endedBy: { type: String, default: null },
  endReason: { type: String, default: null },
  agoraChannel: { type: String },
  agoraToken: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Session', sessionSchema);