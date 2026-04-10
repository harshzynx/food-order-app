const express = require('express');
const { protect } = require('../middleware/auth');
const { estimateDelivery } = require('../controllers/deliveryController');

const router = express.Router();

router.post('/estimate', protect, estimateDelivery);

module.exports = router;
