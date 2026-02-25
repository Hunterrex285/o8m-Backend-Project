const userService = require('./user.service');
const User = require('../auth/user.model');

const getProfile = async (req, res, next) => {
  try {
    const userId = req.params.userId || req.user.id;
    const profile = await userService.getProfile(userId);
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { displayName, profilePhoto, bio } = req.body;
    const profile = await userService.updateProfile(req.user.id, {
      displayName, profilePhoto, bio,
    });
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateHostRates = async (req, res, next) => {
  try {
    if (req.user.role !== 'host') {
      return res.status(403).json({ success: false, message: 'Only hosts can set rates' });
    }
    const { audioRate, videoRate, messageRate } = req.body;
    const profile = await userService.updateHostRates(req.user.id, {
      audioRate, videoRate, messageRate,
    });
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateAvailability = async (req, res, next) => {
  try {
    if (req.user.role !== 'host') {
      return res.status(403).json({ success: false, message: 'Only hosts can update availability' });
    }
    const { availability } = req.body;
    const valid = ['online', 'offline', 'busy', 'in-call'];
    if (!valid.includes(availability)) {
      return res.status(400).json({ success: false, message: 'Invalid availability status' });
    }
    const profile = await userService.updateAvailability(req.user.id, availability);
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const getEarnings = async (req, res, next) => {
  try {
    if (req.user.role !== 'host') {
      return res.status(403).json({ success: false, message: 'Only hosts can view earnings' });
    }
    const earnings = await userService.getEarnings(req.user.id);
    res.status(200).json({ success: true, data: earnings });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, updateHostRates, updateAvailability, getEarnings };