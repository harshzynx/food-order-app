import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'status-pending', icon: '⏳', step: 0 },
  confirmed: { label: 'Confirmed', color: 'status-confirmed', icon: '✅', step: 1 },
  preparing: { label: 'Preparing', color: 'status-preparing', icon: '👨‍🍳', step: 2 },
  out_for_delivery: { label: 'Out for Delivery', color: 'status-delivery', icon: '🛵', step: 3 },
  delivered: { label: 'Delivered', color: 'status-delivered', icon: '🎉', step: 4 },
  cancelled: { label: 'Cancelled', color: 'status-cancelled', icon: '❌', step: -1 },
};

const STEPS = ['Confirmed', 'Preparing', 'On the way', 'Delivered'];

function OrderCard({ order, onCancel }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
  const canCancel = !['delivered', 'out_for_delivery', 'cancelled'].includes(order.status);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <article className="order-card">
      <div className="order-card-header">
        <div>
          <h3>{order.restaurantName}</h3>
          <p>{order._id.slice(-8).toUpperCase()} · {formatDate(order.createdAt)}</p>
        </div>
        <span className={`status-pill ${cfg.color}`}>
          <span>{cfg.icon}</span>
          {cfg.label}
        </span>
      </div>

      {order.status !== 'cancelled' && (
        <div className="order-progress">
          <div className="order-progress-line" style={{ width: `${Math.min(100, (cfg.step / 3) * 100)}%` }} />
          <div className="order-progress-steps">
            {STEPS.map((step, index) => (
              <div key={step} className={`order-step ${index <= cfg.step ? 'order-step--active' : ''}`}>
                <span>{index + 1}</span>
                <small>{step}</small>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="order-card-body">
        <div className="order-summary-row">
          <div>
            <p className="order-total">₹{order.total}</p>
            <p>{order.paymentMethod.toUpperCase()} · {order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="order-actions">
            {canCancel && (
              <button type="button" className="button button-ghost button-small" onClick={() => onCancel(order._id)}>
                Cancel
              </button>
            )}
            <button type="button" className="button button-secondary button-small" onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Less' : 'Details'}
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="order-card-expanded">
          <div className="order-items-list">
            {order.items.map((item, idx) => (
              <div key={idx} className="order-item-row">
                <div>
                  <span className={`badge ${item.isVeg ? 'badge--veg' : 'badge--nonveg'}`}>{item.isVeg ? 'Veg' : 'Non-Veg'}</span>
                  <span>{item.name}</span>
                </div>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="order-breakdown">
            <div className="breakdown-row"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="breakdown-row"><span>Delivery Fee</span><span>₹{order.deliveryFee}</span></div>
            {order.deliveryDistanceKm != null && (
              <div className="breakdown-row"><span>Distance</span><span>{order.deliveryDistanceKm.toFixed(1)} km</span></div>
            )}
            {order.etaMinutes != null && (
              <div className="breakdown-row"><span>ETA</span><span>{order.etaMinutes} min</span></div>
            )}
            <div className="breakdown-row"><span>Tax</span><span>₹{order.tax}</span></div>
            <div className="breakdown-row breakdown-total"><span>Total</span><span>₹{order.total}</span></div>
          </div>
          {order.deliveryAddress?.street && (
            <div className="order-address">
              <p>Delivered to:</p>
              <p>{order.deliveryAddress.street}, {order.deliveryAddress.city} - {order.deliveryAddress.pincode}</p>
            </div>
          )}
          {(order.status === 'out_for_delivery' || order.deliveryUrl) && (
            <div className="order-delivery-track">
              <p>Track your delivery in real time:</p>
              <a href={order.deliveryUrl || '#'} target="_blank" rel="noreferrer" className="button button-secondary button-block">
                {order.deliveryUrl ? 'Open live tracking' : 'Tracking unavailable'}
              </a>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const socketRef = useRef(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/orders');
      setOrders(data.orders);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const socket = io(API_BASE, {
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Connected to orders socket', socket.id);
    });

    socket.on('orderStatusUpdated', (payload) => {
      if (!payload?.orderId) return;
      setOrders((currentOrders) => {
        const updatedOrders = currentOrders.map((order) => (
          order._id === payload.orderId ? { ...order, ...payload.order } : order
        ));

        const currentOrder = currentOrders.find((order) => order._id === payload.orderId);
        if (currentOrder && currentOrder.status !== payload.status) {
          toast.success(`Order ${payload.orderId.slice(-6).toUpperCase()} is now ${payload.status.replace(/_/g, ' ')}`);
        }

        return updatedOrders;
      });
    });

    socketRef.current = socket;
    fetchOrders();

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!socketRef.current || orders.length === 0) return;
    orders.forEach((order) => {
      socketRef.current.emit('joinOrder', order._id);
    });
  }, [orders]);

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await axios.put(`/api/orders/${orderId}/cancel`);
      toast.success('Order cancelled');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  const FILTER_TABS = [
    { value: 'all', label: 'All Orders' },
    { value: 'active', label: 'Active' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const filtered = orders.filter((order) => {
    if (filter === 'all') return true;
    if (filter === 'active') return !['delivered', 'cancelled'].includes(order.status);
    return order.status === filter;
  });

  return (
    <div className="orders-page page-enter">
      <div className="container">
        <div className="page-header">
          <div>
            <p className="eyebrow">My orders</p>
            <h1 className="page-title">Track your food delivery</h1>
            <p className="page-copy">Manage all your recent orders from one place.</p>
          </div>
        </div>

        <div className="filter-tabs">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilter(tab.value)}
              className={`filter-tab ${filter === tab.value ? 'filter-tab--active' : ''}`}
            >
              {tab.label}
              <span className="filter-count">
                {tab.value === 'all' ? orders.length
                  : tab.value === 'active' ? orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length
                  : orders.filter((o) => o.status === tab.value).length}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="loading-grid">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="skeleton-card" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-card empty-card--center">
            <div className="empty-emoji">📋</div>
            <h2 className="empty-title">No orders found</h2>
            <p className="empty-copy">You haven't placed an order yet, or this filter has no matches.</p>
            <Link to="/" className="button button-primary button-inline">Browse Restaurants</Link>
          </div>
        ) : (
          <div className="orders-list">
            {filtered.map((order) => (
              <OrderCard key={order._id} order={order} onCancel={handleCancel} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
