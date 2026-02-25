const UserProfile = require('../user/user.model');
const User = require('../auth/user.model');

const getHosts = async (req, res, next) => {
  try {
    // Get all host profiles from MongoDB
    const hostProfiles = await UserProfile.find({});

    // Get all users with role 'host' from PostgreSQL
    const hostUsers = await User.findAll({
      where: { role: 'host' },
      attributes: ['id', 'displayName', 'profilePhoto'],
    });

    // Map userId to user data for quick lookup
    const userMap = {};
    hostUsers.forEach(u => { userMap[u.id] = u; });

    // Merge and return
    const hosts = hostProfiles
      .filter(profile => userMap[profile.userId])
      .map(profile => ({
        userId: profile.userId,
        displayName: userMap[profile.userId].displayName,
        profilePhoto: userMap[profile.userId].profilePhoto,
        bio: profile.bio,
        audioRate: profile.audioRate,
        videoRate: profile.videoRate,
        messageRate: profile.messageRate,
        availability: profile.availability,
      }));

    res.status(200).json({ success: true, data: hosts });
  } catch (error) {
    next(error);
  }
};

const getHostById = async (req, res, next) => {
  try {
    const { hostId } = req.params;

    const user = await User.findOne({
      where: { id: hostId, role: 'host' },
      attributes: ['id', 'displayName', 'profilePhoto'],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Host not found' });
    }

    const profile = await UserProfile.findOne({ userId: hostId });

    res.status(200).json({
      success: true,
      data: {
        userId: user.id,
        displayName: user.displayName,
        profilePhoto: user.profilePhoto,
        bio: profile?.bio,
        audioRate: profile?.audioRate,
        videoRate: profile?.videoRate,
        messageRate: profile?.messageRate,
        availability: profile?.availability,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHosts, getHostById };