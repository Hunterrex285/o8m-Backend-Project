const UserProfile = require('../user/user.model');
const Transaction = require('./transaction.model');

const PLATFORM_CUT = parseFloat(process.env.PLATFORM_CUT_PERCENTAGE || 20) / 100;

const getBalance = async (userId) => {
  const profile = await UserProfile.findOne({ userId });
  return profile?.creditBalance || 0;
};

const purchaseCredits = async (userId, amount) => {
  if (amount <= 0) {
    const error = new Error('Amount must be greater than zero');
    error.status = 400;
    throw error;
  }

  const profile = await UserProfile.findOneAndUpdate(
    { userId },
    { $inc: { creditBalance: amount } },
    { new: true, upsert: true }
  );

  return { newBalance: profile.creditBalance };
};

const deductForMessage = async ({ callerId, hostId, eventId }) => {
  // Idempotency check
  const existing = await Transaction.findOne({ where: { eventId } });
  if (existing) return { alreadyProcessed: true };

  const hostProfile = await UserProfile.findOne({ userId: hostId });
  if (!hostProfile) {
    const error = new Error('Host not found');
    error.status = 404;
    throw error;
  }

  const amount = hostProfile.messageRate;
  const callerProfile = await UserProfile.findOne({ userId: callerId });

  if (!callerProfile || callerProfile.creditBalance < amount) {
    const error = new Error('Insufficient balance');
    error.status = 402;
    throw error;
  }

  const platformCut = amount * PLATFORM_CUT;
  const hostEarnings = amount - platformCut;

  // Deduct from caller
  await UserProfile.findOneAndUpdate(
    { userId: callerId },
    { $inc: { creditBalance: -amount } }
  );

  // Credit host
  await UserProfile.findOneAndUpdate(
    { userId: hostId },
    { $inc: { totalEarnings: hostEarnings } }
  );

  // Record transaction
  await Transaction.create({
    callerId,
    hostId,
    type: 'message',
    amount,
    hostEarnings,
    platformCut,
    eventId,
  });

  return { success: true, amountDeducted: amount, hostEarnings };
};

const deductPerMinute = async ({ callerId, hostId, sessionId, callType, eventId }) => {
  // Idempotency check
  const existing = await Transaction.findOne({ where: { eventId } });
  if (existing) return { alreadyProcessed: true };

  const hostProfile = await UserProfile.findOne({ userId: hostId });
  const rate = callType === 'video' ? hostProfile.videoRate : hostProfile.audioRate;

  const callerProfile = await UserProfile.findOne({ userId: callerId });
  if (!callerProfile || callerProfile.creditBalance < rate) {
    return { insufficientBalance: true };
  }

  const platformCut = rate * PLATFORM_CUT;
  const hostEarnings = rate - platformCut;

  await UserProfile.findOneAndUpdate(
    { userId: callerId },
    { $inc: { creditBalance: -rate } }
  );

  await UserProfile.findOneAndUpdate(
    { userId: hostId },
    { $inc: { totalEarnings: hostEarnings } }
  );

  await Transaction.create({
    callerId,
    hostId,
    type: callType === 'video' ? 'video_call' : 'audio_call',
    amount: rate,
    hostEarnings,
    platformCut,
    sessionId,
    eventId,
  });

  const updatedCaller = await UserProfile.findOne({ userId: callerId });
  return {
    success: true,
    amountDeducted: rate,
    hostEarnings,
    remainingBalance: updatedCaller.creditBalance,
  };
};

const getTransactionHistory = async (userId, role) => {
  const where = role === 'caller' ? { callerId: userId } : { hostId: userId };
  const transactions = await Transaction.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
  return transactions;
};

module.exports = {
  getBalance,
  purchaseCredits,
  deductForMessage,
  deductPerMinute,
  getTransactionHistory,
};