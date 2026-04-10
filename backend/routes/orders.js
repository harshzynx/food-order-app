const express = require('express');
const Joi = require('joi');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const { addOrderJob, scheduleAutoCancel } = require('../queue/orderQueue');
const { emitOrderEvent } = require('../socket');

const router = express.Router();

const orderSchema = Joi.object({
  restaurantId: Joi.string().required(),
  items: Joi.array()
    .items(
      Joi.object({
        menuItemId: Joi.string().required(),
        name: Joi.string().required(),
        price: Joi.number().positive().required(),
        quantity: Joi.number().integer().min(1).required(),
        image: Joi.string().allow('', null).optional(),
        isVeg: Joi.boolean().required()
      })
    )
    .min(1)
    .required(),
  deliveryAddress: Joi.object({
    street: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    pincode: Joi.string().required()
  }).required(),
  paymentMethod: Joi.string().valid('cash', 'upi', 'card').optional(),
  notes: Joi.string().allow('', null).optional()
});

// POST /api/orders - Create new order
router.post('/', protect, validateRequest(orderSchema), async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethod, notes } = req.body;

    if (!restaurantId || !items || items.length === 0) {
      return res.status(400).json({ message: 'Restaurant and items are required' });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const restaurantIsOpen = restaurant.isOpen && restaurant.settings?.kitchenStatus !== 'closed';
    if (!restaurantIsOpen) {
      return res.status(400).json({ message: 'Restaurant is currently closed' });
    }

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (subtotal < restaurant.minimumOrder) {
      return res.status(400).json({
        message: `Minimum order amount is ₹${restaurant.minimumOrder}`
      });
    }

    const order = await Order.create({
      user: req.user._id,
      restaurant: restaurantId,
      restaurantName: restaurant.name,
      items,
      subtotal,
      deliveryFee: 0,
      distanceKm: 0,
      trackingUrl: '',
      tax: 0,
      total: 0,
      deliveryAddress: deliveryAddress || req.user.address,
      paymentMethod: paymentMethod || 'cash',
      paymentStatus: 'pending',
      estimatedDelivery: '',
      notes,
      status: 'queued',
    });

    await addOrderJob(order._id, {
      restaurantId,
      items,
      deliveryAddress: deliveryAddress || req.user.address,
      paymentMethod: paymentMethod || 'cash',
      notes,
    });

    if (!restaurant.settings?.autoAcceptOrders) {
      await scheduleAutoCancel(order._id);
    }

    res.status(201).json({ message: 'Order placed successfully!', order });
  } catch (error) {
    console.error('Order create error:', error);
    res.status(500).json({ message: 'Server error while placing order' });
  }
});

// GET /api/orders - Get user's orders
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('restaurant', 'name image address');

    res.json({ orders });
  } catch (error) {
    console.error('Orders fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/orders/:id - Get single order
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('restaurant', 'name image address phone');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Order detail error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/orders/:id/confirm-payment - Confirm payment for order
router.post('/:id/confirm-payment', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (order.paymentStatus === 'confirmed') {
      return res.status(400).json({ message: 'Payment already confirmed' });
    }

    order.paymentStatus = 'confirmed';
    order.paymentReference = `PAY-${Date.now()}`;
    await order.save();

    emitOrderEvent(order._id, 'paymentConfirmed', {
      orderId: order._id,
      paymentStatus: order.paymentStatus,
      order,
    });

    res.json({ message: 'Payment confirmed', order });
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/orders/:id/cancel - Cancel order
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (['delivered', 'out_for_delivery'].includes(order.status)) {
      return res.status(400).json({ message: 'Cannot cancel order at this stage' });
    }

    order.status = 'cancelled';
    await order.save();
    emitOrderEvent(order._id, 'orderStatusUpdated', {
      orderId: order._id,
      status: order.status,
      order,
    });

    res.json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    console.error('Order cancel error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
