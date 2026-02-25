const express = require('express');
const router = express.Router();
const callController = require('./call.controller');
const authenticate = require('../../middleware/auth');

router.post('/initiate', authenticate, callController.initiateCall);
router.patch('/:sessionId/answer', authenticate, callController.answerCall);
router.patch('/:sessionId/end', authenticate, callController.endCall);
router.get('/:sessionId', authenticate, callController.getSession);

module.exports = router;