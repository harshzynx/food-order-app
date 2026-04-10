const express = require('express');
const { protect } = require('../middleware/auth');
const { adminAuth } = require('../middleware/adminAuth');
const { getPaymentSettings, updatePaymentSettings, getGatewayConfig, getEnabledMethods, verifyPaymentTimeout, validatePaymentMethod } = require('../controllers/paymentController');
const { getDashboardStats, getAllOrders, updateOrderStatus, getAllUsers, updateUser, deleteUser, getAllRestaurants, updateRestaurant, getPaymentHistory, getSalesReports, getAllFoodItems, updateFoodItem, deleteFoodItem } = require('../controllers/adminController');
const { getDeliverySettings, updateDeliverySettings } = require('../controllers/deliveryController');

const router = express.Router();

router.get('/payment-settings', protect, adminAuth, getPaymentSettings);
router.post('/payment-settings', protect, adminAuth, updatePaymentSettings);
router.get('/payment-methods', getEnabledMethods);
router.post('/validate-payment', validatePaymentMethod);
router.get('/gateway/:gateway', getGatewayConfig);
router.get('/payment-timeout', verifyPaymentTimeout);
router.get('/dashboard', protect, adminAuth, getDashboardStats);
router.get('/orders', protect, adminAuth, getAllOrders);
router.put('/orders/:orderId/status', protect, adminAuth, updateOrderStatus);
router.get('/users', protect, adminAuth, getAllUsers);
router.put('/users/:userId', protect, adminAuth, updateUser);
router.delete('/users/:userId', protect, adminAuth, deleteUser);
router.get('/restaurants', protect, adminAuth, getAllRestaurants);
router.put('/restaurants/:restaurantId', protect, adminAuth, updateRestaurant);
router.get('/payments', protect, adminAuth, getPaymentHistory);
router.get('/reports', protect, adminAuth, getSalesReports);
router.get('/food-items', protect, adminAuth, getAllFoodItems);
router.put('/food-items/:restaurantId/:itemId', protect, adminAuth, updateFoodItem);
router.delete('/food-items/:restaurantId/:itemId', protect, adminAuth, deleteFoodItem);
router.get('/delivery-settings', protect, adminAuth, getDeliverySettings);
router.put('/delivery-settings', protect, adminAuth, updateDeliverySettings);

module.exports = router;
