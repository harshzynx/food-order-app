const express = require('express');
const Restaurant = require('../models/Restaurant');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/restaurants - Get all restaurants
router.get('/', async (req, res) => {
  try {
    const { search, cuisine, sort } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { cuisine: { $in: [new RegExp(search, 'i')] } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    if (cuisine) {
      query.cuisine = { $in: [new RegExp(cuisine, 'i')] };
    }

    let sortOption = {};
    if (sort === 'rating') sortOption = { rating: -1 };
    else if (sort === 'deliveryTime') sortOption = { deliveryTime: 1 };
    else if (sort === 'deliveryFee') sortOption = { deliveryFee: 1 };
    else sortOption = { featured: -1, rating: -1 };

    const restaurants = await Restaurant.find(query).sort(sortOption);
    res.json({ restaurants, count: restaurants.length });
  } catch (error) {
    console.error('Restaurants fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/restaurants/featured - Get featured restaurants
router.get('/featured', async (req, res) => {
  try {
    const restaurants = await Restaurant.find({ featured: true }).limit(6);
    res.json({ restaurants });
  } catch (error) {
    console.error('Featured restaurants error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/restaurants/:id - Get single restaurant
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json({ restaurant });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    console.error('Restaurant fetch error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/restaurants/:id/menu - Get restaurant menu
router.get('/:id/menu', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).select('menu name');
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    const menuByCategory = {};
    restaurant.menu.forEach(item => {
      if (!menuByCategory[item.category]) {
        menuByCategory[item.category] = [];
      }
      menuByCategory[item.category].push(item);
    });

    res.json({ menu: restaurant.menu, menuByCategory, restaurantName: restaurant.name });
  } catch (error) {
    console.error('Restaurant menu error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
