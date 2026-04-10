import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [topSellingItems, setTopSellingItems] = useState([]);
  const [userBehavior, setUserBehavior] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    fetchReports();
  }, [period, startDate, endDate]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const params = new URLSearchParams({ period });
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);

      const response = await axios.get(`/api/admin/reports?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        const payload = response.data.data;
        setReports(payload.reports || []);
        setTopSellingItems(payload.topSellingItems || []);
        setUserBehavior(payload.userBehavior || null);
      }
    } catch (error) {
      toast.error('Failed to fetch reports');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const totalOrders = reports.reduce((sum, report) => sum + report.totalOrders, 0);
  const totalRevenue = reports.reduce((sum, report) => sum + report.totalRevenue, 0);
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const formatPeriodLabel = (periodKey) => {
    switch (period) {
      case 'daily':
        return new Date(periodKey).toLocaleDateString();
      case 'weekly':
        return `Week of ${new Date(periodKey).toLocaleDateString()}`;
      case 'monthly':
        return new Date(periodKey).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      default:
        return periodKey;
    }
  };

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Sales Reports</h1>
            <p className="page-copy">Daily sales, revenue analytics, and performance metrics</p>
          </div>
        </section>

        {/* Filters */}
        <div className="report-filters" style={{ marginBottom: '2rem' }}>
          <div className="filter-group">
            <label>Period:</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="input-field"
              style={{ maxWidth: '150px' }}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Start Date:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field"
              style={{ maxWidth: '150px' }}
            />
          </div>

          <div className="filter-group">
            <label>End Date:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field"
              style={{ maxWidth: '150px' }}
            />
          </div>

          <button
            className="button button-primary"
            onClick={() => {
              setStartDate('');
              setEndDate('');
            }}
            style={{ marginLeft: '1rem' }}
          >
            Clear Dates
          </button>
        </div>

        {/* Summary Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📦</div>
            <div>
              <p className="stat-label">Total Orders</p>
              <p className="stat-value">{totalOrders}</p>
            </div>
          </div>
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
              <p className="stat-label">Avg Order Value</p>
              <p className="stat-value">₹{Math.round(averageOrderValue)}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📈</div>
            <div>
              <p className="stat-label">Reporting Period</p>
              <p className="stat-value">{period}</p>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">Sales Data</h2>
        </div>

        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Total Orders</th>
                <th>Total Revenue</th>
                <th>Average Order Value</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>
                    Loading reports...
                  </td>
                </tr>
              ) : reports.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>
                    No data available for the selected period
                  </td>
                </tr>
              ) : (
                reports.map((report, index) => (
                  <tr key={index}>
                    <td>{formatPeriodLabel(report._id)}</td>
                    <td>{report.totalOrders}</td>
                    <td className="order-total">₹{report.totalRevenue.toLocaleString()}</td>
                    <td>₹{Math.round(report.averageOrderValue)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Top Selling Items */}
        <div className="section-header" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
          <h2 className="section-title">Top Selling Food</h2>
          <p className="section-copy">See the most popular dishes by quantity sold and revenue.</p>
        </div>
        <div className="orders-table-wrapper" style={{ marginBottom: '2rem' }}>
          <table className="orders-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>
                    Loading top selling items...
                  </td>
                </tr>
              ) : topSellingItems.length === 0 ? (
                <tr>
                  <td colSpan="3" style={{ textAlign: 'center', padding: '2rem' }}>
                    No top selling item data available yet.
                  </td>
                </tr>
              ) : (
                topSellingItems.map((item, index) => (
                  <tr key={index}>
                    <td>{item.name || 'Unnamed Item'}</td>
                    <td>{item.quantitySold}</td>
                    <td>₹{item.revenue.toLocaleString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* User Behavior */}
        {userBehavior && (
          <div className="report-insights" style={{ marginTop: '2rem' }}>
            <div className="section-header" style={{ marginBottom: '1.5rem' }}>
              <h2 className="section-title">User Behavior</h2>
              <p className="section-copy">Track user activity, new signups, and engagement trends.</p>
            </div>
            <div className="insights-grid">
              <div className="insight-card">
                <h3>Active Users</h3>
                <p>{userBehavior.activeUsers}</p>
              </div>
              <div className="insight-card">
                <h3>New Users</h3>
                <p>{userBehavior.newUsers}</p>
              </div>
              <div className="insight-card">
                <h3>Avg Items / Order</h3>
                <p>{Math.round(userBehavior.averageItemsPerOrder || 0)}</p>
              </div>
              <div className="insight-card">
                <h3>Avg Order Value</h3>
                <p>₹{Math.round(userBehavior.averageOrderValue || 0)}</p>
              </div>
            </div>

            {userBehavior.topCustomers?.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <div className="section-header" style={{ marginBottom: '1rem' }}>
                  <h3 className="section-title">Top Customers</h3>
                </div>
                <div className="orders-table-wrapper">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Orders</th>
                        <th>Spent</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userBehavior.topCustomers.map((customer) => (
                        <tr key={customer.userId}>
                          <td>{customer.name}</td>
                          <td>{customer.email || '-'}</td>
                          <td>{customer.orders}</td>
                          <td>₹{customer.spent.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Additional Insights */}
        {reports.length > 0 && (
          <div className="report-insights" style={{ marginTop: '2rem' }}>
            <div className="section-header" style={{ marginBottom: '1.5rem' }}>
              <h2 className="section-title">📊 Insights</h2>
            </div>

            <div className="insights-grid">
              <div className="insight-card">
                <h3>Peak Performance</h3>
                <p>
                  Best performing period: <strong>
                    {formatPeriodLabel(reports.reduce((max, report) =>
                      report.totalRevenue > max.totalRevenue ? report : max, reports[0]
                    )._id)}
                  </strong>
                </p>
                <p>
                  Revenue: ₹{Math.max(...reports.map(r => r.totalRevenue)).toLocaleString()}
                </p>
              </div>

              <div className="insight-card">
                <h3>Order Trends</h3>
                <p>
                  Highest order count: <strong>
                    {reports.reduce((max, report) =>
                      report.totalOrders > max.totalOrders ? report : max, reports[0]
                    ).totalOrders} orders
                  </strong>
                </p>
                <p>
                  Period: {formatPeriodLabel(reports.reduce((max, report) =>
                    report.totalOrders > max.totalOrders ? report : max, reports[0]
                  )._id)}
                </p>
              </div>

              <div className="insight-card">
                <h3>Revenue Growth</h3>
                <p>
                  {reports.length > 1 ?
                    `Revenue trend: ${reports[0].totalRevenue > reports[reports.length - 1].totalRevenue ? '📈' : '📉'}`
                    : 'Insufficient data for trend analysis'
                  }
                </p>
                <p>
                  Compare first vs last period in results
                </p>
              </div>

              <div className="insight-card">
                <h3>Performance Score</h3>
                <p>
                  Average orders per period: <strong>{Math.round(totalOrders / reports.length)}</strong>
                </p>
                <p>
                  Average revenue per period: <strong>₹{Math.round(totalRevenue / reports.length).toLocaleString()}</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Export Option */}
        <div className="export-section" style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button
            className="button button-secondary"
            onClick={() => toast.success('Export feature coming soon!')}
          >
            📥 Export Report (Coming Soon)
          </button>
        </div>
      </div>
    </div>
  );
}