const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  },
  name: String,
  price: Number,
  quantity: Number,
  image: String,
  isVeg: Boolean
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Restaurant'
  },
  restaurantName: String,
  items: [orderItemSchema],
  subtotal: Number,
  deliveryFee: Number,
  tax: Number,
  total: Number,
  distanceKm: Number,
  trackingUrl: String,
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  paymentMethod: {
    type: String,
    default: 'cash'
  },
  estimatedDelivery: String,
  paymentStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentReference: String,
  deliveryPartner: {
    partnerId: String,
    name: String,
    phone: String
  },
  deliveryAssignedAt: Date,
  notes: String,
  status: {
    type: String,
    enum: ['queued', 'processing', 'pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'failed', 'rejected', 'cancelled'],
    default: 'queued'
  },
  acceptedAt: Date,
  startedAt: Date,
  readyAt: Date,
  rejectionReason: String
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
