const Order = require('../models/Order');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const PaymentSettings = require('../models/PaymentSettings');
const { emitOrderEvent } = require('../socket');

// Get admin dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const totalUsers = await User.countDocuments();
    const activeRestaurants = await Restaurant.countDocuments({ isOpen: true });

    // Get today's stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow }
    });
    const todayRevenue = await Order.aggregate([
      { $match: { status: 'delivered', createdAt: { $gte: today, $lt: tomorrow } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
        totalUsers,
        activeRestaurants,
        todayOrders,
        todayRevenue: todayRevenue[0]?.total || 0,
      },
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard statistics',
    });
  }
};

// Get all orders for admin
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (status && status !== 'all') {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .populate('restaurant', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch orders',
    });
  }
};

// Update order status (admin override)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
      });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true }
    ).populate('user', 'name email').populate('restaurant', 'name');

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

// Get all users for admin
exports.getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (role && role !== 'all') {
      query.role = role;
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
    });
  }
};

// Update user role/status
exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, isActive } = req.body;

    const validRoles = ['user', 'admin', 'restaurant', 'delivery'];
    if (role && !validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      });
    }

    const updateData = {};
    if (role) updateData.role = role;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
    });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
    });
  }
};

// Get all restaurants for admin
exports.getAllRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    console.error('Get all restaurants error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch restaurants',
    });
  }
};

// Update restaurant status
exports.updateRestaurant = async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const { isOpen, featured } = req.body;

    const updateData = {};
    if (typeof isOpen === 'boolean') updateData.isOpen = isOpen;
    if (typeof featured === 'boolean') updateData.featured = featured;

    const restaurant = await Restaurant.findByIdAndUpdate(
      restaurantId,
      updateData,
      { new: true }
    );

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Restaurant updated successfully',
      data: restaurant,
    });
  } catch (error) {
    console.error('Update restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update restaurant',
    });
  }
};

// Get payment history
exports.getPaymentHistory = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const orders = await Order.find({
      status: { $in: ['delivered', 'out_for_delivery'] }
    })
      .populate('user', 'name email')
      .populate('restaurant', 'name')
      .select('user restaurant total paymentMethod createdAt status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Order.countDocuments({
      status: { $in: ['delivered', 'out_for_delivery'] }
    });

    res.status(200).json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get payment history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment history',
    });
  }
};

// Get sales reports
exports.getSalesReports = async (req, res) => {
  try {
    const { period = 'daily', startDate, endDate } = req.query;

    let groupBy;
    switch (period) {
      case 'daily':
        groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
        break;
      case 'weekly':
        groupBy = { $dateToString: { format: '%Y-%U', date: '$createdAt' } };
        break;
      case 'monthly':
        groupBy = { $dateToString: { format: '%Y-%m', date: '$createdAt' } };
        break;
      default:
        groupBy = { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };
    }

    const matchQuery = { status: 'delivered' };
    if (startDate && endDate) {
      matchQuery.createdAt = {
        $gte: new Date(`${startDate}T00:00:00.000Z`),
        $lte: new Date(`${endDate}T23:59:59.999Z`)
      };
    }

    const reports = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: groupBy,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          averageOrderValue: { $avg: '$total' }
        }
      },
      { $sort: { '_id': -1 } },
      { $limit: 30 }
    ]);

    const itemSales = await Order.aggregate([
      { $match: matchQuery },
      { $unwind: '$items' },
      {
        $group: {
          _id: {
            itemId: '$items.menuItemId',
            name: '$items.name'
          },
          quantitySold: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { quantitySold: -1, revenue: -1 } },
      { $limit: 10 },
      {
        $project: {
          _id: 0,
          itemId: '$_id.itemId',
          name: '$_id.name',
          quantitySold: 1,
          revenue: 1
        }
      }
    ]);

    const userBehavior = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalOrderValue: { $sum: '$total' },
          totalItems: {
            $sum: {
              $reduce: {
                input: '$items',
                initialValue: 0,
                in: { $add: ['$$value', '$$this.quantity'] }
              }
            }
          },
          users: { $addToSet: '$user' }
        }
      }
    ]);

    const behaviorStats = userBehavior[0] || {
      totalOrders: 0,
      totalOrderValue: 0,
      totalItems: 0,
      users: []
    };

    const topCustomers = await Order.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$user',
          orders: { $sum: 1 },
          spent: { $sum: '$total' }
        }
      },
      { $sort: { orders: -1, spent: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: { $ifNull: ['$user.name', 'Unknown'] },
          email: '$user.email',
          orders: 1,
          spent: 1
        }
      }
    ]);

    const newUsersMatch = {};
    if (startDate && endDate) {
      newUsersMatch.createdAt = {
        $gte: new Date(`${startDate}T00:00:00.000Z`),
        $lte: new Date(`${endDate}T23:59:59.999Z`)
      };
    }

    const newUsers = await User.countDocuments(newUsersMatch);

    res.status(200).json({
      success: true,
      data: {
        reports,
        topSellingItems: itemSales,
        userBehavior: {
          totalOrders: behaviorStats.totalOrders,
          averageItemsPerOrder: behaviorStats.totalOrders ? behaviorStats.totalItems / behaviorStats.totalOrders : 0,
          averageOrderValue: behaviorStats.totalOrders ? behaviorStats.totalOrderValue / behaviorStats.totalOrders : 0,
          activeUsers: behaviorStats.users.length,
          newUsers,
          topCustomers
        }
      },
      period,
    });
  } catch (error) {
    console.error('Get sales reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sales reports',
    });
  }
};

// Get food items across all restaurants
exports.getAllFoodItems = async (req, res) => {
  try {
    const restaurants = await Restaurant.find({}, 'name menu')
      .sort({ name: 1 });

    const allItems = [];
    restaurants.forEach(restaurant => {
      restaurant.menu.forEach(item => {
        allItems.push({
          ...item.toObject(),
          restaurantName: restaurant.name,
          restaurantId: restaurant._id,
        });
      });
    });

    res.status(200).json({
      success: true,
      data: allItems,
    });
  } catch (error) {
    console.error('Get all food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch food items',
    });
  }
};

// Update food item across restaurants
exports.updateFoodItem = async (req, res) => {
  try {
    const { restaurantId, itemId } = req.params;
    const { name, description, price, category, available, spicy, bestseller } = req.body;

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
        message: 'Restaurant or item not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Food item updated successfully',
    });
  } catch (error) {
    console.error('Update food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update food item',
    });
  }
};

// Delete food item
exports.deleteFoodItem = async (req, res) => {
  try {
    const { restaurantId, itemId } = req.params;

    await Restaurant.findByIdAndUpdate(
      restaurantId,
      { $pull: { menu: { _id: itemId } } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Food item deleted successfully',
    });
  } catch (error) {
    console.error('Delete food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete food item',
    });
  }
};
