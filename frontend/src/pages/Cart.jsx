import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, restaurantName, updateQty, removeItem, clearCart, subtotal, totalItems } = useCart();
  const DELIVERY_FEE = 30;
  const TAX = Math.round(subtotal * 0.05);
  const TOTAL = subtotal + DELIVERY_FEE + TAX;

  if (items.length === 0) {
    return (
      <div className="cart-empty-page page-enter">
        <div className="empty-card">
          <div className="empty-emoji">🛒</div>
          <h2 className="empty-title">Your cart is empty</h2>
          <p className="empty-copy">Looks like you haven't added anything yet. Browse our restaurants and find something delicious!</p>
          <Link to="/" className="button button-primary button-inline">
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page page-enter">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Your Cart</p>
            <h1 className="page-title">Review your order</h1>
            <p className="page-copy">{totalItems} item{totalItems !== 1 ? 's' : ''} from <strong>{restaurantName}</strong></p>
          </div>
          <button type="button" onClick={clearCart} className="button button-ghost">Clear cart</button>
        </div>

        <div className="cart-layout">
          <section className="cart-items-card">
            <h2 className="card-title">Order Items</h2>
            <div className="cart-items-list">
              {items.map((item) => (
                <div key={item._id} className="cart-item-row">
                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <span className={`badge ${item.isVeg ? 'badge--veg' : 'badge--nonveg'}`}>{item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                      <h3 className="cart-item-name">{item.name}</h3>
                    </div>
                    <p className="cart-item-price">₹{item.price} × {item.quantity} = ₹{item.price * item.quantity}</p>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button type="button" onClick={() => updateQty(item._id, item.quantity - 1)} className="qty-button">−</button>
                      <span className="qty-count">{item.quantity}</span>
                      <button type="button" onClick={() => updateQty(item._id, item.quantity + 1)} className="qty-button">+</button>
                    </div>
                    <button type="button" onClick={() => removeItem(item._id)} className="button button-icon">✕</button>
                  </div>
                </div>
              ))}
            </div>

          </section>

          <aside className="cart-summary-card">
            <div className="summary-hero">
              <span className="summary-badge">Order summary</span>
              <p className="summary-copy">Review your total before checkout.</p>
            </div>
            <div className="summary-list">
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="summary-row">
                <span>Delivery fee</span>
                <span>₹{DELIVERY_FEE}</span>
              </div>
              <div className="summary-row">
                <span>GST (5%)</span>
                <span>₹{TAX}</span>
              </div>
              <div className="summary-row summary-total">
                <strong>Total</strong>
                <strong>₹{TOTAL}</strong>
              </div>
            </div>
            <Link to="/checkout" className="button button-primary button-block">
              Proceed to checkout · ₹{TOTAL}
            </Link>
            <p className="summary-note">Continue to payment and delivery details.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
