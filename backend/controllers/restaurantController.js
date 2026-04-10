const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const Restaurants = require('../models/Restaurants');
const { emitOrderEvent } = require('../socket');
const { assignDeliveryPartner } = require('../queue/orderQueue');

const isTimeBetween = (current, start, end) => {
  if (!start || !end) return true;
  const [currH, currM] = current.split(':').map(Number);
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const currMinutes = currH * 60 + currM;
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes <= endMinutes) {
    return currMinutes >= startMinutes && currMinutes <= endMinutes;
  }
  return currMinutes >= startMinutes || currMinutes <= endMinutes;
};

const getCurrentTime = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

// Get restaurant dashboard data
exports.getDashboard = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;

    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID not found',
      });
    }

    const restaurant = await Restaurants.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    // Get orders stats
    const totalOrders = await Order.countDocuments({ restaurant: restaurantId });
    const todayOrders = await Order.countDocuments({
      restaurant: restaurantId,
      createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    });
    const pendingOrders = await Order.countDocuments({
      restaurant: restaurantId,
      status: 'pending',
    });
    const completedOrders = await Order.countDocuments({
      restaurant: restaurantId,
      status: 'delivered',
    });

    res.status(200).json({
      success: true,
      data: {
        restaurant: {
          name: restaurant.name,
          rating: restaurant.rating || 4.5,
          totalOrders,
          pendingOrders,
          completedOrders,
          totalMenuItems: restaurant.menu?.length || 0,
        },
        stats: {
          todayOrders,
          acceptanceRate: 95,
          averagePrepTime: 22,
        },
      },
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
    });
  }
};

// Get restaurant orders
exports.getOrders = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    const { status } = req.query;

    if (!restaurantId) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant ID not found',
      });
    }

    let query = { restaurant: restaurantId };
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
    });
  }
};

// Get restaurant settings
exports.getSettings = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    if (!restaurantId) {
      return res.status(400).json({ success: false, message: 'Restaurant ID not found' });
    }

    const restaurant = await Restaurant.findById(restaurantId).select('settings name isOpen');
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    res.status(200).json({ success: true, data: restaurant });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch restaurant settings' });
  }
};

// Update restaurant settings
exports.updateSettings = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    const { settings } = req.body;

    if (!restaurantId) {
      return res.status(400).json({ success: false, message: 'Restaurant ID not found' });
    }

    const update = {};
    if (settings) {
      update.settings = settings;
      if (settings.kitchenStatus) {
        update.isOpen = settings.kitchenStatus === 'open';
      }
    }

    const restaurant = await Restaurant.findByIdAndUpdate(restaurantId, update, { new: true });
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    res.status(200).json({ success: true, message: 'Settings updated', data: restaurant.settings });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to update restaurant settings' });
  }
};

// Accept order
exports.acceptOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const restaurantId = req.user?.restaurantId;

    const order = await Order.findOneAndUpdate(
      { _id: orderId, restaurant: restaurantId },
      { status: 'confirmed', acceptedAt: new Date() },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    emitOrderEvent(order._id, 'orderStatusUpdated', {
      orderId: order._id,
      status: order.status,
      order,
    });

    const assignedOrder = await assignDeliveryPartner(order);
    if (assignedOrder) {
      emitOrderEvent(assignedOrder._id, 'orderStatusUpdated', {
        orderId: assignedOrder._id,
        status: assignedOrder.status,
        order: assignedOrder,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Order accepted',
      data: assignedOrder || order,
    });
  } catch (error) {
    console.error('Accept order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to accept order',
    });
  }
};

// Reject order
exports.rejectOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason } = req.body;
    const restaurantId = req.user?.restaurantId;

    const order = await Order.findOneAndUpdate(
      { _id: orderId, restaurant: restaurantId },
      { status: 'rejected', rejectionReason: reason },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // TODO: Refund payment to customer
    // TODO: Send rejection notification

    emitOrderEvent(order._id, 'orderStatusUpdated', {
      orderId: order._id,
      status: order.status,
      order,
    });

    res.status(200).json({
      success: true,
      message: 'Order rejected',
      data: order,
    });
  } catch (error) {
    console.error('Reject order error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reject order',
    });
  }
};

