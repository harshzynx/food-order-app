import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function AdminOrderManagement() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'];
  const statusColors = {
    pending: '#ff6b6b',
    confirmed: '#ffd93d',
    preparing: '#6bcf7f',
    ready: '#4ecdc4',
    out_for_delivery: '#4d96fd',
    delivered: '#95e1d3',
    cancelled: '#e0e0e0',
  };

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/admin/orders?status=${filter}`, {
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

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/admin/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setOrders(orders.map(order =>
          order._id === orderId ? { ...order, status: newStatus } : order
        ));
        toast.success(`Order status updated to ${newStatus}`);
        setSelectedOrder(null);
      }
    } catch (error) {
      toast.error('Failed to update order status');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = orders;

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Order Management</h1>
            <p className="page-copy">Monitor and control all orders</p>
          </div>
        </section>

        <div className="order-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({orders.length})
          </button>
          {statuses.map(status => {
            const count = orders.filter(o => o.status === status).length;
            return count > 0 && (
              <button
                key={status}
                className={`filter-btn ${filter === status ? 'active' : ''}`}
                onClick={() => setFilter(status)}
              >
                {status.replace('_', ' ')} ({count})
              </button>
            );
          })}
        </div>

        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Restaurant</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    No orders found
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order._id}>
                    <td className="order-id">{order._id.slice(-8).toUpperCase()}</td>
                    <td>{order.user?.name || 'Unknown'}</td>
                    <td>{order.restaurant?.name || 'Unknown'}</td>
                    <td className="order-total">₹{order.total}</td>
                    <td>
                      <span className="status-badge" style={{ backgroundColor: statusColors[order.status] }}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="button button-small button-secondary"
                        onClick={() => setSelectedOrder(order)}
                        disabled={updating}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selectedOrder && (
          <div className="order-modal-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="order-modal" onClick={(e) => e.stopPropagation()}>
              <h2 className="card-title">Update Order {selectedOrder.id}</h2>
              <p className="page-copy">Current Status: {selectedOrder.status}</p>

              <div className="status-options">
                {statuses.map(status => (
                  <button
                    key={status}
                    className={`status-option ${selectedOrder.status === status ? 'current' : ''}`}
                    onClick={() => handleStatusChange(selectedOrder.id, status)}
                  >
                    {status.replace('_', ' ')}
                  </button>
                ))}
              </div>

              <button
                className="button button-ghost button-block"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
