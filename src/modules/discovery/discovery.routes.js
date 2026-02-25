const express = require('express');
const router = express.Router();
const discoveryController = require('./discovery.controller');
const authenticate = require('../../middleware/auth');

router.get('/hosts', authenticate, discoveryController.getHosts);
router.get('/hosts/:hostId', authenticate, discoveryController.getHostById);

module.exports = router;