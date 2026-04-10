const express = require('express');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const validateRequest = require('../middleware/validateRequest');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'devsecret';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'devrefreshsecret';
const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '30d';

const generateAccessToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
const generateRefreshToken = (id) => jwt.sign({ id }, REFRESH_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });

const authSchema = Joi.object({
  name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  phone: Joi.string().pattern(/^[0-9+\- ]{7,20}$/).optional().allow('', null)
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

const refreshSchema = Joi.object({
  refreshToken: Joi.string().required()
});

const buildUserPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  address: user.address,
  addresses: user.addresses,
  favorites: user.favorites,
  wallet: user.wallet,
  notifications: user.notifications,
  theme: user.theme,
  avatar: user.avatar,
  role: user.role,
});

// POST /api/auth/register
router.post('/register', authLimiter, validateRequest(authSchema), async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const user = await User.create({ name, email: email.toLowerCase(), password, phone });
    const refreshToken = generateRefreshToken(user._id);
    user.setRefreshToken(refreshToken);
    await user.save();

    const accessToken = generateAccessToken(user._id);
    res.status(201).json({
      message: 'Registration successful',
      token: accessToken,
      refreshToken,
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Register error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', authLimiter, validateRequest(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const refreshToken = generateRefreshToken(user._id);
    user.setRefreshToken(refreshToken);
    await user.save();

    const accessToken = generateAccessToken(user._id);
    res.json({
      message: 'Login successful',
      token: accessToken,
      refreshToken,
      user: buildUserPayload(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', authLimiter, validateRequest(refreshSchema), async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    const user = await User.findById(decoded.id);
    if (!user || !user.verifyRefreshToken(refreshToken)) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);
    user.setRefreshToken(newRefreshToken);
    await user.save();

    res.json({
      message: 'Token refreshed successfully',
      token: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
});

// POST /api/auth/logout
router.post('/logout', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.clearRefreshToken();
    await user.save();
    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ message: 'Server error during logout' });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -refreshToken')
      .populate('favorites', 'name cuisine coverImage rating deliveryTime');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, address, addresses, favorites, wallet, notifications, theme } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (addresses) {
      user.addresses = addresses;
      if (Array.isArray(addresses) && addresses.length) {
        if (!addresses.some((item) => item.isDefault)) {
          addresses[0].isDefault = true;
        }
        const defaultAddress = addresses.find((item) => item.isDefault) || addresses[0];
        user.address = {
          street: defaultAddress.street,
          city: defaultAddress.city,
          state: defaultAddress.state,
          pincode: defaultAddress.pincode
        };
      }
    }
    if (favorites) {
      user.favorites = favorites.map((fav) => {
        if (typeof fav === 'object') return fav._id || fav.id || fav;
        return fav;
      });
    }
    if (wallet) {
      user.wallet = {
        ...user.wallet?.toObject?.(),
        ...wallet
      };
    }
    if (notifications) {
      user.notifications = {
        ...user.notifications,
        ...notifications
      };
    }
    if (theme) {
      user.theme = theme;
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .select('-password -refreshToken')
      .populate('favorites', 'name cuisine coverImage rating deliveryTime');

    res.json({
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
