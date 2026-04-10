const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { encryptData, decryptData } = require('../utils/cryptoUtils');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters']
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  addresses: [
    {
      label: { type: String, default: 'Home' },
      street: String,
      city: String,
      state: String,
      pincode: String,
      isDefault: { type: Boolean, default: false }
    }
  ],
  favorites: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant'
    }
  ],
  wallet: {
    balance: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    }
  },
  theme: {
    type: String,
    enum: ['light', 'dark'],
    default: 'light'
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'restaurant', 'delivery'],
    default: 'user'
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  },
  refreshToken: String
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Ensure a primary address is always set when using addresses array
userSchema.pre('save', function() {
  if (this.addresses && this.addresses.length) {
    if (!this.addresses.some((address) => address.isDefault)) {
      this.addresses[0].isDefault = true;
    }
    const defaultAddress = this.addresses.find((address) => address.isDefault) || this.addresses[0];
    this.address = {
      street: defaultAddress.street,
      city: defaultAddress.city,
      state: defaultAddress.state,
      pincode: defaultAddress.pincode
    };
  }
});

// Compare password
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Manage refresh tokens securely
userSchema.methods.setRefreshToken = function(token) {
  this.refreshToken = token ? encryptData(token) : undefined;
};

userSchema.methods.verifyRefreshToken = function(token) {
  if (!this.refreshToken || !token) return false;
  try {
    const decrypted = decryptData(this.refreshToken);
    return decrypted === token;
  } catch (error) {
    return false;
  }
};

userSchema.methods.clearRefreshToken = function() {
  this.refreshToken = undefined;
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.refreshToken;
  return user;
};

module.exports = mongoose.model('User', userSchema);