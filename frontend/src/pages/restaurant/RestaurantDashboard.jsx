import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function RestaurantDashboard() {
  const [restaurantData, setRestaurantData] = useState({
    name: 'Your Restaurant',
    totalOrders: 24,
    pendingOrders: 5,
    completedOrders: 19,
    totalMenuItems: 12,
    avgRating: 4.5,
    revenue: 12450,
  });

  const [stats, setStats] = useState({
    todayOrders: 8,
    todayRevenue: 2400,
    acceptanceRate: 95,
    preparationTime: 22, // minutes
  });

  const [recentOrders, setRecentOrders] = useState([
    {
      id: 'ORD001',
      customer: 'Rajesh Kumar',
      items: 'Biryani x2, Naan x3',
      amount: 450,
      status: 'pending',
      time: '5 min ago',
    },
    {
      id: 'ORD002',
      customer: 'Priya Singh',
      items: 'Samosa x6',
      amount: 180,
      status: 'confirmed',
      time: '12 min ago',
    },
    {
      id: 'ORD003',
      customer: 'Amit Patel',
      items: 'Butter Chicken, Rice',
      amount: 320,
      status: 'preparing',
      time: '18 min ago',
    },
  ]);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.get('/api/restaurant/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const { restaurant, stats: apiStats } = response.data.data;
        setRestaurantData(prev => ({
          ...prev,
          name: restaurant.name,
          totalOrders: restaurant.totalOrders,
          pendingOrders: restaurant.pendingOrders,
          completedOrders: restaurant.completedOrders,
          totalMenuItems: restaurant.totalMenuItems,
          avgRating: restaurant.rating,
        }));
        setStats({
          todayOrders: apiStats.todayOrders,
          acceptanceRate: apiStats.acceptanceRate,
          preparationTime: apiStats.averagePrepTime,
        });
      }
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
      console.error(error);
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
        toast.success('Order accepted! ✅');
        fetchDashboard();
      }
    } catch (error) {
      toast.error('Failed to accept order');
    }
  };

  const handleRejectOrder = async (orderId) => {
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.post(
        `/api/restaurant/orders/${orderId}/reject`,
        { reason: 'Out of stock or temporarily unavailable' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.error('Order rejected');
        fetchDashboard();
      }
    } catch (error) {
      toast.error('Failed to reject order');
    }
  };

  return (
    <div className="restaurant-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">🍳 Restaurant Dashboard</h1>
            <p className="page-copy">Manage orders, menu, and restaurant operations</p>
          </div>
        </section>

        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div>
              <p className="stat-label">Today's Orders</p>
              <p className="stat-value">{stats.todayOrders}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div>
              <p className="stat-label">Today's Revenue</p>
              <p className="stat-value">₹{stats.todayRevenue}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div>
              <p className="stat-label">Acceptance Rate</p>
              <p className="stat-value">{stats.acceptanceRate}%</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">⏱️</div>
            <div>
              <p className="stat-label">Avg Prep Time</p>
              <p className="stat-value">{stats.preparationTime} min</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">Quick Actions</h2>
        </div>
        <div className="admin-grid">
          <Link to="/restaurant/orders" className="admin-card">
            <div className="admin-card-icon">📦</div>
            <h3>Manage Orders</h3>
            <p>{restaurantData.pendingOrders} pending</p>
          </Link>

          <Link to="/restaurant/menu" className="admin-card">
            <div className="admin-card-icon">🍲</div>
            <h3>Menu Items</h3>
            <p>{restaurantData.totalMenuItems} items</p>
          </Link>

          <Link to="/restaurant/settings" className="admin-card">
            <div className="admin-card-icon">⚙️</div>
            <h3>Restaurant Settings</h3>
            <p>Kitchen status, pricing, auto accept</p>
          </Link>

          <Link to="/restaurant/analytics" className="admin-card">
            <div className="admin-card-icon">📊</div>
            <h3>Analytics</h3>
            <p>Sales & performance</p>
          </Link>
        </div>

        {/* Recent Orders */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">🔔 Recent Orders (Accept/Reject)</h2>
        </div>

        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map(order => (
                <tr key={order.id}>
                  <td className="order-id">{order.id}</td>
                  <td>{order.customer}</td>
                  <td>{order.items}</td>
                  <td className="order-total">₹{order.amount}</td>
                  <td>
                    <span className={`status-badge ${order.status}`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                  <td>{order.time}</td>
                  <td>
                    {order.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="button button-small button-primary"
                          onClick={() => handleAcceptOrder(order.id)}
                          style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem' }}
                        >
                          ✅ Accept
                        </button>
                        <button
                          className="button button-small button-danger"
                          onClick={() => handleRejectOrder(order.id)}
                          style={{ padding: '0.5rem 0.8rem', fontSize: '0.85rem', background: '#dc2626', color: 'white' }}
                        >
                          ❌ Reject
                        </button>
                      </div>
                    ) : (
                      <Link
                        to={`/restaurant/orders/${order.id}`}
                        style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: '600' }}
                      >
                        Track →
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Overview Stats */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">📊 Overall Statistics</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
          <div className="stat-card">
            <div className="stat-icon">🎯</div>
            <div>
              <p className="stat-label">Total Orders</p>
              <p className="stat-value">{restaurantData.totalOrders}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏆</div>
            <div>
              <p className="stat-label">Rating</p>
              <p className="stat-value">{restaurantData.avgRating}⭐</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💵</div>
            <div>
              <p className="stat-label">Total Revenue</p>
              <p className="stat-value">₹{restaurantData.revenue}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✔️</div>
            <div>
              <p className="stat-label">Completed</p>
              <p className="stat-value">{restaurantData.completedOrders}</p>
            </div>
          </div>
        </div>

        {/* Quick Tips */}
        <div className="payment-section" style={{ marginTop: '2rem' }}>
          <h2 className="section-title">💡 Tips for Better Performance</h2>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div style={{ padding: '1rem', background: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0' }}>
              <p style={{ margin: 0, fontWeight: '600', color: '#166534' }}>⚡ Accept Orders Quickly</p>
              <p style={{ margin: '0.5rem 0 0', color: '#166534', fontSize: '0.9rem' }}>Respond to orders within 2 minutes for better ratings</p>
            </div>
            <div style={{ padding: '1rem', background: '#fef3c7', borderRadius: '12px', border: '1px solid #fde68a' }}>
              <p style={{ margin: 0, fontWeight: '600', color: '#92400e' }}>🍲 Keep Menu Updated</p>
              <p style={{ margin: '0.5rem 0 0', color: '#92400e', fontSize: '0.9rem' }}>Mark items as unavailable for faster order preparation</p>
            </div>
            <div style={{ padding: '1rem', background: '#dbeafe', borderRadius: '12px', border: '1px solid #bfdbfe' }}>
              <p style={{ margin: 0, fontWeight: '600', color: '#1d4ed8' }}>⏱️ Update Order Status</p>
              <p style={{ margin: '0.5rem 0 0', color: '#1d4ed8', fontSize: '0.9rem' }}>Update status when order starts cooking and when ready</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