// Update order status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const restaurantId = req.user?.restaurantId;

    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const order = await Order.findOneAndUpdate(
      { _id: orderId, restaurant: restaurantId },
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found',
      });
    }

    // TODO: Send real-time notification to customer
    // TODO: Update delivery partner tracking

    emitOrderEvent(order._id, 'orderStatusUpdated', {
      orderId: order._id,
      status: order.status,
      order,
    });

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update order status',
    });
  }
};

// Get menu items
exports.getMenuItems = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    const currentTime = getCurrentTime();
    const dynamicSlot = (restaurant.settings?.dynamicPricing || []).find(
      (slot) => slot.active && isTimeBetween(currentTime, slot.from, slot.to)
    );

    const menu = restaurant.menu.map((item) => {
      const baseItem = item.toObject ? item.toObject() : item;
      const isScheduled = baseItem.scheduleEnabled && baseItem.availableFrom && baseItem.availableTo;
      const availableNow = baseItem.available && (!isScheduled || isTimeBetween(currentTime, baseItem.availableFrom, baseItem.availableTo));
      const dynamicPrice = dynamicSlot ? Math.max(1, Math.round(baseItem.price * dynamicSlot.multiplier)) : baseItem.price;

      return {
        ...baseItem,
        available: availableNow,
        basePrice: baseItem.price,
        price: dynamicPrice,
        dynamicPricingLabel: dynamicSlot ? `${dynamicSlot.label} x${dynamicSlot.multiplier}` : '',
      };
    });

    res.status(200).json({
      success: true,
      data: menu,
    });
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu items',
    });
  }
};

// Add menu item
exports.addMenuItem = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    const { name, description, price, category, available, spicy, bestseller, scheduleEnabled, availableFrom, availableTo } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name and price are required',
      });
    }

    const newItem = {
      _id: new Date().getTime(),
      name,
      description,
      price,
      category,
      available: available !== false,
      spicy: spicy || 1,
      bestseller: bestseller || false,
      scheduleEnabled: !!scheduleEnabled,
      availableFrom: availableFrom || '',
      availableTo: availableTo || ''
    };

    const restaurant = await Restaurant.findByIdAndUpdate(
      restaurantId,
      { $push: { menu: newItem } },
      { new: true }
    );

    res.status(201).json({
      success: true,
      message: 'Menu item added',
      data: newItem,
    });
  } catch (error) {
    console.error('Add menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add menu item',
    });
  }
};

// Update menu item
exports.updateMenuItem = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    const { itemId } = req.params;
    const { name, description, price, category, available, spicy, bestseller, scheduleEnabled, availableFrom, availableTo } = req.body;

    const restaurant = await Restaurant.findByIdAndUpdate(
      restaurantId,
      {
        $set: {
          'menu.$[elem].name': name,
          'menu.$[elem].description': description,
          'menu.$[elem].price': price,
          'menu.$[elem].category': category,
          'menu.$[elem].available': available,
          'menu.$[elem].spicy': spicy,
          'menu.$[elem].bestseller': bestseller,
          'menu.$[elem].scheduleEnabled': !!scheduleEnabled,
          'menu.$[elem].availableFrom': availableFrom || '',
          'menu.$[elem].availableTo': availableTo || '',
        },
      },
      {
        arrayFilters: [{ 'elem._id': itemId }],
        new: true,
      }
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Menu item updated',
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update menu item',
    });
  }
};

// Delete menu item
exports.deleteMenuItem = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    const { itemId } = req.params;

    await Restaurants.findByIdAndUpdate(
      restaurantId,
      { $pull: { menu: { _id: itemId } } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Menu item deleted',
    });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete menu item',
    });
  }
};

// Toggle menu item availability
exports.toggleMenuItemAvailability = async (req, res) => {
  try {
    const restaurantId = req.user?.restaurantId;
    const { itemId } = req.params;

    const restaurant = await Restaurants.findById(restaurantId);
    const item = restaurant.menu.find(m => m._id.toString() === itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found',
      });
    }

    await Restaurants.findByIdAndUpdate(
      restaurantId,
      {
        $set: {
          'menu.$[elem].available': !item.available,
        },
      },
      {
        arrayFilters: [{ 'elem._id': itemId }],
        new: true,
      }
    );

    res.status(200).json({
      success: true,
      message: `Item ${!item.available ? 'marked as available' : 'marked as unavailable'}`,
    });
  } catch (error) {
    console.error('Toggle availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle availability',
    });
  }
};
