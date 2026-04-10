const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const restaurantController = require('../controllers/restaurantController');

// Apply auth middleware to all routes
router.use(protect);

// Dashboard routes
router.get('/dashboard', restaurantController.getDashboard);

// Settings routes
router.get('/settings', restaurantController.getSettings);
router.put('/settings', restaurantController.updateSettings);

// Order routes
router.get('/orders', restaurantController.getOrders);
router.post('/orders/:orderId/accept', restaurantController.acceptOrder);
router.post('/orders/:orderId/reject', restaurantController.rejectOrder);
router.put('/orders/:orderId/status', restaurantController.updateOrderStatus);

// Menu routes
router.get('/menu', restaurantController.getMenuItems);
router.post('/menu', restaurantController.addMenuItem);
router.put('/menu/:itemId', restaurantController.updateMenuItem);
router.delete('/menu/:itemId', restaurantController.deleteMenuItem);
router.patch('/menu/:itemId/availability', restaurantController.toggleMenuItemAvailability);

module.exports = router;
