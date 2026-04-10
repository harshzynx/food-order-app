const Queue = require('bull');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const { calculateDeliveryMetrics } = require('../controllers/deliveryController');
const { emitOrderEvent } = require('../socket');

const REDIS_URL = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
const AUTO_CANCEL_DELAY = Number(process.env.ORDER_AUTO_CANCEL_DELAY_MS) || 20 * 60 * 1000;

const orderQueue = new Queue('order-queue', REDIS_URL);

const isCancellableStatus = (status) => ['queued', 'pending', 'processing'].includes(status);

const assignDeliveryPartner = async (order) => {
  const deliveryPartner = {
    partnerId: `dp_${Date.now()}`,
    name: 'Swift Rider',
    phone: '+91 98765 43210',
  };

  return Order.findByIdAndUpdate(
    order._id,
    {
      deliveryPartner,
      deliveryAssignedAt: new Date(),
    },
    { new: true }
  );
};

const processOrder = async (job) => {
  const { orderId, restaurantId, items, deliveryAddress, paymentMethod, notes } = job.data;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error('Order not found');
  }

  await Order.findByIdAndUpdate(orderId, { status: 'processing' });
  emitOrderEvent(orderId, 'orderStatusUpdated', {
    orderId,
    status: 'processing',
    order: { ...order.toObject(), status: 'processing' },
  });

  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new Error('Restaurant not found');
  }

  const restaurantIsOpen = restaurant.isOpen && restaurant.settings?.kitchenStatus !== 'closed';
  if (!restaurantIsOpen) {
    throw new Error('Restaurant is currently closed');
  }

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (subtotal < restaurant.minimumOrder) {
    throw new Error(`Minimum order amount is ₹${restaurant.minimumOrder}`);
  }

  const estimate = await calculateDeliveryMetrics(restaurant, deliveryAddress);
  const deliveryFee = estimate.fee;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;
  const status = restaurant.settings?.autoAcceptOrders ? 'confirmed' : 'pending';
  const acceptedAt = restaurant.settings?.autoAcceptOrders ? new Date() : null;

  const updatedOrder = await Order.findByIdAndUpdate(
    orderId,
    {
      subtotal,
      deliveryFee,
      distanceKm: estimate.distanceKm,
      trackingUrl: estimate.trackingUrl,
      tax,
      total,
      estimatedDelivery: estimate.eta,
      status,
      acceptedAt,
    },
    { new: true }
  );

  if (!updatedOrder) {
    throw new Error('Failed to update order after queue processing');
  }

  emitOrderEvent(orderId, 'orderStatusUpdated', {
    orderId,
    status: updatedOrder.status,
    order: updatedOrder,
  });

  let activeOrder = updatedOrder;
  if (updatedOrder.status === 'confirmed' && !updatedOrder.deliveryPartner) {
    activeOrder = await assignDeliveryPartner(updatedOrder);
    emitOrderEvent(orderId, 'orderStatusUpdated', {
      orderId,
      status: activeOrder.status,
      order: activeOrder,
    });
  }

  if (!restaurant.settings?.autoAcceptOrders) {
    await scheduleAutoCancel(orderId);
  }

  return activeOrder;
};

const processAutoCancel = async (job) => {
  const { orderId } = job.data;
  const order = await Order.findById(orderId);

  if (!order || !isCancellableStatus(order.status)) {
    return order;
  }

  order.status = 'cancelled';
  order.notes = order.notes ? `${order.notes} (Auto-cancelled after timeout)` : 'Auto-cancelled after timeout';
  await order.save();

  emitOrderEvent(orderId, 'orderStatusUpdated', {
    orderId,
    status: order.status,
    order,
  });

  return order;
};

orderQueue.process('processOrder', 5, processOrder);
orderQueue.process('autoCancelOrder', processAutoCancel);

orderQueue.on('failed', async (job, err) => {
  if (job.name !== 'processOrder') return;

  const { orderId } = job.data || {};
  const attempts = job.opts.attempts || 0;

  if (!orderId) return;

  if (job.attemptsMade >= attempts) {
    await Order.findByIdAndUpdate(orderId, { status: 'failed' });
    emitOrderEvent(orderId, 'orderStatusUpdated', {
      orderId,
      status: 'failed',
      order: await Order.findById(orderId),
    });
  }
});

const addOrderJob = async (orderId, payload) => {
  return orderQueue.add('processOrder', { orderId, ...payload }, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: true,
    removeOnFail: false,
  });
};

const scheduleAutoCancel = async (orderId) => {
  return orderQueue.add('autoCancelOrder', { orderId }, {
    delay: AUTO_CANCEL_DELAY,
    attempts: 1,
    removeOnComplete: true,
    removeOnFail: true,
  });
};

module.exports = {
  addOrderJob,
  scheduleAutoCancel,
  assignDeliveryPartner,
  orderQueue,
};
