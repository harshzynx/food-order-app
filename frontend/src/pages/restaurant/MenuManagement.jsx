import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function MenuManagement() {
  const [menuItems, setMenuItems] = useState([
    {
      _id: '1',
      name: 'Samosa',
      description: 'Crispy triangular pastry with potato filling',
      price: 20,
      category: 'Starters',
      image: 'https://via.placeholder.com/100',
      available: true,
      spicy: 2,
      bestseller: true,
      scheduleEnabled: false,
      availableFrom: '08:00',
      availableTo: '21:00'
    },
    {
      _id: '2',
      name: 'Biryani',
      description: 'Fragrant rice cooked with meat and spices',
      price: 200,
      category: 'Main Course',
      image: 'https://via.placeholder.com/100',
      available: true,
      spicy: 3,
      bestseller: true,
    },
    {
      _id: '3',
      name: 'Naan',
      description: 'Traditional Indian breads',
      price: 30,
      category: 'Breads',
      image: 'https://via.placeholder.com/100',
      available: true,
      spicy: 1,
      bestseller: false,
    },
    {
      _id: '4',
      name: 'Butter Chicken',
      description: 'Creamy tomato-based chicken curry',
      price: 250,
      category: 'Main Course',
      image: 'https://via.placeholder.com/100',
      available: false,
      spicy: 2,
      bestseller: true,
    },
  ]);

  const [editing, setEditing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'Main Course',
    spicy: 1,
    bestseller: false,
    available: true,
    scheduleEnabled: false,
    availableFrom: '09:00',
    availableTo: '22:00'
  });

  const [filterAvailable, setFilterAvailable] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  const categories = ['Starters', 'Main Course', 'Breads', 'Desserts', 'Beverages'];

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.get('/api/restaurant/menu', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setMenuItems(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch menu items');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData(item);
    setEditing(true);
  };

  const handleSave = async () => {
    if (!formData.name || formData.price <= 0) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const token = localStorage.getItem('foodrush_token');

      if (selectedItem) {
        // Update existing item
        const response = await axios.put(
          `/api/restaurant/menu/${selectedItem._id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          setMenuItems(menuItems.map(item =>
            item._id === selectedItem._id ? { ...selectedItem, ...formData } : item
          ));
          toast.success('Menu item updated! ✅');
        }
      } else {
        // Add new item
        const response = await axios.post(
          '/api/restaurant/menu',
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          setMenuItems([...menuItems, response.data.data]);
          toast.success('Menu item added! ✅');
        }
      }

      setEditing(false);
      setSelectedItem(null);
    } catch (err) {
      toast.error('Failed to save menu item');
      console.error(err);
    }
  };

  const handleAddNew = () => {
    setSelectedItem(null);
    setFormData({
      name: '',
      description: '',
      price: 0,
      category: 'Main Course',
      spicy: 1,
      bestseller: false,
      available: true,
      scheduleEnabled: false,
      availableFrom: '09:00',
      availableTo: '22:00'
    });
    setEditing(true);
  };

  const handleToggleAvailability = async (itemId) => {
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.patch(
        `/api/restaurant/menu/${itemId}/availability`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        const updatedItems = menuItems.map(item =>
          item._id === itemId ? { ...item, available: !item.available } : item
        );
        setMenuItems(updatedItems);
        toast.success('Availability updated! ✅');
      }
    } catch (err) {
      toast.error('Failed to update availability');
      console.error(err);
    }
  };

  const handleDelete = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
const token = localStorage.getItem('foodrush_token');
        const response = await axios.delete(
          `/api/restaurant/menu/${itemId}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          setMenuItems(menuItems.filter(item => item._id !== itemId));
          toast.success('Item deleted');
        }
      } catch (err) {
        toast.error('Failed to delete item');
        console.error(err);
      }
    }
  };

  const filteredItems = menuItems.filter(item => {
    if (filterAvailable !== 'all') {
      const available = filterAvailable === 'available';
      if (item.available !== available) return false;
    }
    if (filterCategory !== 'all' && item.category !== filterCategory) return false;
    return true;
  });

  return (
    <div className="restaurant-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">🍲 Menu Management</h1>
            <p className="page-copy">Update food items, prices, and availability</p>
          </div>
          {!editing && (
            <button className="button button-primary" onClick={handleAddNew}>
              ➕ Add New Item
            </button>
          )}
        </section>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div>
              <p className="stat-label">Total Items</p>
              <p className="stat-value">{menuItems.length}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div>
              <p className="stat-label">Available</p>
              <p className="stat-value">{menuItems.filter(i => i.available).length}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🌟</div>
            <div>
              <p className="stat-label">Bestsellers</p>
              <p className="stat-value">{menuItems.filter(i => i.bestseller).length}</p>
            </div>
          </div>
        </div>

        {!editing ? (
          <>
            {/* Filters */}
            <div className="order-filters">
              <select
                value={filterAvailable}
                onChange={(e) => setFilterAvailable(e.target.value)}
                className="input-field"
                style={{ maxWidth: '150px', padding: '0.75rem' }}
              >
                <option value="all">All Availability</option>
                <option value="available">✅ Available</option>
                <option value="unavailable">❌ Unavailable</option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="input-field"
                style={{ maxWidth: '150px', padding: '0.75rem' }}
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Menu Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
              {filteredItems.map(item => (
                <div key={item._id} className="payment-section">
                  {/* Item Header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: '700' }}>
                        {item.name}
                        {item.bestseller && <span style={{ marginLeft: '0.5rem', color: '#ff7f00' }}>⭐</span>}
                      </h3>
                    </div>
                    {!item.available && (
                      <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem', background: '#fee2e2', color: '#991b1b', borderRadius: '999px', fontWeight: '600' }}>
                        Out of Stock
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {item.description && (
                    <p style={{ margin: '0 0 0.75rem', fontSize: '0.85rem', color: 'var(--muted)', lineHeight: '1.5' }}>
                      {item.description}
                    </p>
                  )}

                  {/* Info Tags */}
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', background: '#f0f9ff', color: '#1d4ed8', borderRadius: '6px' }}>
                      {item.category}
                    </span>
                    <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', background: '#fef3c7', color: '#92400e', borderRadius: '6px' }}>
                      {'🌶️'.repeat(item.spicy)}
                    </span>
                    {item.scheduleEnabled && (
                      <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', background: '#eaebff', color: '#4338ca', borderRadius: '6px' }}>
                        {item.availableFrom} - {item.availableTo}
                      </span>
                    )}
                  </div>

                  {/* Price */}
                  <p style={{ margin: '0 0 0.25rem', fontSize: '1.3rem', fontWeight: '800', color: 'var(--accent)' }}>
                    ₹{item.price}
                  </p>
                  {item.dynamicPricingLabel && (
                    <p style={{ margin: '0 0 1rem', fontSize: '0.8rem', color: '#6b7280' }}>
                      {item.dynamicPricingLabel}
                    </p>
                  )}

                  {/* Actions */}
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    <button
                      className="button button-primary"
                      onClick={() => handleEdit(item)}
                      style={{ width: '100%' }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className={`button ${item.available ? 'button-ghost' : 'button-primary'}`}
                      onClick={() => handleToggleAvailability(item._id)}
                      style={{ width: '100%', color: item.available ? 'var(--accent)' : 'white', background: item.available ? 'transparent' : '#16a34a' }}
                    >
                      {item.available ? '🔕 Mark Unavailable' : '✅ Mark Available'}
                    </button>
                    <button
                      className="button button-ghost"
                      onClick={() => handleDelete(item._id)}
                      style={{ width: '100%', color: '#dc2626', borderColor: '#fecaca' }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', background: '#f8f8f8', borderRadius: '16px', marginTop: '2rem' }}>
                <p style={{ margin: 0, color: 'var(--muted)' }}>No items match the selected filters</p>
              </div>
            )}
          </>
        ) : (
          /* Edit Form */
          <div className="payment-section" style={{ maxWidth: '600px', margin: '2rem auto' }}>
            <h2 style={{ marginTop: 0 }}>
              {selectedItem ? '✏️ Edit Item' : '➕ Add New Item'}
            </h2>

            <div className="payment-form">
              <div className="form-group">
                <label className="form-label">Item Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="e.g., Butter Chicken"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  placeholder="Brief description"
                  rows={3}
                  style={{ resize: 'none', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Price (₹) *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
                    className="input-field"
                    placeholder="0"
                    min="0"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="input-field"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Spice Level</label>
                  <select
                    value={formData.spicy}
                    onChange={(e) => setFormData({ ...formData, spicy: parseInt(e.target.value) })}
                    className="input-field"
                  >
                    <option value="1">🌶️ Mild</option>
                    <option value="2">🌶️🌶️ Medium</option>
                    <option value="3">🌶️🌶️🌶️ Hot</option>
                  </select>
                </div>

                <div></div>
              </div>

              <div className="form-group checkbox">
                <input
                  type="checkbox"
                  id="bestseller"
                  checked={formData.bestseller}
                  onChange={(e) => setFormData({ ...formData, bestseller: e.target.checked })}
                />
                <label htmlFor="bestseller">⭐ Mark as Bestseller</label>
              </div>

              <div className="form-group checkbox">
                <input
                  type="checkbox"
                  id="available"
                  checked={formData.available}
                  onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                />
                <label htmlFor="available">✅ Is Available</label>
              </div>

              <div className="form-group checkbox">
                <input
                  type="checkbox"
                  id="scheduleEnabled"
                  checked={formData.scheduleEnabled}
                  onChange={(e) => setFormData({ ...formData, scheduleEnabled: e.target.checked })}
                />
                <label htmlFor="scheduleEnabled">⏰ Enable time-based availability</label>
              </div>

              {formData.scheduleEnabled && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Available From</label>
                    <input
                      type="time"
                      value={formData.availableFrom}
                      onChange={(e) => setFormData({ ...formData, availableFrom: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Available To</label>
                    <input
                      type="time"
                      value={formData.availableTo}
                      onChange={(e) => setFormData({ ...formData, availableTo: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button className="button button-primary" onClick={handleSave}>
                  💾 {selectedItem ? 'Update Item' : 'Add Item'}
                </button>
                <button className="button button-ghost" onClick={() => setEditing(false)}>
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
