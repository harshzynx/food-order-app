const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: String,
  description: String,
  price: Number,
  category: String,
  isVeg: Boolean,
  calories: Number,
  rating: Number,
  image: String,
  available: {
    type: Boolean,
    default: true
  },
  scheduleEnabled: {
    type: Boolean,
    default: false
  },
  availableFrom: {
    type: String,
    default: ''
  },
  availableTo: {
    type: String,
    default: ''
  }
});

const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  cuisine: [String],
  image: String,
  coverImage: String,
  rating: {
    type: Number,
    default: 0
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  deliveryTime: String,
  deliveryFee: Number,
  minimumOrder: Number,
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  phone: String,
  isOpen: {
    type: Boolean,
    default: true
  },
  tags: [String],
  featured: {
    type: Boolean,
    default: false
  },
  settings: {
    kitchenStatus: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open'
    },
    autoAcceptOrders: {
      type: Boolean,
      default: false
    },
    dynamicPricing: [
      {
        label: String,
        from: String,
        to: String,
        multiplier: {
          type: Number,
          default: 1
        },
        active: {
          type: Boolean,
          default: true
        }
      }
    ]
  },
  menu: [menuItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
