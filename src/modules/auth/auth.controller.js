const authService = require('./auth.service');

const register = async (req, res, next) => {
  try {
    const { email, password, role, displayName } = req.body;

    if (!email || !password || !role || !displayName) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, role, and displayName are required',
      });
    }

    const result = await authService.register({ email, password, role, displayName });

    res.status(201).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const result = await authService.login({ email, password });

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const updatePushToken = async (req, res, next) => {
  try {
    const { pushToken } = req.body;
    if (!pushToken) {
      return res.status(400).json({ success: false, message: 'pushToken is required' });
    }

    await authService.updatePushToken(req.user.id, pushToken);

    res.status(200).json({ success: true, message: 'Push token updated' });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: req.user });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, updatePushToken, getMe };