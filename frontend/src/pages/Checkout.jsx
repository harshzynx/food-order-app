import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash on Delivery', icon: '💵' },
  { value: 'upi', label: 'UPI Payment', icon: '📱' },
  { value: 'card', label: 'Credit / Debit Card', icon: '💳' },
];

export default function Checkout() {
  const { items, restaurantId, restaurantName, subtotal, clearCart, totalItems } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || 'Rajkot',
    state: user?.address?.state || 'Gujarat',
    pincode: user?.address?.pincode || '',
  });
  const [notes, setNotes] = useState('');
  const [placing, setPlacing] = useState(false);
  const [estimate, setEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);

  const DELIVERY_FEE = estimate?.fee ?? 30;
  const TAX = Math.round(subtotal * 0.05);
  const TOTAL = subtotal + DELIVERY_FEE + TAX;

  const getDeliveryEstimate = async () => {
    if (!address.street || !address.pincode) {
      toast.error('Enter your delivery address first.');
      return;
    }

    setEstimating(true);
    try {
      const response = await axios.post('/api/delivery/estimate', {
        destination: address,
        restaurantId,
      });
      setEstimate(response.data);
    } catch (err) {
      const msg = err.response?.data?.message || 'Unable to calculate delivery estimate';
      toast.error(msg);
    } finally {
      setEstimating(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!address.street || !address.pincode) {
      toast.error('Please fill in your delivery address');
      return;
    }

    setPlacing(true);
    try {
      const orderItems = items.map((item) => ({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || '',
        isVeg: item.isVeg,
      }));

      await axios.post('/api/orders', {
        restaurantId,
        items: orderItems,
        deliveryAddress: address,
        paymentMethod,
        notes,
      });

      clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate('/orders');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to place order. Try again.';
      toast.error(msg);
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="cart-empty-page page-enter">
        <div className="empty-card">
          <div className="empty-emoji">🛒</div>
          <h2 className="empty-title">Your cart is empty</h2>
          <p className="empty-copy">Add items from a restaurant before checking out.</p>
          <Link to="/" className="button button-primary button-inline">
            Browse Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page page-enter">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">Checkout</p>
            <h1 className="page-title">Secure payment and delivery details</h1>
            <p className="page-copy">Complete your order from <strong>{restaurantName}</strong>.</p>
          </div>
          <Link to="/cart" className="button button-ghost">Back to cart</Link>
        </div>

        <div className="cart-layout">
          <section className="cart-items-card">
            <h2 className="card-title">Order details</h2>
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
                </div>
              ))}
            </div>

            <div className="cart-form-card">
              <h3 className="card-title">Delivery address</h3>
              <div className="form-grid">
                <input
                  type="text"
                  value={address.street}
                  onChange={(e) => setAddress((a) => ({ ...a, street: e.target.value }))}
                  placeholder="Street address *"
                  className="input-field"
                />
                <input
                  type="text"
                  value={address.city}
                  onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
                  placeholder="City"
                  className="input-field"
                />
                <input
                  type="text"
                  value={address.pincode}
                  onChange={(e) => setAddress((a) => ({ ...a, pincode: e.target.value }))}
                  placeholder="Pincode *"
                  className="input-field"
                />
                <input
                  type="text"
                  value={address.state}
                  onChange={(e) => setAddress((a) => ({ ...a, state: e.target.value }))}
                  placeholder="State"
                  className="input-field"
                />
              </div>
            </div>

            <div className="cart-form-card">
              <h3 className="card-title">Payment method</h3>
              <div className="payment-grid">
                {PAYMENT_METHODS.map((method) => (
                  <label key={method.value} className={`payment-option ${paymentMethod === method.value ? 'payment-option--active' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={method.value}
                      checked={paymentMethod === method.value}
                      onChange={() => setPaymentMethod(method.value)}
                      className="payment-radio"
                    />
                    <span className="payment-icon">{method.icon}</span>
                    <span>{method.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="cart-form-card">
              <h3 className="card-title">Special instructions</h3>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="E.g. extra spicy, ring the doorbell, no onions"
                className="textarea-field"
                rows={4}
              />
            </div>
          </section>

          <aside className="cart-summary-card">
            <div className="summary-hero">
              <span className="summary-badge">Order summary</span>
              <p className="summary-copy">Verify your total and place the order.</p>
            </div>
            <div className="summary-list">
              <div className="summary-row">
                <span>Items ({totalItems})</span>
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
              {estimate?.distanceKm && (
                <div className="summary-row">
                  <span>Distance</span>
                  <span>{estimate.distanceKm.toFixed(1)} km</span>
                </div>
              )}
              {estimate?.etaMinutes && (
                <div className="summary-row">
                  <span>Estimated delivery</span>
                  <span>{estimate.etaMinutes} min</span>
                </div>
              )}
              <div className="summary-row summary-total">
                <strong>Total</strong>
                <strong>₹{TOTAL}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={getDeliveryEstimate}
              disabled={estimating}
              className="button button-outline button-block"
            >
              {estimating ? 'Calculating estimate...' : 'Get delivery estimate'}
            </button>
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={placing}
              className="button button-primary button-block button-loading"
            >
              {placing ? 'Placing order...' : `Place order · ₹${TOTAL}`}
            </button>
            <p className="summary-note">By placing an order, you agree to our terms of service.</p>
          </aside>
        </div>
      </div>
    </div>
  );
}
