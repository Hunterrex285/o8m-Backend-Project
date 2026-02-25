const UserProfile = require('./user.model');
const User = require('../auth/user.model');

const getOrCreateProfile = async (userId) => {
  let profile = await UserProfile.findOne({ userId });
  if (!profile) {
    profile = await UserProfile.create({ userId });
  }
  return profile;
};

const getProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'email', 'role', 'displayName', 'profilePhoto'],
  });
  if (!user) {
    const error = new Error('User not found');
    error.status = 404;
    throw error;
  }
  const profile = await getOrCreateProfile(userId);
  return { ...user.toJSON(), ...profile.toJSON() };
};

const updateProfile = async (userId, updates) => {
  const { displayName, profilePhoto, bio } = updates;

  if (displayName || profilePhoto) {
    await User.update(
      { displayName, profilePhoto },
      { where: { id: userId } }
    );
  }

  const profile = await UserProfile.findOneAndUpdate(
    { userId },
    { bio, profilePhoto },
    { new: true, upsert: true }
  );

  return profile;
};

const updateHostRates = async (userId, { audioRate, videoRate, messageRate }) => {
  // Validate rates
  if (videoRate <= audioRate) {
    const error = new Error('Video rate must be higher than audio rate');
    error.status = 400;
    throw error;
  }
  if (audioRate <= 0 || videoRate <= 0 || messageRate <= 0) {
    const error = new Error('Rates must be greater than zero');
    error.status = 400;
    throw error;
  }

  const profile = await UserProfile.findOneAndUpdate(
    { userId },
    { audioRate, videoRate, messageRate },
    { new: true, upsert: true }
  );

  return profile;
};

const updateAvailability = async (userId, availability) => {
  const profile = await UserProfile.findOneAndUpdate(
    { userId },
    { availability },
    { new: true, upsert: true }
  );
  return profile;
};

const getEarnings = async (userId) => {
  const profile = await UserProfile.findOne({ userId });
  return { totalEarnings: profile?.totalEarnings || 0 };
};

module.exports = {
  getProfile,
  updateProfile,
  updateHostRates,
  updateAvailability,
  getEarnings,
  getOrCreateProfile,
};