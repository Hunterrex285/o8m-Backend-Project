const express = require('express');
const router = express.Router();
const userController = require('./user.controller');
const authenticate = require('../../middleware/auth');

router.get('/me', authenticate, userController.getProfile);
router.get('/:userId', authenticate, userController.getProfile);
router.patch('/me', authenticate, userController.updateProfile);
router.patch('/me/rates', authenticate, userController.updateHostRates);
router.patch('/me/availability', authenticate, userController.updateAvailability);
router.get('/me/earnings', authenticate, userController.getEarnings);

module.exports = router;