const callService = require('./call.service');

const initiateCall = async (req, res, next) => {
  try {
    if (req.user.role !== 'caller') {
      return res.status(403).json({ success: false, message: 'Only callers can initiate calls' });
    }
    const { hostId, callType } = req.body;
    if (!hostId || !callType) {
      return res.status(400).json({ success: false, message: 'hostId and callType required' });
    }
    const result = await callService.initiateCall({
      callerId: req.user.id,
      hostId,
      callType,
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const answerCall = async (req, res, next) => {
  try {
    if (req.user.role !== 'host') {
      return res.status(403).json({ success: false, message: 'Only hosts can answer calls' });
    }
    const { sessionId } = req.params;
    const { accept } = req.body;
    const result = await callService.answerCall({
      sessionId,
      hostId: req.user.id,
      accept,
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const endCall = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const result = await callService.endCall({
      sessionId,
      endedBy: req.user.id,
      reason: req.body.reason || 'normal',
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const session = await callService.getSession(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    res.status(200).json({ success: true, data: session });
  } catch (error) {
    next(error);
  }
};

module.exports = { initiateCall, answerCall, endCall, getSession };