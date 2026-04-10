import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function AdminUserManagement() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const roles = ['user', 'admin', 'delivery', 'restaurant'];
  const statuses = ['active', 'inactive', 'blocked'];

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/admin/users?role=${filter}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch users');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/admin/users/${userId}`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setUsers(users.map(user =>
          user._id === userId ? { ...user, role: newRole } : user
        ));
        toast.success(`Role updated successfully`);
        setSelectedUser(null);
      }
    } catch (error) {
      toast.error('Failed to update user role');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/admin/users/${userId}`,
        { isActive: newStatus === 'active' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setUsers(users.map(user =>
          user._id === userId ? { ...user, isActive: newStatus === 'active' } : user
        ));
        toast.success(`User status updated to ${newStatus}`);
        setSelectedUser(null);
      }
    } catch (error) {
      toast.error('Failed to update user status');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;

    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `/api/admin/users/${userId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setUsers(users.filter(user => user._id !== userId));
        toast.success('User deleted successfully');
        setSelectedUser(null);
      }
    } catch (error) {
      toast.error('Failed to delete user');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const filteredUsers = users;

  const roleColors = {
    user: '#4d96fd',
    admin: '#ff6b6b',
    delivery: '#6bcf7f',
    restaurant: '#ffd93d',
  };

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">User Management</h1>
            <p className="page-copy">Manage roles and permissions</p>
          </div>
        </section>

        <div className="user-filters">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({users.length})
          </button>
          <button
            className={`filter-btn ${filter === 'admin' ? 'active' : ''}`}
            onClick={() => setFilter('admin')}
          >
            Admins ({users.filter(u => u.role === 'admin').length})
          </button>
          <button
            className={`filter-btn ${filter === 'delivery' ? 'active' : ''}`}
            onClick={() => setFilter('delivery')}
          >
            Delivery ({users.filter(u => u.role === 'delivery').length})
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active ({users.filter(u => u.status === 'active').length})
          </button>
          <button
            className={`filter-btn ${filter === 'inactive' ? 'active' : ''}`}
            onClick={() => setFilter('inactive')}
          >
            Inactive ({users.filter(u => u.status === 'inactive').length})
          </button>
        </div>

        <div className="users-table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => (
                  <tr key={user._id}>
                    <td className="user-name">{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone || 'N/A'}</td>
                    <td>
                      <span className="role-badge" style={{ backgroundColor: roleColors[user.role] }}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                        {user.isActive ? 'active' : 'inactive'}
                      </span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="button button-small button-secondary"
                        onClick={() => setSelectedUser(user)}
                        disabled={updating}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selectedUser && (
          <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2 className="card-title">{selectedUser.name}</h2>
              <p className="page-copy">{selectedUser.email}</p>

              <div className="modal-section">
                <h3 className="card-title">Assign Role</h3>
                <div className="role-options">
                  {roles.map(role => (
                    <button
                      key={role}
                      className={`role-option ${selectedUser.role === role ? 'selected' : ''}`}
                      onClick={() => handleRoleChange(selectedUser.id, role)}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-section">
                <h3 className="card-title">User Status</h3>
                <div className="status-options-modal">
                  {statuses.map(status => (
                    <button
                      key={status}
                      className={`status-modal-btn ${selectedUser.status === status ? 'selected' : ''}`}
                      onClick={() => handleStatusChange(selectedUser.id, status)}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <button
                className="button button-ghost button-block"
                onClick={() => setSelectedUser(null)}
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
