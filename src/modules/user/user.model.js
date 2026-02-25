const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/postgres');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('caller', 'host'),
    allowNull: false,
  },
  displayName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  profilePhoto: {
    type: DataTypes.STRING,
    defaultValue: null,
  },
  pushToken: {
    type: DataTypes.STRING,
    defaultValue: null,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
}, {
  tableName: 'users',
  timestamps: true,
});

module.exports = User;

const mongoose = require('mongoose');

const userProfileSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true }, // references PostgreSQL user.id
  bio: { type: String, default: '' },
  profilePhoto: { type: String, default: null },
  
  // Host-only fields
  audioRate: { type: Number, default: 0 },      // per minute
  videoRate: { type: Number, default: 0 },      // per minute (must be > audioRate)
  messageRate: { type: Number, default: 0 },    // per message
  availability: { 
    type: String, 
    enum: ['online', 'offline', 'busy', 'in-call'], 
    default: 'offline' 
  },
  totalEarnings: { type: Number, default: 0 },

  // Caller-only fields
  creditBalance: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('UserProfile', userProfileSchema);