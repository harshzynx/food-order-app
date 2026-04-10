import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function PaymentHistory() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchPaymentHistory();
  }, []);

  const fetchPaymentHistory = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/payments', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setPayments(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch payment history');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPayments = filter === 'all' ? payments : payments.filter(p => p.paymentMethod === filter);

  const totalRevenue = payments.reduce((sum, payment) => sum + payment.total, 0);
  const totalTransactions = payments.length;

  const paymentMethodStats = payments.reduce((acc, payment) => {
    acc[payment.paymentMethod] = (acc[payment.paymentMethod] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Payment History</h1>
            <p className="page-copy">View all payment transactions and history</p>
          </div>
        </section>

        {/* Payment Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">💰</div>
            <div>
              <p className="stat-label">Total Revenue</p>
              <p className="stat-value">₹{totalRevenue.toLocaleString()}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div>
              <p className="stat-label">Total Transactions</p>
              <p className="stat-value">{totalTransactions}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💳</div>
            <div>
              <p className="stat-label">Avg Transaction</p>
              <p className="stat-value">₹{totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0}</p>
            </div>
          </div>
        </div>

        {/* Payment Method Stats */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">Payment Methods</h2>
        </div>
        <div className="stats-grid">
          {Object.entries(paymentMethodStats).map(([method, count]) => (
            <div key={method} className="stat-card">
              <div className="stat-icon">
                {method === 'upi' ? '📱' : method === 'card' ? '💳' : method === 'cash' ? '💵' : '💰'}
              </div>
              <div>
                <p className="stat-label">{method.toUpperCase()}</p>
                <p className="stat-value">{count}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="order-filters" style={{ marginTop: '2rem', marginBottom: '2rem' }}>
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({payments.length})
          </button>
          {Object.keys(paymentMethodStats).map(method => (
            <button
              key={method}
              className={`filter-btn ${filter === method ? 'active' : ''}`}
              onClick={() => setFilter(method)}
            >
              {method.toUpperCase()} ({paymentMethodStats[method]})
            </button>
          ))}
        </div>

        {/* Payment History Table */}
        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Restaurant</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    Loading payment history...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    No payment records found
                  </td>
                </tr>
              ) : (
                filteredPayments.map(payment => (
                  <tr key={payment._id}>
                    <td className="order-id">{payment._id.slice(-8).toUpperCase()}</td>
                    <td>{payment.user?.name || 'Unknown'}</td>
                    <td>{payment.restaurant?.name || 'Unknown'}</td>
                    <td className="order-total">₹{payment.total}</td>
                    <td>
                      <span className="payment-method-badge">
                        {payment.paymentMethod?.toUpperCase() || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span className="status-badge delivered">
                        {payment.status}
                      </span>
                    </td>
                    <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        {filteredPayments.length > 0 && (
          <div className="payment-summary" style={{ marginTop: '2rem', padding: '1.5rem', background: '#f8f8f8', borderRadius: '16px' }}>
            <h3>Summary</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
              <div>
                <strong>Total Transactions:</strong> {filteredPayments.length}
              </div>
              <div>
                <strong>Total Revenue:</strong> ₹{filteredPayments.reduce((sum, p) => sum + p.total, 0).toLocaleString()}
              </div>
              <div>
                <strong>Average Transaction:</strong> ₹{Math.round(filteredPayments.reduce((sum, p) => sum + p.total, 0) / filteredPayments.length)}
              </div>
              <div>
                <strong>Period:</strong> {new Date(filteredPayments[filteredPayments.length - 1]?.createdAt).toLocaleDateString()} - {new Date(filteredPayments[0]?.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}