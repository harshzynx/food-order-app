import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    activeRestaurants: 0,
    todayOrders: 0,
    todayRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch dashboard statistics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="auth-empty-page">
        <div className="empty-card">
          <div className="empty-emoji">🔐</div>
          <p className="empty-copy">Admin access required</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard page-enter">
      <div className="container">
        <section className="admin-hero">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-copy">Manage your food ordering platform</p>
        </section>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div>
              <p className="stat-label">Total Orders</p>
              <p className="stat-value">{loading ? '...' : stats.totalOrders}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div>
              <p className="stat-label">Total Revenue</p>
              <p className="stat-value">{loading ? '...' : `₹${stats.totalRevenue.toLocaleString()}`}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div>
              <p className="stat-label">Total Users</p>
              <p className="stat-value">{loading ? '...' : stats.totalUsers}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div>
              <p className="stat-label">Active Restaurants</p>
              <p className="stat-value">{loading ? '...' : stats.activeRestaurants}</p>
            </div>
          </div>
        </div>

        {/* Today's Stats */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">📊 Today's Performance</h2>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div>
              <p className="stat-label">Today's Orders</p>
              <p className="stat-value">{loading ? '...' : stats.todayOrders}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💵</div>
            <div>
              <p className="stat-label">Today's Revenue</p>
              <p className="stat-value">{loading ? '...' : `₹${stats.todayRevenue.toLocaleString()}`}</p>
            </div>
          </div>
        </div>

        <div className="admin-grid">
          <Link to="/admin/settings" className="admin-card">
            <div className="admin-card-icon">⚙️</div>
            <h3>Website Settings</h3>
            <p>Configure name, logo, and branding</p>
          </Link>

          <Link to="/admin/delivery" className="admin-card">
            <div className="admin-card-icon">🚗</div>
            <h3>Delivery Settings</h3>
            <p>Manage charges and delivery areas</p>
          </Link>

          <Link to="/admin/tax" className="admin-card">
            <div className="admin-card-icon">📊</div>
            <h3>Tax Settings</h3>
            <p>Configure GST and tax rates</p>
          </Link>

          <Link to="/admin/payment" className="admin-card">
            <div className="admin-card-icon">💳</div>
            <h3>Payment Gateway</h3>
            <p>Setup Razorpay and Stripe keys</p>
          </Link>

          <Link to="/admin/orders" className="admin-card">
            <div className="admin-card-icon">📋</div>
            <h3>Order Management</h3>
            <p>Control order statuses and tracking</p>
          </Link>

          <Link to="/admin/users" className="admin-card">
            <div className="admin-card-icon">👤</div>
            <h3>User Management</h3>
            <p>Manage roles and permissions</p>
          </Link>

          <Link to="/admin/reports" className="admin-card">
            <div className="admin-card-icon">📈</div>
            <h3>Sales Reports</h3>
            <p>View daily sales and analytics</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
