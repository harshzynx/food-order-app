const FoodCard = ({ item, restaurantId, restaurantName, onAdd }) => {
  return (
    <article className="food-card">
      <div className="food-card-top">
        <div className="food-card-info">
          <h4 className="food-card-title">{item.name}</h4>
          <p className="food-card-description">{item.description}</p>
          <span className={`food-badge ${item.isVeg ? 'food-badge--veg' : 'food-badge--nonveg'}`}>
            {item.isVeg ? '🥬 Veg' : '🍗 Non-Veg'}
          </span>
        </div>
      </div>
      <div className="food-card-footer">
        <span className="food-card-price">₹{item.price}</span>
        <button
          type="button"
          onClick={() => onAdd(item, restaurantId, restaurantName)}
          className="btn-primary food-card-add"
        >
          + Add to cart
        </button>
      </div>
    </article>
  );
};

export default FoodCard;
