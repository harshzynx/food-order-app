import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function RestaurantOrderManagement() {
  const [orderStatus, setOrderStatus] = useState('pending');
  const [orders, setOrders] = useState([
    {
      _id: 'ORD001',
      customerId: 'CUST001',
      customerName: 'Rajesh Kumar',
      customerPhone: '+919876543210',
      items: [
        { name: 'Biryani', qty: 2, price: 200 },
        { name: 'Naan', qty: 3, price: 30 },
      ],
      total: 450,
      status: 'pending',
      deliveryAddress: '123 Main St, Apt 4, Mumbai',
      notes: 'No onions',
      createdAt: '2026-04-05T10:15:00Z',
      acceptedAt: null,
      startedAt: null,
      readyAt: null,
    },
    {
      _id: 'ORD002',
      customerId: 'CUST002',
      customerName: 'Priya Singh',
      customerPhone: '+919876543211',
      items: [
        { name: 'Samosa', qty: 6, price: 20 },
        { name: 'Chai', qty: 2, price: 20 },
      ],
      total: 160,
      status: 'confirmed',
      deliveryAddress: '456 Park Ave, Mumbai',
      notes: 'Extra sour chutney',
      createdAt: '2026-04-05T10:20:00Z',
      acceptedAt: '2026-04-05T10:22:00Z',
      startedAt: null,
      readyAt: null,
    },
    {
      _id: 'ORD003',
      customerId: 'CUST003',
      customerName: 'Amit Patel',
      customerPhone: '+919876543212',
      items: [
        { name: 'Butter Chicken', qty: 1, price: 250 },
        { name: 'Rice', qty: 1, price: 80 },
      ],
      total: 330,
      status: 'preparing',
      deliveryAddress: '789 Oak Ln, Mumbai',
      notes: null,
      createdAt: '2026-04-05T10:25:00Z',
      acceptedAt: '2026-04-05T10:27:00Z',
      startedAt: '2026-04-05T10:30:00Z',
      readyAt: null,
    },
  ]);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.get('/api/restaurant/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch orders');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOrder = async (orderId) => {
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.post(
        `/api/restaurant/orders/${orderId}/accept`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setOrders(orders.map(o =>
          o._id === orderId ? { ...o, status: 'confirmed', acceptedAt: new Date().toISOString() } : o
        ));
        toast.success('Order accepted! ✅');
      }
    } catch (err) {
      toast.error('Failed to accept order');
      console.error(err);
    }
  };

  const handleRejectOrder = async (orderId) => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.post(
        `/api/restaurant/orders/${orderId}/reject`,
        { reason: rejectReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setOrders(orders.filter(o => o._id !== orderId));
        setShowRejectModal(false);
        setRejectReason('');
        toast.success(`Order rejected - Customer notified`);
      }
    } catch (err) {
      toast.error('Failed to reject order');
      console.error(err);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.put(
        `/api/restaurant/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setOrders(orders.map(o =>
          o._id === orderId ? {
            ...o,
            status: newStatus,
            ...(newStatus === 'confirmed' && { acceptedAt: new Date().toISOString() }),
            ...(newStatus === 'preparing' && { startedAt: new Date().toISOString() }),
            ...(newStatus === 'ready' && { readyAt: new Date().toISOString() }),
          } : o
        ));
        toast.success(`Order status updated to ${newStatus} ✅`);
      }
    } catch (err) {
      toast.error('Failed to update status');
      console.error(err);
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const activeOrders = orders.filter(o => ['confirmed', 'preparing'].includes(o.status));
  const readyOrders = orders.filter(o => o.status === 'ready');

  return (
    <div className="restaurant-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">📦 Order Management</h1>
            <p className="page-copy">Accept/Reject orders and update status</p>
          </div>
        </section>

        {/* Order Summary */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🔔</div>
            <div>
              <p className="stat-label">Pending Orders</p>
              <p className="stat-value">{pendingOrders.length}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🍳</div>
            <div>
              <p className="stat-label">Active Orders</p>
              <p className="stat-value">{activeOrders.length}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div>
              <p className="stat-label">Ready for Pickup</p>
              <p className="stat-value">{readyOrders.length}</p>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="order-filters" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
          <button
            className={`filter-btn ${orderStatus === 'pending' ? 'active' : ''}`}
            onClick={() => setOrderStatus('pending')}
          >
            🔔 Pending ({pendingOrders.length})
          </button>
          <button
            className={`filter-btn ${orderStatus === 'active' ? 'active' : ''}`}
            onClick={() => setOrderStatus('active')}
          >
            🍳 Active ({activeOrders.length})
          </button>
          <button
            className={`filter-btn ${orderStatus === 'ready' ? 'active' : ''}`}
            onClick={() => setOrderStatus('ready')}
          >
            ✅ Ready ({readyOrders.length})
          </button>
        </div>

        {/* PENDING ORDERS - ACCEPT/REJECT */}
        {orderStatus === 'pending' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {pendingOrders.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: '#f8f8f8', borderRadius: '16px' }}>
                <p style={{ margin: 0, color: 'var(--muted)' }}>No pending orders</p>
              </div>
            ) : (
              pendingOrders.map(order => (
                <div key={order._id} className="payment-section">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: '700' }}>
                        {order._id} • {order.customerName}
                      </h3>
                      <p style={{ margin: '0 0 0.5rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
                        📞 {order.customerPhone}
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: 'var(--accent)' }}>
                        ₹{order.total}
                      </p>
                      <p style={{ margin: '0.25rem 0 0', color: 'var(--muted)', fontSize: '0.85rem' }}>
                        Just now
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div style={{ padding: '1rem', background: '#f8f8f8', borderRadius: '12px', marginBottom: '1rem' }}>
                    <p style={{ margin: '0 0 0.75rem', fontWeight: '600', color: 'var(--text)' }}>Items:</p>
                    {order.items.map((item, idx) => (
                      <p key={idx} style={{ margin: '0.25rem 0', color: 'var(--text)', fontSize: '0.9rem' }}>
                        • {item.name} × {item.qty} @ ₹{item.price}
                      </p>
                    ))}
                  </div>

                  {/* Address & Notes */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <p style={{ margin: '0 0 0.25rem', fontWeight: '600', color: 'var(--text)', fontSize: '0.9rem' }}>
                        📍 Delivery Address
                      </p>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.85rem', lineHeight: '1.5' }}>
                        {order.deliveryAddress}
                      </p>
                    </div>
                    {order.notes && (
                      <div>
                        <p style={{ margin: '0 0 0.25rem', fontWeight: '600', color: 'var(--text)', fontSize: '0.9rem' }}>
                          📝 Special Instructions
                        </p>
                        <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.85rem' }}>
                          {order.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      className="button button-primary"
                      onClick={() => handleAcceptOrder(order._id)}
                    >
                      ✅ Accept Order (Can Prepare)
                    </button>
                    <button
                      className="button button-ghost"
                      style={{ border: '2px solid #dc2626', color: '#dc2626' }}
                      onClick={() => {
                        setSelectedOrder(order._id);
                        setShowRejectModal(true);
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ACTIVE ORDERS - STATUS UPDATE */}
        {orderStatus === 'active' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {activeOrders.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: '#f8f8f8', borderRadius: '16px' }}>
                <p style={{ margin: 0, color: 'var(--muted)' }}>No active orders</p>
              </div>
            ) : (
              activeOrders.map(order => (
                <div key={order._id} className="payment-section">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: '700' }}>
                        {order._id} • {order.customerName}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                        Status: <strong>{order.status.charAt(0).toUpperCase() + order.status.slice(1)}</strong>
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: 'var(--accent)' }}>
                        ₹{order.total}
                      </p>
                    </div>
                  </div>

                  {/* Items */}
                  <div style={{ padding: '1rem', background: '#f8f8f8', borderRadius: '12px', marginBottom: '1rem' }}>
                    <p style={{ margin: '0 0 0.75rem', fontWeight: '600', color: 'var(--text)' }}>Items to Prepare:</p>
                    {order.items.map((item, idx) => (
                      <p key={idx} style={{ margin: '0.25rem 0', color: 'var(--text)', fontSize: '0.9rem' }}>
                        • {item.name} × {item.qty}
                      </p>
                    ))}
                  </div>

                  {/* Status Timeline */}
                  <div style={{ padding: '1rem', background: '#fff f0', borderRadius: '12px', marginBottom: '1rem', border: '1px solid #fde68a' }}>
                    <p style={{ margin: '0 0 0.75rem', fontWeight: '600', color: 'var(--text)', fontSize: '0.9rem' }}>
                      📋 Order Timeline
                    </p>
                    <div style={{ display: 'grid', gap: '0.5rem', fontSize: '0.85rem' }}>
                      <p style={{ margin: 0, color: 'var(--text)' }}>
                        📌 Order Placed: {new Date(order.createdAt).toLocaleTimeString()}
                      </p>
                      {order.acceptedAt && (
                        <p style={{ margin: 0, color: 'var(--text)' }}>
                          ✅ Accepted: {new Date(order.acceptedAt).toLocaleTimeString()}
                        </p>
                      )}
                      {order.startedAt && (
                        <p style={{ margin: 0, color: 'var(--text)' }}>
                          🍳 Started Cooking: {new Date(order.startedAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status Update Buttons */}
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    {order.status === 'confirmed' && (
                      <button
                        className="button button-primary"
                        onClick={() => handleStatusUpdate(order._id, 'preparing')}
                      >
                        🍳 Start Cooking
                      </button>
                    )}
                    {order.status === 'preparing' && (
                      <button
                        className="button button-primary"
                        onClick={() => handleStatusUpdate(order._id, 'ready')}
                      >
                        ✅ Mark as Ready
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* READY ORDERS */}
        {orderStatus === 'ready' && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {readyOrders.length === 0 ? (
              <div style={{ padding: '2rem', textAlign: 'center', background: '#f8f8f8', borderRadius: '16px' }}>
                <p style={{ margin: 0, color: 'var(--muted)' }}>No orders ready</p>
              </div>
            ) : (
              readyOrders.map(order => (
                <div key={order._id} className="payment-section" style={{ borderLeft: '4px solid #16a34a' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: '700' }}>
                        {order._id} • {order.customerName}
                      </h3>
                      <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.9rem' }}>
                        ✅ Ready for Pickup
                      </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: 'var(--accent)' }}>
                        ₹{order.total}
                      </p>
                    </div>
                  </div>

                  {/* Customer Info */}
                  <div style={{ padding: '1rem', background: '#dcfce7', borderRadius: '12px', border: '1px solid #86efac' }}>
                    <p style={{ margin: '0 0 0.5rem', fontWeight: '600', color: '#166534' }}>
                      📞 {order.customerName}
                    </p>
                    <p style={{ margin: 0, color: '#166534', fontSize: '0.9rem' }}>
                      Phone: {order.customerPhone}
                    </p>
                  </div>

                  <p style={{ margin: '1rem 0 0', color: 'var(--muted)', fontSize: '0.85rem', textAlign: 'center' }}>
                    ⏱️ Ready since {order.readyAt ? new Date(order.readyAt).toLocaleTimeString() : 'now'}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h2 style={{ margin: '0 0 1rem' }}>Reject Order</h2>
              <p style={{ color: 'var(--muted)', marginBottom: '1.5rem' }}>
                Please provide a reason for rejecting this order. The customer will be notified.
              </p>

              <div className="form-group">
                <label className="form-label">Reason</label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="input-field"
                  placeholder="e.g., Out of stock, Too many orders, Ingredient issues, etc."
                  rows={4}
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div className="form-actions" style={{ display: 'grid', gap: '1rem' }}>
                <button
                  className="button button-danger"
                  onClick={() => handleRejectOrder(selectedOrder)}
                  style={{ background: '#dc2626', color: 'white' }}
                >
                  ❌ Reject Order
                </button>
                <button
                  className="button button-ghost"
                  onClick={() => {
                    setShowRejectModal(false);
                    setRejectReason('');
                    setSelectedOrder(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
