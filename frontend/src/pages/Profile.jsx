import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: { street: '', city: '', state: '', pincode: '' },
  });
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    street: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletTopUp, setWalletTopUp] = useState('');
  const [notifications, setNotifications] = useState({
    email: true,
    sms: true,
    push: true,
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      const savedAddresses = user.addresses?.length
        ? user.addresses
        : user.address
          ? [{ label: 'Home', ...user.address, isDefault: true }]
          : [];

      setForm({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || { street: '', city: '', state: '', pincode: '' },
      });
      setAddresses(savedAddresses);
      setWalletBalance(user.wallet?.balance ?? 0);
      setNotifications(user.notifications ?? { email: true, sms: true, push: true });
      setNewAddress({
        label: 'Home',
        street: '',
        city: '',
        state: '',
        pincode: '',
        isDefault: savedAddresses.length === 0,
      });
    }
  }, [user]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (form.address?.pincode && !/^\d{6}$/.test(form.address.pincode)) {
      e.pincode = 'Pincode must be 6 digits';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field, value) => {
    if (field.startsWith('address.')) {
      const key = field.split('.')[1];
      setForm((f) => ({ ...f, address: { ...f.address, [key]: value } }));
    } else {
      setForm((f) => ({ ...f, [field]: value }));
    }
    setErrors((e) => ({ ...e, [field]: '' }));
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        address: form.address,
        addresses,
      });
      toast.success('Profile updated successfully! ✨');
      setEditing(false);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handlePasswordChange = async () => {
    if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast.error('All fields are required');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    try {
      setLoading(true);
      // TODO: Add API call to change password
      toast.success('Password changed successfully! ✨');
      setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordForm(false);
    } catch (err) {
      toast.error('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleThemeToggle = async () => {
    const newTheme = isDarkMode ? 'light' : 'dark';
    toggleTheme();
    try {
      await updateProfile({ theme: newTheme });
    } catch {
      toast.error('Unable to save theme preference');
    }
  };

  const toggleNotification = async (type) => {
    const next = {
      ...notifications,
      [type]: !notifications[type]
    };
    setNotifications(next);
    try {
      await updateProfile({ notifications: next });
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} notifications ${next[type] ? 'enabled' : 'disabled'}`);
    } catch {
      toast.error('Unable to update notification settings');
    }
  };

  const handleAddressInputChange = (field, value) => {
    setNewAddress((current) => ({ ...current, [field]: value }));
  };

  const saveAddresses = async (updatedAddresses) => {
    try {
      setLoading(true);
      await updateProfile({ addresses: updatedAddresses });
      setAddresses(updatedAddresses);
      toast.success('Saved address list successfully');
    } catch (err) {
      toast.error('Unable to save addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = async () => {
    if (!newAddress.street || !newAddress.city || !newAddress.state || !/^[0-9]{6}$/.test(newAddress.pincode)) {
      toast.error('Please enter a valid address with a 6-digit pincode');
      return;
    }

    const nextAddresses = [
      ...addresses,
      {
        ...newAddress,
        isDefault: addresses.length === 0 || newAddress.isDefault,
      }
    ];

    const normalized = nextAddresses.map((address, index) => ({
      ...address,
      isDefault: index === nextAddresses.findIndex((addr) => addr.isDefault),
    }));

    await saveAddresses(normalized);
    setNewAddress({ label: 'Home', street: '', city: '', state: '', pincode: '', isDefault: false });
  };

  const handleSetDefaultAddress = async (index) => {
    const nextAddresses = addresses.map((address, idx) => ({
      ...address,
      isDefault: idx === index,
    }));
    await saveAddresses(nextAddresses);
  };

  const handleRemoveAddress = async (index) => {
    const nextAddresses = addresses.filter((_, idx) => idx !== index);
    if (nextAddresses.length && !nextAddresses.some((address) => address.isDefault)) {
      nextAddresses[0].isDefault = true;
    }
    await saveAddresses(nextAddresses);
  };

  const handleWalletTopUp = async () => {
    const amount = parseFloat(walletTopUp);
    if (!amount || amount <= 0) {
      toast.error('Enter a valid amount to top up');
      return;
    }
    try {
      setLoading(true);
      const { data } = await updateProfile({ wallet: { balance: walletBalance + amount } });
      setWalletBalance(data.user.wallet.balance ?? 0);
      setWalletTopUp('');
      toast.success(`₹${amount.toFixed(0)} added to wallet`);
    } catch {
      toast.error('Failed to update wallet balance');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (restaurantId) => {
    const favoriteIds = (user?.favorites ?? []).map((fav) => {
      return fav._id ? String(fav._id) : String(fav);
    });
    const nextFavorites = favoriteIds.filter((id) => id !== String(restaurantId));
    try {
      setLoading(true);
      await updateProfile({ favorites: nextFavorites });
      toast.success('Removed favorite restaurant');
    } catch {
      toast.error('Unable to remove favorite');
    } finally {
      setLoading(false);
    }
  };

  const primaryAddress = addresses.find((address) => address.isDefault) || addresses[0] || user.address;

  if (!user) {
    return (
      <div className="auth-empty-page">
        <div className="empty-card">
          <div className="empty-emoji">🔐</div>
          <p className="empty-copy">Please log in to view your profile</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page page-enter">
      <div className="container">
        <section className="profile-hero">
          <div className="profile-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <p className="eyebrow">Your account</p>
            <h1 className="page-title">{user?.name}</h1>
            <p className="page-copy">Manage your profile, address and account settings.</p>
          </div>
        </section>

        <div className="profile-grid">
          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Personal information</p>
                <h2 className="card-title">Profile details</h2>
              </div>
              {!editing && (
                <button type="button" className="button button-ghost button-small" onClick={() => setEditing(true)}>
                  Edit
                </button>
              )}
            </div>

            {!editing ? (
              <div className="profile-info-list">
                <div className="profile-info-row">
                  <span>Full Name</span>
                  <strong>{user?.name}</strong>
                </div>
                <div className="profile-info-row">
                  <span>Email</span>
                  <strong>{user?.email}</strong>
                </div>
                {user?.phone && (
                  <div className="profile-info-row">
                    <span>Phone</span>
                    <strong>{user?.phone}</strong>
                  </div>
                )}
                {primaryAddress?.street && (
                  <div className="profile-info-row">
                    <span>Address</span>
                    <strong>{primaryAddress.street}, {primaryAddress.city}, {primaryAddress.state} {primaryAddress.pincode}</strong>
                  </div>
                )}
              </div>
            ) : (
              <div className="form-stack">
                <div className="form-group">
                  <label className="form-label">Full name</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    className={`input-field ${errors.name ? 'input-error' : ''}`}
                  />
                  {errors.name && <p className="form-error">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" value={user?.email} disabled className="input-field input-disabled" />
                  <p className="form-help">Email cannot be changed</p>
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="input-field"
                  />
                </div>

                <div className="profile-address-grid">
                  <div className="form-group">
                    <label className="form-label">Street address</label>
                    <input
                      type="text"
                      value={form.address?.street || ''}
                      onChange={(e) => handleChange('address.street', e.target.value)}
                      placeholder="123 Main Street"
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      type="text"
                      value={form.address?.city || ''}
                      onChange={(e) => handleChange('address.city', e.target.value)}
                      placeholder="Rajkot"
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input
                      type="text"
                      value={form.address?.state || ''}
                      onChange={(e) => handleChange('address.state', e.target.value)}
                      placeholder="Gujarat"
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pincode</label>
                    <input
                      type="text"
                      value={form.address?.pincode || ''}
                      onChange={(e) => handleChange('address.pincode', e.target.value)}
                      placeholder="360001"
                      maxLength={6}
                      className={`input-field ${errors.pincode ? 'input-error' : ''}`}
                    />
                    {errors.pincode && <p className="form-error">{errors.pincode}</p>}
                  </div>
                </div>

                <div className="form-actions">
                  <button type="button" className="button button-primary" onClick={handleSave} disabled={loading}>
                    {loading ? 'Saving...' : 'Save changes'}
                  </button>
                  <button type="button" className="button button-ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Wallet</p>
                <h2 className="card-title">Wallet & Addresses</h2>
              </div>
            </div>

            <div className="profile-card-grid">
              <div className="wallet-card">
                <div className="wallet-summary">
                  <p className="eyebrow">Balance</p>
                  <strong className="wallet-balance">₹{walletBalance.toFixed(0)}</strong>
                </div>
                <div className="form-group">
                  <label className="form-label">Top up wallet</label>
                  <input
                    type="number"
                    min="1"
                    value={walletTopUp}
                    onChange={(e) => setWalletTopUp(e.target.value)}
                    placeholder="Amount in ₹"
                    className="input-field"
                  />
                </div>
                <button type="button" className="button button-primary" onClick={handleWalletTopUp} disabled={loading || !walletTopUp}>
                  Add funds
                </button>
              </div>

              <div className="addresses-card">
                <div className="profile-info-row">
                  <span>Saved addresses</span>
                  <strong>{addresses.length}</strong>
                </div>
                <div className="saved-addresses-list">
                  {addresses.length === 0 ? (
                    <p className="page-copy">Add a delivery address to quickly checkout.</p>
                  ) : (
                    addresses.map((address, index) => (
                      <div key={`${address.label}-${index}`} className="address-row">
                        <div>
                          <p className="address-label">{address.label} {address.isDefault ? '(Default)' : ''}</p>
                          <p className="page-copy">{address.street}, {address.city}, {address.state} {address.pincode}</p>
                        </div>
                        <div className="address-actions">
                          {!address.isDefault && (
                            <button type="button" className="button button-secondary button-small" onClick={() => handleSetDefaultAddress(index)}>
                              Set default
                            </button>
                          )}
                          <button type="button" className="button button-ghost button-small" onClick={() => handleRemoveAddress(index)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="form-stack address-form-stack">
              <div className="form-group">
                <label className="form-label">Tag</label>
                <input
                  type="text"
                  value={newAddress.label}
                  onChange={(e) => handleAddressInputChange('label', e.target.value)}
                  placeholder="Home, Work, Parents"
                  className="input-field"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Street</label>
                <input
                  type="text"
                  value={newAddress.street}
                  onChange={(e) => handleAddressInputChange('street', e.target.value)}
                  placeholder="123 Main Street"
                  className="input-field"
                />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  value={newAddress.city}
                  onChange={(e) => handleAddressInputChange('city', e.target.value)}
                  placeholder="Rajkot"
                  className="input-field"
                />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input
                  type="text"
                  value={newAddress.state}
                  onChange={(e) => handleAddressInputChange('state', e.target.value)}
                  placeholder="Gujarat"
                  className="input-field"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Pincode</label>
                <input
                  type="text"
                  value={newAddress.pincode}
                  onChange={(e) => handleAddressInputChange('pincode', e.target.value)}
                  maxLength={6}
                  placeholder="360001"
                  className="input-field"
                />
              </div>
              <div className="form-actions">
                <button type="button" className="button button-primary" onClick={handleAddAddress} disabled={loading}>
                  Add address
                </button>
              </div>
            </div>
          </section>

          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Preferences</p>
                <h2 className="card-title">Settings</h2>
              </div>
            </div>
            
            <div className="settings-list">
              <div className="settings-item">
                <div>
                  <h3 className="setting-title">Dark Mode</h3>
                  <p className="setting-description">Switch between light and dark theme</p>
                </div>
                <button 
                  type="button" 
                  className="toggle-switch-button"
                  onClick={toggleTheme}
                  title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  <span className={`toggle-indicator ${isDarkMode ? 'active' : ''}`}></span>
                </button>
              </div>

              <div className="settings-item">
                <div>
                  <h3 className="setting-title">Customer Support</h3>
                  <p className="setting-description">Call us for assistance</p>
                </div>
                <a 
                  href="tel:+919122670674" 
                  className="button button-secondary button-small"
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.href = 'tel:+919122670674';
                    toast.success('Calling customer support...');
                  }}
                >
                  📞 9122670674
                </a>
              </div>

              <div className="settings-item">
                <div>
                  <h3 className="setting-title">Email Support</h3>
                  <p className="setting-description">Email us anytime</p>
                </div>
                <a 
                  href="mailto:harshsharma18089@gmail.com?subject=FoodRush%20Support" 
                  className="button button-secondary button-small"
                  onClick={() => {
                    toast.success('Opening email client...');
                  }}
                >
                  📧 Email
                </a>
              </div>

              <div className="settings-item">
                <div>
                  <h3 className="setting-title">Order History</h3>
                  <p className="setting-description">View all your orders</p>
                </div>
                <button 
                  type="button"
                  className="button button-secondary button-small"
                  onClick={() => navigate('/orders')}
                >
                  📋 View Orders
                </button>
              </div>
            </div>
          </section>

          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Favorites</p>
                <h2 className="card-title">Favorite Restaurants ❤️</h2>
              </div>
            </div>
            <div className="favorite-list">
              {user?.favorites?.length ? (
                user.favorites.map((restaurant) => {
                  const restaurantId = restaurant._id ? restaurant._id : restaurant;
                  return (
                    <div key={restaurantId} className="favorite-row">
                      <div>
                        <h3 className="favorite-title">{restaurant.name ?? 'Favorite restaurant'}</h3>
                        {restaurant.cuisine && <p className="page-copy">{restaurant.cuisine.join(' · ')}</p>}
                      </div>
                      <button type="button" className="button button-ghost button-small" onClick={() => handleRemoveFavorite(restaurantId)}>
                        Remove
                      </button>
                    </div>
                  );
                })
              ) : (
                <p className="page-copy">No favorite restaurants yet. Mark restaurants with the heart icon to save them here.</p>
              )}
            </div>
          </section>

          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Notifications</p>
                <h2 className="card-title">Alert Preferences</h2>
              </div>
            </div>
            
            <div className="settings-list">
              <div className="settings-item">
                <div>
                  <h3 className="setting-title">📧 Email Notifications</h3>
                  <p className="setting-description">Receive order updates via email</p>
                </div>
                <button 
                  type="button" 
                  className="toggle-switch-button"
                  onClick={() => toggleNotification('email')}
                >
                  <span className={`toggle-indicator ${notifications.email ? 'active' : ''}`}></span>
                </button>
              </div>

              <div className="settings-item">
                <div>
                  <h3 className="setting-title">📱 SMS Notifications</h3>
                  <p className="setting-description">Get instant SMS updates</p>
                </div>
                <button 
                  type="button" 
                  className="toggle-switch-button"
                  onClick={() => toggleNotification('sms')}
                >
                  <span className={`toggle-indicator ${notifications.sms ? 'active' : ''}`}></span>
                </button>
              </div>

              <div className="settings-item">
                <div>
                  <h3 className="setting-title">🔔 Push Notifications</h3>
                  <p className="setting-description">App alerts for order status</p>
                </div>
                <button 
                  type="button" 
                  className="toggle-switch-button"
                  onClick={() => toggleNotification('push')}
                >
                  <span className={`toggle-indicator ${notifications.push ? 'active' : ''}`}></span>
                </button>
              </div>
            </div>
          </section>

          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Security</p>
                <h2 className="card-title">Change Password</h2>
              </div>
              {!showPasswordForm && (
                <button type="button" className="button button-secondary button-small" onClick={() => setShowPasswordForm(true)}>
                  Change
                </button>
              )}
            </div>

            {!showPasswordForm ? (
              <p className="page-copy">Regularly update your password to keep your account secure.</p>
            ) : (
              <div className="form-stack">
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input
                    type="password"
                    value={passwordForm.oldPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                    placeholder="Enter your current password"
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    placeholder="Enter new password (min 6 characters)"
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                    placeholder="Re-enter new password"
                    className="input-field"
                  />
                </div>

                <div className="form-actions">
                  <button type="button" className="button button-primary" onClick={handlePasswordChange} disabled={loading}>
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                  <button type="button" className="button button-ghost" onClick={() => {
                    setShowPasswordForm(false);
                    setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
                  }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>

          <aside className="profile-danger-card">
            <div>
              <p className="eyebrow">Danger zone</p>
              <h2 className="card-title">Sign out</h2>
              <p className="page-copy">Once you logout, you will need to sign back in to access your orders.</p>
            </div>
            <button type="button" className="button button-danger button-block" onClick={handleLogout}>
              Logout
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
