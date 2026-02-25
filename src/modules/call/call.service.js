const { v4: uuidv4 } = require('uuid');
const Session = require('./session.model');
const UserProfile = require('../user/user.model');
const billingService = require('../billing/billing.service');
const redis = require('../../config/redis');

// Generate Agora token
const { RtcTokenBuilder, RtcRole } = require('agora-token');

const generateAgoraToken = (channelName, uid) => {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;
  const expirationTimeInSeconds = 3600;
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  return RtcTokenBuilder.buildTokenWithUid(
    appId, appCertificate, channelName, uid,
    RtcRole.PUBLISHER, privilegeExpiredTs
  );
};

const initiateCall = async ({ callerId, hostId, callType }) => {
  // Check host availability
  const hostProfile = await UserProfile.findOne({ userId: hostId });
  if (!hostProfile || hostProfile.availability !== 'online') {
    const error = new Error('Host is not available');
    error.status = 400;
    throw error;
  }

  // Check caller balance
  const rate = callType === 'video' ? hostProfile.videoRate : hostProfile.audioRate;
  const callerProfile = await UserProfile.findOne({ userId: callerId });
  if (!callerProfile || callerProfile.creditBalance < rate) {
    const error = new Error('Insufficient balance for minimum 1 minute');
    error.status = 402;
    throw error;
  }

  // Check if caller already in a call
  const callerLock = await redis.get(`call_lock:${callerId}`);
  if (callerLock) {
    const error = new Error('You are already in a call');
    error.status = 409;
    throw error;
  }

  // Check if host already in a call
  const hostLock = await redis.get(`call_lock:${hostId}`);
  if (hostLock) {
    const error = new Error('Host is already in a call');
    error.status = 409;
    throw error;
  }

  const sessionId = uuidv4();
  const agoraChannel = `session_${sessionId}`;

  // Generate Agora tokens
  const callerToken = generateAgoraToken(agoraChannel, 1);
  const hostToken = generateAgoraToken(agoraChannel, 2);

  // Create session
  const session = await Session.create({
    sessionId,
    callerId,
    hostId,
    callType,
    state: 'initiated',
    agoraChannel,
  });

  // Set host availability to busy
  await UserProfile.findOneAndUpdate(
    { userId: hostId },
    { availability: 'in-call' }
  );

  // Store session in Redis with TTL (30 second ringing timeout)
  await redis.set(`session:${sessionId}`, JSON.stringify({
    sessionId, callerId, hostId, callType, state: 'initiated'
  }), { ex: 30 });

  return {
    sessionId,
    agoraChannel,
    callerToken,
    hostToken,
    callType,
  };
};

const answerCall = async ({ sessionId, hostId, accept }) => {
  const session = await Session.findOne({ sessionId });
  if (!session) {
    const error = new Error('Session not found');
    error.status = 404;
    throw error;
  }

  if (session.hostId !== hostId) {
    const error = new Error('Unauthorized');
    error.status = 403;
    throw error;
  }

  if (!accept) {
    // Host declined
    await Session.findOneAndUpdate(
      { sessionId },
      { state: 'ended', endReason: 'host_declined', endedBy: hostId, endedAt: new Date() }
    );
    await UserProfile.findOneAndUpdate({ userId: hostId }, { availability: 'online' });
    await redis.del(`session:${sessionId}`);
    return { accepted: false };
  }

  // Host accepted
  const now = new Date();
  await Session.findOneAndUpdate(
    { sessionId },
    { state: 'active', startedAt: now }
  );

  // Set call locks in Redis
  await redis.set(`call_lock:${session.callerId}`, sessionId, { ex: 7200 });
  await redis.set(`call_lock:${hostId}`, sessionId, { ex: 7200 });

  // Update Redis session state
  await redis.set(`session:${sessionId}`, JSON.stringify({
    sessionId,
    callerId: session.callerId,
    hostId,
    callType: session.callType,
    state: 'active',
    startedAt: now.toISOString(),
  }), { ex: 7200 });

  return { accepted: true, sessionId };
};

const endCall = async ({ sessionId, endedBy, reason }) => {
  const session = await Session.findOne({ sessionId });
  if (!session) return;

  if (session.state === 'ended' || session.state === 'expired') return;

  const endedAt = new Date();
  const durationSeconds = session.startedAt
    ? Math.floor((endedAt - session.startedAt) / 1000)
    : 0;

  await Session.findOneAndUpdate(
    { sessionId },
    {
      state: 'ended',
      endedAt,
      durationSeconds,
      endedBy,
      endReason: reason || 'normal',
    }
  );

  // Release locks
  await redis.del(`call_lock:${session.callerId}`);
  await redis.del(`call_lock:${session.hostId}`);
  await redis.del(`session:${sessionId}`);

  // Restore host availability
  await UserProfile.findOneAndUpdate(
    { userId: session.hostId },
    { availability: 'online' }
  );

  return { sessionId, durationSeconds };
};

const getSession = async (sessionId) => {
  return await Session.findOne({ sessionId });
};

module.exports = { initiateCall, answerCall, endCall, getSession, generateAgoraToken };