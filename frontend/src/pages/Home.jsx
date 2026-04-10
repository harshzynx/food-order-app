import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const CUISINES = ['All', 'Indian', 'Italian', 'Japanese', 'American', 'Mexican', 'Healthy'];
const SORT_OPTIONS = [
  { value: '', label: 'Recommended' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'deliveryTime', label: 'Fastest' },
  { value: 'deliveryFee', label: 'Low Delivery Fee' },
];

const FEATURED_FOODS = [
  { id: 1, name: 'Margherita Pizza', price: 249, emoji: '🍕', category: 'Pizza', description: 'Classic pizza with fresh mozzarella' },
  { id: 2, name: 'Butter Chicken', price: 299, emoji: '🍗', category: 'Indian', description: 'Creamy tomato-based curry' },
  { id: 3, name: 'Biryani', price: 199, emoji: '🍚', category: 'Rice', description: 'Fragrant basmati rice with meat' },
  { id: 4, name: 'Paneer Tikka', price: 179, emoji: '🧀', category: 'Veg', description: 'Marinated cottage cheese skewers' },
  { id: 5, name: 'Chhicken Tikka Masala', price: 289, emoji: '🍛', category: 'Indian', description: 'Spiced chicken in creamy sauce' },
  { id: 6, name: 'Dosa', price: 99, emoji: '🥘', category: 'South Indian', description: 'Crispy rice and lentil crepe' },
  { id: 7, name: 'Samosa', price: 49, emoji: '📦', category: 'Snacks', description: 'Golden fried pastry with filling' },
  { id: 8, name: 'Garlic Naan', price: 59, emoji: '🍞', category: 'Bread', description: 'Soft tandoori bread with garlic' },
  { id: 9, name: 'Biriyani Rice Bowl', price: 179, emoji: '🥣', category: 'Bowl', description: 'Fragrant spiced rice bowl' },
  { id: 10, name: 'Spring Rolls', price: 89, emoji: '🌶️', category: 'Asian', description: 'Crispy vegetable spring rolls' },
  { id: 11, name: 'Sushi Roll', price: 249, emoji: '🍣', category: 'Japanese', description: 'Fresh assorted sushi rolls' },
  { id: 12, name: 'Burger', price: 179, emoji: '🍔', category: 'Fast Food', description: 'Juicy double-patty burger' },
  { id: 13, name: 'Fish & Chips', price: 249, emoji: '🍟', category: 'Seafood', description: 'Crispy fish with golden fries' },
  { id: 14, name: 'Pasta Carbonara', price: 199, emoji: '🍝', category: 'Italian', description: 'Creamy Italian pasta' },
  { id: 15, name: 'Tacos', price: 129, emoji: '🌮', category: 'Mexican', description: 'Spiced meat in soft shells' },
  { id: 16, name: 'Momos', price: 79, emoji: '🫔', category: 'Nepali', description: 'Steamed dumplings with dipping sauce' },
  { id: 17, name: 'Masala Dosa', price: 129, emoji: '🥘', category: 'South Indian', description: 'Spiced potato-filled dosa' },
  { id: 18, name: 'Tandoori Chicken', price: 199, emoji: '🍗', category: 'Indian', description: 'Smoky tandoor-roasted chicken' },
  { id: 19, name: 'Chow Mein', price: 149, emoji: '🍜', category: 'Chinese', description: 'Stir-fried noodles with vegetables' },
  { id: 20, name: 'Chocolate Cake', price: 99, emoji: '🍰', category: 'Dessert', description: 'Rich decadent chocolate cake' },
  { id: 21, name: 'Gulab Jamun', price: 69, emoji: '🍡', category: 'Dessert', description: 'Sweet milk solids in syrup' },
  { id: 22, name: 'Baklava', price: 89, emoji: '🥐', category: 'Dessert', description: 'Crispy phyllo with honey and nuts' },
];

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [featuredRestaurants, setFeaturedRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [sort, setSort] = useState('');

  const fetchRestaurants = async (overrides = {}) => {
    setLoading(true);
    try {
      const params = {};
      const searchTerm = overrides.search ?? search;
      const cuisineTerm = overrides.cuisine ?? selectedCuisine;
      const sortTerm = overrides.sort ?? sort;

      if (searchTerm) params.search = searchTerm;
      if (cuisineTerm && cuisineTerm !== 'All') params.cuisine = cuisineTerm;
      if (sortTerm) params.sort = sortTerm;

      const { data } = await axios.get('/api/restaurants', { params });
      setRestaurants(data.restaurants);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const applyFoodFilter = async (searchTerm, cuisineTerm = 'All') => {
    setSearch(searchTerm);
    setSelectedCuisine(cuisineTerm);
    await fetchRestaurants({ search: searchTerm, cuisine: cuisineTerm, sort });
    scrollToRestaurants();
  };

  const fetchFeaturedRestaurants = async () => {
    try {
      const { data } = await axios.get('/api/restaurants/featured');
      setFeaturedRestaurants(data.restaurants);
    } catch (err) {
      console.error('Failed to fetch featured restaurants:', err);
    }
  };

  useEffect(() => {
    fetchRestaurants();
    fetchFeaturedRestaurants();
  }, [selectedCuisine, sort]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRestaurants();
  };

  const handleAddFeaturedFood = (food) => {
    const featuredItem = { ...food, _id: `featured-${food.id}` };
    addItem(featuredItem, 'popular-foods', 'Popular Food Items');
    toast.success(`${food.name} added to cart`);
    navigate('/cart');
  };

  const scrollToRestaurants = () => {
    const section = document.getElementById('restaurant-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="homepage page-enter">
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">🔥 Fresh food delivered hot</span>
            <h1 className="hero-title">Good food, great mood. Order hunger-satisfying meals now.</h1>
            <p className="hero-description">
              Discover local favorites, bold flavors, and fast delivery with a menu built for every craving.
              Browse, filter, and order from the city’s best restaurants in seconds.
            </p>

            <div className="hero-actions">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="text"
                  placeholder="Search restaurants, cuisines or dishes"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="btn-primary">Search</button>
              </form>
              <button type="button" className="btn-secondary" onClick={scrollToRestaurants}>
                Browse restaurants
              </button>
            </div>

            <div className="hero-highlights">
              <div className="pill">30+ restaurants</div>
              <div className="pill">Free delivery offers</div>
              <div className="pill">30 min delivery</div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card">
              <p className="hero-card-label">Mega deal</p>
              <h2 className="hero-card-title">Free delivery on orders over ₹299</h2>
              <p className="hero-card-copy">Save more and enjoy piping hot meals straight from your favorite kitchen.</p>
            </div>
            <div className="hero-food-grid">
              <button type="button" className="food-pill" onClick={() => applyFoodFilter('Pizza', 'All')}>
                🍕 Pizza
              </button>
              <button type="button" className="food-pill" onClick={() => applyFoodFilter('Burger', 'All')}>
                🍔 Burgers
              </button>
              <button type="button" className="food-pill" onClick={() => applyFoodFilter('Healthy bowls', 'Healthy')}>
                🥗 Healthy bowls
              </button>
              <button type="button" className="food-pill" onClick={() => applyFoodFilter('Sushi', 'Japanese')}>
                🍣 Sushi
              </button>
            </div>
          </div>
        </div>
      </section>

      {featuredRestaurants.length > 0 && (
        <section className="featured-section">
          <div className="section-header">
            <div>
              <p className="section-subtitle">TOP PICKS</p>
              <h2 className="section-title">Featured Restaurants</h2>
            </div>
            <p className="section-copy">Handpicked restaurants with the best delivery ratings and tempting menus.</p>
          </div>
          <div className="restaurant-grid">
            {featuredRestaurants.slice(0, 6).map(restaurant => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        </section>
      )}

      {/* Featured Foods Section */}
      <section className="featured-section featured-foods-section">
        <div className="section-header">
          <div>
            <p className="section-subtitle">QUICK BITES</p>
            <h2 className="section-title">Popular Food Items</h2>
          </div>
          <p className="section-copy">Browse our collection of customer favorites and trending dishes from top restaurants.</p>
        </div>
        <div className="food-items-grid">
          {FEATURED_FOODS.map((food) => (
            <div key={food.id} className="food-item-card">
              <div className="food-item-emoji">{food.emoji}</div>
              <h3 className="food-item-name">{food.name}</h3>
              <p className="food-item-category">{food.category}</p>
              <p className="food-item-description">{food.description}</p>
              <div className="food-item-footer">
                <span className="food-item-price">₹{food.price}</span>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => handleAddFeaturedFood(food)}
                >
                  Order now
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="restaurant-section" className="restaurant-section">
        {isAuthenticated && (
          <div className="welcome-banner">
            <div>
              <p className="small-text">Welcome back,</p>
              <p className="banner-title">{user?.name} 👋</p>
            </div>
            <Link to="/orders" className="banner-button">View orders</Link>
          </div>
        )}

        <div className="filters-row">
          <div className="filter-pills">
            {CUISINES.map(c => (
              <button
                key={c}
                onClick={() => setSelectedCuisine(c)}
                className={`filter-pill ${selectedCuisine === c ? 'active' : ''}`}
              >
                {c}
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="sort-select"
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="section-heading-row">
          <div>
            <h2 className="section-title">{selectedCuisine !== 'All' ? `${selectedCuisine} Restaurants` : search ? `Results for "${search}"` : 'All Restaurants'}</h2>
            <p className="section-copy">{loading ? 'Loading fresh options for you...' : `${restaurants.length} restaurants available right now.`}</p>
          </div>
        </div>

        {loading ? (
          <div className="restaurant-grid">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="restaurant-card skeleton-card">
                <div className="restaurant-image shimmer" />
                <div className="restaurant-content">
                  <div className="skeleton-line short" />
                  <div className="skeleton-line medium" />
                  <div className="skeleton-line long" />
                </div>
              </div>
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="empty-state-card">
            <p className="empty-emoji">🍽️</p>
            <h3>No restaurants match your search</h3>
            <p>Clear your filters or try another cuisine.</p>
            <button onClick={() => { setSearch(''); setSelectedCuisine('All'); setSort(''); }} className="btn-primary">
              Reset filters
            </button>
          </div>
        ) : (
          <div className="restaurant-grid">
            {restaurants.map(restaurant => (
              <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
