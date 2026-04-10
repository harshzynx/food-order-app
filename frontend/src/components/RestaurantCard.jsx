import { Link } from 'react-router-dom';

const RestaurantCard = ({ restaurant }) => {
  return (
    <article className="restaurant-card">
      <div className="restaurant-image-wrap">
        <img
          src={restaurant.image || restaurant.coverImage}
          alt={restaurant.name}
          className="restaurant-image"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800'; }}
        />
        <div className="restaurant-image-overlay" />
        <span className="restaurant-rating">
          <span className="rating-star">⭐</span>
          {restaurant.rating?.toFixed(1)}
        </span>
        {restaurant.isOpen === false && (
          <div className="restaurant-closed-badge">Closed</div>
        )}
      </div>
      <div className="restaurant-content">
        <h3 className="restaurant-name">{restaurant.name}</h3>
        <p className="restaurant-cuisine">{restaurant.cuisine?.join(' • ')}</p>
        <p className="restaurant-description">{restaurant.description}</p>
        <div className="restaurant-details-grid">
          <div className="detail-item">
            <span className="detail-icon">🚚</span>
            <span className="detail-text">₹{restaurant.deliveryFee}</span>
          </div>
          <div className="detail-item">
            <span className="detail-icon">📦</span>
            <span className="detail-text">Min ₹{restaurant.minimumOrder}</span>
          </div>
          <div className="detail-item">
            <span className="detail-icon">⏱️</span>
            <span className="detail-text">{restaurant.deliveryTime}</span>
          </div>
        </div>
        <Link to={`/restaurant/${restaurant._id}`} className="restaurant-button">
          <span>View menu</span>
          <span>→</span>
        </Link>
      </div>
    </article>
  );
};

export default RestaurantCard;
