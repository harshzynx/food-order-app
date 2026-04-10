const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Restaurant = require('./models/Restaurant');
const User = require('./models/User');

dotenv.config();

const restaurants = [
  {
    name: "Spice Garden",
    description: "Authentic Indian cuisine with rich spices and traditional recipes passed down through generations. Experience the true flavors of India.",
    cuisine: ["Indian", "North Indian", "Mughlai"],
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
    coverImage: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800",
    rating: 4.5,
    totalReviews: 2340,
    deliveryTime: "25-35 min",
    deliveryFee: 30,
    minimumOrder: 150,
    address: { street: "MG Road", city: "Rajkot", state: "Gujarat", pincode: "360001" },
    phone: "+91 98765 43210",
    isOpen: true,
    tags: ["spicy", "Indian", "curry", "biryani"],
    featured: true,
    menu: [
      { name: "Butter Chicken", description: "Tender chicken in rich buttery tomato gravy with aromatic spices", price: 280, category: "Main Course", isVeg: false, calories: 450, rating: 4.8 },
      { name: "Dal Makhani", description: "Slow-cooked black lentils in creamy tomato butter sauce", price: 220, category: "Main Course", isVeg: true, calories: 380, rating: 4.6 },
      { name: "Paneer Tikka", description: "Marinated cottage cheese grilled in tandoor with peppers and onions", price: 260, category: "Starters", isVeg: true, calories: 320, rating: 4.7 },
      { name: "Chicken Biryani", description: "Fragrant basmati rice layered with spiced chicken and caramelized onions", price: 320, category: "Rice & Biryani", isVeg: false, calories: 650, rating: 4.9 },
      { name: "Veg Biryani", description: "Aromatic basmati rice cooked with seasonal vegetables and whole spices", price: 240, category: "Rice & Biryani", isVeg: true, calories: 520, rating: 4.5 },
      { name: "Garlic Naan", description: "Soft bread baked in tandoor with garlic and butter", price: 60, category: "Breads", isVeg: true, calories: 180, rating: 4.6 },
      { name: "Samosa (2 pcs)", description: "Crispy pastry filled with spiced potatoes and peas", price: 60, category: "Starters", isVeg: true, calories: 200, rating: 4.4 },
      { name: "Gulab Jamun", description: "Soft milk solid dumplings soaked in rose-flavored sugar syrup", price: 80, category: "Desserts", isVeg: true, calories: 280, rating: 4.7 },
      { name: "Mango Lassi", description: "Refreshing yogurt-based drink blended with fresh mango pulp", price: 90, category: "Beverages", isVeg: true, calories: 220, rating: 4.8 },
      { name: "Mutton Rogan Josh", description: "Slow-cooked tender mutton in Kashmiri style aromatic gravy", price: 380, category: "Main Course", isVeg: false, calories: 520, rating: 4.7 }
    ]
  },
  {
    name: "Burger Barn",
    description: "Gourmet burgers crafted with 100% fresh ingredients, hand-pressed patties, and house-made sauces. The ultimate burger experience.",
    cuisine: ["American", "Fast Food", "Burgers"],
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    coverImage: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800",
    rating: 4.3,
    totalReviews: 1876,
    deliveryTime: "20-30 min",
    deliveryFee: 25,
    minimumOrder: 100,
    address: { street: "Kalawad Road", city: "Rajkot", state: "Gujarat", pincode: "360005" },
    phone: "+91 98765 43211",
    isOpen: true,
    tags: ["burgers", "fast food", "shakes", "fries"],
    featured: true,
    menu: [
      { name: "Classic Smash Burger", description: "Double smashed beef patty with American cheese, pickles, onions and special sauce", price: 249, category: "Burgers", isVeg: false, calories: 680, rating: 4.8 },
      { name: "Crispy Chicken Burger", description: "Crispy fried chicken fillet with coleslaw, jalapeños and honey mustard", price: 229, category: "Burgers", isVeg: false, calories: 620, rating: 4.6 },
      { name: "Veggie Delight Burger", description: "Beetroot and black bean patty with avocado, lettuce and sriracha mayo", price: 199, category: "Burgers", isVeg: true, calories: 480, rating: 4.4 },
      { name: "BBQ Bacon Burger", description: "Beef patty with crispy bacon, BBQ sauce, cheddar and fried onion rings", price: 289, category: "Burgers", isVeg: false, calories: 780, rating: 4.7 },
      { name: "Loaded Fries", description: "Crispy fries topped with cheese sauce, jalapeños and chipotle mayo", price: 149, category: "Sides", isVeg: true, calories: 450, rating: 4.5 },
      { name: "Onion Rings", description: "Golden crispy onion rings served with dipping sauce", price: 119, category: "Sides", isVeg: true, calories: 320, rating: 4.3 },
      { name: "Chocolate Shake", description: "Thick and creamy chocolate milkshake topped with whipped cream", price: 159, category: "Beverages", isVeg: true, calories: 380, rating: 4.8 },
      { name: "Strawberry Shake", description: "Fresh strawberry milkshake blended with vanilla ice cream", price: 159, category: "Beverages", isVeg: true, calories: 350, rating: 4.6 },
      { name: "Chicken Wings (6 pcs)", description: "Spicy buffalo wings with blue cheese dipping sauce", price: 249, category: "Starters", isVeg: false, calories: 520, rating: 4.7 }
    ]
  },
  {
    name: "Pizza Palazzo",
    description: "Artisanal wood-fired pizzas made with imported Italian ingredients, sourdough base and fresh mozzarella. Napoli-style pizzas in the heart of the city.",
    cuisine: ["Italian", "Pizza", "Pasta"],
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
    coverImage: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
    rating: 4.6,
    totalReviews: 3102,
    deliveryTime: "30-40 min",
    deliveryFee: 35,
    minimumOrder: 200,
    address: { street: "Yagnik Road", city: "Rajkot", state: "Gujarat", pincode: "360001" },
    phone: "+91 98765 43212",
    isOpen: true,
    tags: ["pizza", "italian", "pasta", "wood-fired"],
    featured: true,
    menu: [
      { name: "Margherita", description: "San Marzano tomato sauce, fresh mozzarella, basil and extra virgin olive oil", price: 279, category: "Pizzas", isVeg: true, calories: 580, rating: 4.7 },
      { name: "Pepperoni Supreme", description: "Double pepperoni, mozzarella and our signature tomato sauce on sourdough base", price: 349, category: "Pizzas", isVeg: false, calories: 720, rating: 4.8 },
      { name: "BBQ Chicken Pizza", description: "Grilled chicken, caramelized onions, BBQ sauce and mozzarella", price: 369, category: "Pizzas", isVeg: false, calories: 680, rating: 4.6 },
      { name: "Four Cheese", description: "Mozzarella, cheddar, parmesan and gorgonzola on white garlic sauce", price: 359, category: "Pizzas", isVeg: true, calories: 740, rating: 4.9 },
      { name: "Veggie Supremo", description: "Bell peppers, mushrooms, olives, red onions and sun-dried tomatoes", price: 299, category: "Pizzas", isVeg: true, calories: 520, rating: 4.5 },
      { name: "Spaghetti Carbonara", description: "Pasta with pancetta, eggs, parmesan and black pepper in creamy sauce", price: 299, category: "Pasta", isVeg: false, calories: 620, rating: 4.7 },
      { name: "Penne Arrabbiata", description: "Penne pasta in spicy tomato sauce with garlic and red chilli", price: 249, category: "Pasta", isVeg: true, calories: 480, rating: 4.4 },
      { name: "Garlic Bread", description: "Toasted sourdough with herb garlic butter and parmesan", price: 99, category: "Sides", isVeg: true, calories: 280, rating: 4.6 },
      { name: "Caesar Salad", description: "Romaine lettuce, croutons, parmesan with house-made Caesar dressing", price: 199, category: "Salads", isVeg: true, calories: 280, rating: 4.5 },
      { name: "Tiramisu", description: "Classic Italian dessert with mascarpone, espresso and cocoa", price: 179, category: "Desserts", isVeg: true, calories: 380, rating: 4.8 }
    ]
  },
  {
    name: "Sushi Sakura",
    description: "Premium Japanese dining experience with fresh sashimi, hand-rolled sushi and authentic ramen. Bringing the taste of Japan to your doorstep.",
    cuisine: ["Japanese", "Sushi", "Asian"],
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400",
    coverImage: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800",
    rating: 4.7,
    totalReviews: 1654,
    deliveryTime: "35-45 min",
    deliveryFee: 50,
    minimumOrder: 300,
    address: { street: "Race Course Road", city: "Rajkot", state: "Gujarat", pincode: "360001" },
    phone: "+91 98765 43213",
    isOpen: true,
    tags: ["sushi", "japanese", "ramen", "asian", "premium"],
    featured: true,
    menu: [
      { name: "Salmon Nigiri (4 pcs)", description: "Premium Atlantic salmon over seasoned sushi rice with wasabi", price: 380, category: "Nigiri & Sashimi", isVeg: false, calories: 240, rating: 4.9 },
      { name: "Tuna Sashimi (6 pcs)", description: "Fresh bluefin tuna slices with pickled ginger and wasabi", price: 480, category: "Nigiri & Sashimi", isVeg: false, calories: 180, rating: 4.8 },
      { name: "Dragon Roll", description: "Shrimp tempura roll topped with avocado, eel sauce and sesame", price: 420, category: "Rolls", isVeg: false, calories: 380, rating: 4.7 },
      { name: "Spicy Tuna Roll", description: "Fresh tuna with spicy mayo, cucumber and tobiko", price: 380, category: "Rolls", isVeg: false, calories: 320, rating: 4.8 },
      { name: "Avocado Roll (Veg)", description: "Creamy avocado with cucumber and pickled radish", price: 260, category: "Rolls", isVeg: true, calories: 240, rating: 4.5 },
      { name: "Tonkotsu Ramen", description: "Rich pork bone broth with chashu pork, soft-boiled egg, nori and bamboo shoots", price: 380, category: "Ramen", isVeg: false, calories: 680, rating: 4.9 },
      { name: "Miso Ramen (Veg)", description: "White miso broth with tofu, corn, mushrooms and green onions", price: 300, category: "Ramen", isVeg: true, calories: 480, rating: 4.6 },
      { name: "Edamame", description: "Steamed salted soybeans - a perfect starter", price: 120, category: "Starters", isVeg: true, calories: 150, rating: 4.7 },
      { name: "Mochi Ice Cream (3 pcs)", description: "Japanese rice cake with premium ice cream filling - matcha, mango, strawberry", price: 200, category: "Desserts", isVeg: true, calories: 280, rating: 4.8 },
      { name: "Matcha Latte", description: "Ceremonial grade matcha whisked with steamed oat milk", price: 180, category: "Beverages", isVeg: true, calories: 120, rating: 4.6 }
    ]
  },
  {
    name: "Taco Fiesta",
    description: "Vibrant Mexican street food with authentic flavors. Fresh tortillas, bold salsas, and fiery marinated meats that bring the spirit of Mexico alive.",
    cuisine: ["Mexican", "Latin American", "Street Food"],
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400",
    coverImage: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800",
    rating: 4.4,
    totalReviews: 987,
    deliveryTime: "20-30 min",
    deliveryFee: 20,
    minimumOrder: 120,
    address: { street: "Gondal Road", city: "Rajkot", state: "Gujarat", pincode: "360002" },
    phone: "+91 98765 43214",
    isOpen: true,
    tags: ["tacos", "mexican", "burritos", "nachos", "street food"],
    featured: false,
    menu: [
      { name: "Chicken Tacos (3 pcs)", description: "Corn tortillas with grilled chicken, pico de gallo, guacamole and lime", price: 220, category: "Tacos", isVeg: false, calories: 480, rating: 4.7 },
      { name: "Veg Tacos (3 pcs)", description: "Crispy corn tortillas with black beans, roasted veggies and salsa verde", price: 180, category: "Tacos", isVeg: true, calories: 380, rating: 4.5 },
      { name: "Beef Burrito", description: "Flour tortilla stuffed with seasoned beef, rice, beans, cheese and sour cream", price: 280, category: "Burritos", isVeg: false, calories: 780, rating: 4.6 },
      { name: "Veggie Burrito", description: "Rice, black beans, roasted peppers, guacamole and chipotle in a warm tortilla", price: 240, category: "Burritos", isVeg: true, calories: 620, rating: 4.4 },
      { name: "Loaded Nachos", description: "Tortilla chips with cheese sauce, jalapeños, black beans, sour cream and pico", price: 199, category: "Sides", isVeg: true, calories: 580, rating: 4.8 },
      { name: "Guacamole & Chips", description: "Fresh smashed avocado with lime, cilantro and tortilla chips", price: 159, category: "Sides", isVeg: true, calories: 380, rating: 4.7 },
      { name: "Churros", description: "Fried dough pastry with cinnamon sugar and chocolate dipping sauce", price: 149, category: "Desserts", isVeg: true, calories: 420, rating: 4.6 },
      { name: "Horchata", description: "Traditional Mexican rice water drink with cinnamon and vanilla", price: 99, category: "Beverages", isVeg: true, calories: 180, rating: 4.5 }
    ]
  },
  {
    name: "Green Bowl",
    description: "Healthy, organic, and plant-based meals that are as delicious as they are nutritious. Your daily dose of wholesome goodness.",
    cuisine: ["Healthy", "Vegan", "Salads", "Bowls"],
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
    coverImage: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800",
    rating: 4.5,
    totalReviews: 743,
    deliveryTime: "15-25 min",
    deliveryFee: 20,
    minimumOrder: 100,
    address: { street: "University Road", city: "Rajkot", state: "Gujarat", pincode: "360005" },
    phone: "+91 98765 43215",
    isOpen: true,
    tags: ["healthy", "vegan", "salads", "organic", "bowls"],
    featured: false,
    menu: [
      { name: "Buddha Bowl", description: "Quinoa, roasted chickpeas, sweet potato, avocado, cucumber and tahini dressing", price: 249, category: "Power Bowls", isVeg: true, calories: 480, rating: 4.7 },
      { name: "Acai Bowl", description: "Acai blend topped with granola, banana, blueberries and honey drizzle", price: 220, category: "Power Bowls", isVeg: true, calories: 380, rating: 4.8 },
      { name: "Greek Salad", description: "Tomatoes, cucumbers, olives, feta, red onion with oregano dressing", price: 199, category: "Salads", isVeg: true, calories: 280, rating: 4.6 },
      { name: "Kale Caesar Salad", description: "Massaged kale with cashew Caesar dressing, hemp seeds and croutons", price: 219, category: "Salads", isVeg: true, calories: 320, rating: 4.5 },
      { name: "Avocado Toast", description: "Sourdough bread with smashed avocado, cherry tomatoes, microgreens and za'atar", price: 179, category: "Light Bites", isVeg: true, calories: 340, rating: 4.7 },
      { name: "Smoothie Bowl", description: "Mango-banana smoothie base with chia seeds, coconut flakes and seasonal fruits", price: 199, category: "Power Bowls", isVeg: true, calories: 360, rating: 4.6 },
      { name: "Green Detox Juice", description: "Spinach, apple, ginger, lemon and cucumber cold-pressed juice", price: 149, category: "Beverages", isVeg: true, calories: 80, rating: 4.8 },
      { name: "Almond Date Energy Balls", description: "No-bake balls with almonds, dates, coconut and dark chocolate chips", price: 129, category: "Snacks", isVeg: true, calories: 220, rating: 4.5 }
    ]
  },
  {
    name: "Balaji",
    description: "Traditional Indian home-style cooking with authentic recipes from India. Serving authentic Indian cuisine with fresh ingredients and traditional methods.",
    cuisine: ["Indian", "Home-made", "Traditional"],
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
    coverImage: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800",
    rating: 4.6,
    totalReviews: 1543,
    deliveryTime: "25-35 min",
    deliveryFee: 25,
    minimumOrder: 150,
    address: { street: "Aji Nagar", city: "Rajkot", state: "Gujarat", pincode: "360003" },
    phone: "+91 98765 43216",
    isOpen: true,
    tags: ["Indian", "homemade", "authentic", "traditional"],
    featured: true,
    menu: [
      { name: "Samosa (2 pcs)", description: "Crispy pastry filled with spiced potatoes and peas", price: 50, category: "Starters", isVeg: true, calories: 200, rating: 4.8 },
      { name: "Gulab Jamun", description: "Soft milk solid dumplings soaked in rose-flavored sugar syrup", price: 70, category: "Desserts", isVeg: true, calories: 280, rating: 4.9 },
      { name: "Kadhi Paneer", description: "Cottage cheese in tangy yogurt-based gram flour gravy with traditional spices", price: 250, category: "Main Course", isVeg: true, calories: 320, rating: 4.7 },
      { name: "Dal Tadka", description: "Yellow lentils tempered with hing, mustard seeds and spices", price: 180, category: "Main Course", isVeg: true, calories: 280, rating: 4.6 },
      { name: "Aloo Gobi", description: "Cooked potatoes and cauliflower with aromatic Indian spices", price: 160, category: "Main Course", isVeg: true, calories: 220, rating: 4.5 },
      { name: "Chole Bhature", description: "Fluffy fried bread served with chickpea curry and onions", price: 140, category: "Main Course", isVeg: true, calories: 480, rating: 4.7 },
      { name: "Rajma Rice", description: "Kidney beans curry served with steamed rice", price: 180, category: "Main Course", isVeg: true, calories: 420, rating: 4.6 },
      { name: "Phulka Roti", description: "Traditional Indian wheat bread baked in tandoor", price: 30, category: "Breads", isVeg: true, calories: 100, rating: 4.8 },
      { name: "Jeera Rice", description: "Basmati rice flavored with cumin seeds and ghee", price: 120, category: "Rice", isVeg: true, calories: 380, rating: 4.7 },
      { name: "Buttermilk", description: "Fresh buttermilk served chilled", price: 40, category: "Beverages", isVeg: true, calories: 60, rating: 4.7 }
    ]
  },
  {
    name: "Amrut",
    description: "Pure vegetarian Indian restaurant offering authentic recipes from across India. Quality food with homemade flavors and premium ingredients.",
    cuisine: ["Indian", "Vegetarian", "North Indian"],
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
    coverImage: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800",
    rating: 4.7,
    totalReviews: 2156,
    deliveryTime: "20-30 min",
    deliveryFee: 20,
    minimumOrder: 120,
    address: { street: "Chakbeli Road", city: "Rajkot", state: "Gujarat", pincode: "360004" },
    phone: "+91 98765 43217",
    isOpen: true,
    tags: ["vegetarian", "Indian", "pure veg", "authentic"],
    featured: true,
    menu: [
      { name: "Samosa (2 pcs)", description: "Crispy pastry filled with spiced potatoes and peas", price: 50, category: "Starters", isVeg: true, calories: 200, rating: 4.8 },
      { name: "Gulab Jamun", description: "Soft milk solid dumplings soaked in rose-flavored sugar syrup", price: 70, category: "Desserts", isVeg: true, calories: 280, rating: 4.9 },
      { name: "Kadhi Paneer", description: "Cottage cheese in tangy yogurt-based gram flour gravy with traditional spices", price: 250, category: "Main Course", isVeg: true, calories: 320, rating: 4.7 },
      { name: "Paneer Butter Masala", description: "Tender paneer pieces in rich tomato and cream sauce", price: 280, category: "Main Course", isVeg: true, calories: 380, rating: 4.8 },
      { name: "Chana Masala", description: "Chickpeas cooked in aromatic tomato and onion gravy", price: 140, category: "Main Course", isVeg: true, calories: 280, rating: 4.6 },
      { name: "Baingan Bharta", description: "Roasted eggplant cooked with tomatoes, onions and spices", price: 170, category: "Main Course", isVeg: true, calories: 180, rating: 4.5 },
      { name: "Mixed Vegetable Sabzi", description: "Seasonal vegetables cooked with Indian spices", price: 160, category: "Main Course", isVeg: true, calories: 200, rating: 4.6 },
      { name: "Puri (2 pcs)", description: "Deep fried and fluffy Indian bread", price: 40, category: "Breads", isVeg: true, calories: 180, rating: 4.7 },
      { name: "Basmati Rice", description: "Aromatic basmati rice perfectly cooked", price: 100, category: "Rice", isVeg: true, calories: 350, rating: 4.8 },
      { name: "Mango Lassi", description: "Refreshing yogurt-based drink blended with fresh mango pulp", price: 80, category: "Beverages", isVeg: true, calories: 200, rating: 4.8 }
    ]
  }
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Restaurant.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Insert restaurants
    await Restaurant.insertMany(restaurants);
    console.log(`🍽️  Inserted ${restaurants.length} restaurants`);

    // Create demo user
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@foodorder.com',
      password: 'demo1234',
      phone: '+91 98765 00000',
      address: {
        street: '123 MG Road',
        city: 'Rajkot',
        state: 'Gujarat',
        pincode: '360001'
      }
    });
    console.log(`👤 Created demo user: demo@foodorder.com / demo1234`);

    console.log('\n✨ Database seeded successfully!');
    console.log('📧 Demo login: demo@foodorder.com | Password: demo1234\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDB();