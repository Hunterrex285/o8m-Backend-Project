const express = require('express');
const router = express.Router();
const billingController = require('./billing.controller');
const authenticate = require('../../middleware/auth');

router.get('/balance', authenticate, billingController.getBalance);
router.post('/purchase', authenticate, billingController.purchaseCredits);
router.get('/history', authenticate, billingController.getTransactionHistory);

module.exports = router;