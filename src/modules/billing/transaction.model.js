const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/postgres');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  callerId: { type: DataTypes.UUID, allowNull: false },
  hostId: { type: DataTypes.UUID, allowNull: false },
  type: {
    type: DataTypes.ENUM('message', 'audio_call', 'video_call', 'credit_purchase'),
    allowNull: false,
  },
  amount: { type: DataTypes.FLOAT, allowNull: false },       // total charged to caller
  hostEarnings: { type: DataTypes.FLOAT, allowNull: false }, // after platform cut
  platformCut: { type: DataTypes.FLOAT, allowNull: false },
  sessionId: { type: DataTypes.STRING, defaultValue: null },
  eventId: { type: DataTypes.STRING, unique: true },         // for idempotency
}, {
  tableName: 'transactions',
  timestamps: true,
});

module.exports = Transaction;