import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import FoodCard from '../components/FoodCard';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, updateProfile } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [menuByCategory, setMenuByCategory] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [filterVeg, setFilterVeg] = useState(false);
  const { addItem, totalItems, restaurantId, restaurantName, clearCart } = useCart();

  const favoriteIds = (user?.favorites ?? []).map((fav) => (fav._id ? String(fav._id) : String(fav)));
  const isFavorite = restaurant ? favoriteIds.includes(String(restaurant._id)) : false;

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const currentFavorites = (user?.favorites ?? []).map((fav) => (fav._id ? String(fav._id) : String(fav)));
    const nextFavorites = currentFavorites.includes(String(restaurant._id))
      ? currentFavorites.filter((id) => id !== String(restaurant._id))
      : [...currentFavorites, String(restaurant._id)];
    try {
      await updateProfile({ favorites: nextFavorites });
      toast.success(isFavorite ? 'Removed from favorites' : 'Added to favorites');
    } catch {
      toast.error('Could not update favorites');
    }
  };

  const handleAddToCart = (item) => {
    if (restaurantId && restaurantId !== restaurant._id) {
      toast.error(`Cart already has items from ${restaurantName}. Clear cart to add from this restaurant.`);
      return;
    }
    addItem(item, restaurant._id, restaurant.name);
    navigate('/cart');
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [restRes, menuRes] = await Promise.all([
          axios.get(`/api/restaurants/${id}`),
          axios.get(`/api/restaurants/${id}/menu`),
        ]);
        setRestaurant(restRes.data.restaurant);

        let byCategory = menuRes.data.menuByCategory;
        if (filterVeg) {
          const filtered = {};
          Object.keys(byCategory).forEach((cat) => {
            const vegItems = byCategory[cat].filter((item) => item.isVeg);
            if (vegItems.length) filtered[cat] = vegItems;
          });
          byCategory = filtered;
        }

        setMenuByCategory(byCategory);
        setActiveCategory(Object.keys(byCategory)[0] || '');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, filterVeg]);

  const scrollToCategory = (cat) => {
    setActiveCategory(cat);
    const el = document.getElementById(`cat-${cat}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <div className="detail-loading page-enter">
        <div className="detail-skeleton hero-skeleton" />
        <div className="detail-skeleton text-skeleton" />
        <div className="detail-skeleton text-skeleton short" />
        <div className="detail-skeleton grid-skeleton" />
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="empty-page page-enter">
        <div className="empty-card">
          <div className="empty-emoji">🍽️</div>
          <h2 className="empty-title">Restaurant Not Found</h2>
          <Link to="/" className="button button-primary button-inline">Back to home</Link>
        </div>
      </div>
    );
  }

  const categories = Object.keys(menuByCategory);
  const isMyCart = restaurantId === restaurant._id;

  return (
    <div className="restaurant-detail-page page-enter">
      <section className="restaurant-hero">
        <img
          src={restaurant.coverImage || restaurant.image}
          alt={restaurant.name}
          className="restaurant-hero-image"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800'; }}
        />
        <div className="restaurant-hero-overlay" />
        <Link to="/" className="hero-back-button">← Back</Link>
        <div className="restaurant-hero-copy">
          <div className="restaurant-hero-pill">{restaurant.isOpen ? 'Open Now' : 'Closed'}</div>
          <h1>{restaurant.name}</h1>
          <p>{restaurant.cuisine?.join(' · ')}</p>
          <button
            type="button"
            className={`button button-small ${isFavorite ? 'button-danger' : 'button-outline'}`}
            onClick={handleToggleFavorite}
          >
            {isFavorite ? '♥ Favorited' : '♡ Add to favorites'}
          </button>
        </div>
      </section>

      <div className="container restaurant-content-grid">
        {restaurantId && restaurantId !== restaurant._id && (
          <div className="cart-conflict-banner">
            <div className="cart-conflict-copy">
              <strong>आपके cart में पहले से {restaurantName || 'अन्य restaurant'} का सामान है।</strong>
              <p>यदि आप यहाँ से जारी रखते हैं तो पिछला cart साफ़ हो जाएगा।</p>
            </div>
            <div className="cart-conflict-actions">
              <button type="button" className="button button-ghost" onClick={() => navigate('/cart')}>
                View current cart
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  clearCart();
                  toast.success('पुराना cart साफ़ कर दिया गया। अब आप इस restaurant से जोड़ सकते हैं।');
                }}
              >
                Clear and continue
              </button>
            </div>
          </div>
        )}
        <section className="restaurant-info-card">
          <div className="info-group">
            <span className="info-label">Rating</span>
            <strong>{restaurant.rating}</strong>
          </div>
          <div className="info-group">
            <span className="info-label">Delivery</span>
            <strong>{restaurant.deliveryTime}</strong>
          </div>
          <div className="info-group">
            <span className="info-label">Delivery fee</span>
            <strong>₹{restaurant.deliveryFee}</strong>
          </div>
          <div className="info-group">
            <span className="info-label">Min order</span>
            <strong>₹{restaurant.minimumOrder}</strong>
          </div>
        </section>

        <aside className="restaurant-sidebar desktop-only">
          <div className="sidebar-card">
            <p className="eyebrow">Menu</p>
            <div className="category-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => scrollToCategory(cat)}
                  className={`category-pill ${activeCategory === cat ? 'category-pill--active' : ''}`}
                >
                  {cat}
                  <span>{menuByCategory[cat]?.length ?? 0}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="restaurant-main">
          <div className="restaurant-action-row">
            <button type="button" className={`button button-outline ${filterVeg ? 'button-outline-active' : ''}`} onClick={() => setFilterVeg(!filterVeg)}>
              {filterVeg ? 'Showing Veg Only' : 'Filter Veg Items'}
            </button>
            <span className="menu-summary">{Object.values(menuByCategory).flat().length} items</span>
          </div>

          {categories.length === 0 ? (
            <div className="empty-card">
              <p className="empty-copy">No items match this filter.</p>
            </div>
          ) : (
            categories.map((cat) => (
              <section key={cat} id={`cat-${cat}`} className="menu-section">
                <div className="menu-section-header">
                  <h2>{cat}</h2>
                  <span>{menuByCategory[cat]?.length ?? 0} items</span>
                </div>
                <div className="menu-grid">
                  {menuByCategory[cat].map((item) => (
                    <FoodCard
                      key={item._id}
                      item={item}
                      restaurantId={restaurant._id}
                      restaurantName={restaurant.name}
                      onAdd={handleAddToCart}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </main>
      </div>

      {isMyCart && totalItems > 0 && (
        <Link to="/cart" className="floating-cart-button">
          <span className="floating-cart-count">{totalItems}</span>
          View Cart
        </Link>
      )}
    </div>
  );
}
