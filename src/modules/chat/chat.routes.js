const express = require('express');
const router = express.Router();
const chatController = require('./chat.controller');
const authenticate = require('../../middleware/auth');

router.post('/send', authenticate, chatController.sendMessage);
router.get('/messages/:userId', authenticate, chatController.getMessages);
router.patch('/messages/:messageId/read', authenticate, chatController.markAsRead);

module.exports = router;