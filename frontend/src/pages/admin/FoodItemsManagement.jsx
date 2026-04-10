import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function FoodItemsManagement() {
  const [foodItems, setFoodItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 0,
    category: 'Main Course',
    spicy: 1,
    bestseller: false,
    available: true,
  });

  const categories = ['Starters', 'Main Course', 'Breads', 'Desserts', 'Beverages'];

  useEffect(() => {
    fetchFoodItems();
  }, []);

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/admin/food-items', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setFoodItems(response.data.data);
      }
    } catch (error) {
      toast.error('Failed to fetch food items');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price,
      category: item.category,
      spicy: item.spicy,
      bestseller: item.bestseller,
      available: item.available,
    });
    setEditing(true);
  };

  const handleSave = async () => {
    if (!formData.name || formData.price <= 0) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `/api/admin/food-items/${selectedItem.restaurantId}/${selectedItem._id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setFoodItems(foodItems.map(item =>
          item._id === selectedItem._id ? { ...item, ...formData } : item
        ));
        toast.success('Food item updated successfully');
        setEditing(false);
        setSelectedItem(null);
      }
    } catch (error) {
      toast.error('Failed to update food item');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.patch(
        `/api/admin/food-items/${item.restaurantId}/${item._id}/availability`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setFoodItems(foodItems.map(foodItem =>
          foodItem._id === item._id ? { ...foodItem, available: !foodItem.available } : foodItem
        ));
        toast.success('Availability updated');
      }
    } catch (error) {
      toast.error('Failed to update availability');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      setUpdating(true);
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `/api/admin/food-items/${item.restaurantId}/${item._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setFoodItems(foodItems.filter(foodItem => foodItem._id !== item._id));
        toast.success('Food item deleted');
      }
    } catch (error) {
      toast.error('Failed to delete food item');
      console.error(error);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Food Items Management</h1>
            <p className="page-copy">Add/Edit/Delete food items across all restaurants</p>
          </div>
        </section>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🍽️</div>
            <div>
              <p className="stat-label">Total Items</p>
              <p className="stat-value">{foodItems.length}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div>
              <p className="stat-label">Available</p>
              <p className="stat-value">{foodItems.filter(i => i.available).length}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🌟</div>
            <div>
              <p className="stat-label">Bestsellers</p>
              <p className="stat-value">{foodItems.filter(i => i.bestseller).length}</p>
            </div>
          </div>
        </div>

        {!editing ? (
          <div className="food-items-grid">
            {loading ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>Loading food items...</div>
            ) : foodItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem' }}>No food items found</div>
            ) : (
              foodItems.map(item => (
                <div key={item._id} className="food-item-card">
                  <div className="food-item-header">
                    <h3>{item.name}</h3>
                    <div className="food-item-badges">
                      {item.bestseller && <span className="badge bestseller">⭐ Bestseller</span>}
                      <span className={`badge ${item.available ? 'available' : 'unavailable'}`}>
                        {item.available ? '✅ Available' : '❌ Unavailable'}
                      </span>
                    </div>
                  </div>

                  <p className="food-item-description">{item.description}</p>

                  <div className="food-item-details">
                    <span className="category">{item.category}</span>
                    <span className="price">₹{item.price}</span>
                    <span className="spicy">{'🌶️'.repeat(item.spicy)}</span>
                  </div>

                  <div className="food-item-restaurant">
                    <small>Restaurant: {item.restaurantName}</small>
                  </div>

                  <div className="food-item-actions">
                    <button
                      className="button button-small button-secondary"
                      onClick={() => handleEdit(item)}
                      disabled={updating}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="button button-small button-primary"
                      onClick={() => handleToggleAvailability(item)}
                      disabled={updating}
                    >
                      {item.available ? '❌ Unavailable' : '✅ Available'}
                    </button>
                    <button
                      className="button button-small button-danger"
                      onClick={() => handleDelete(item)}
                      disabled={updating}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="edit-form">
            <h2>Edit Food Item</h2>
            <div className="form-grid">
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="input-field"
                  rows="3"
                />
              </div>

              <div className="form-group">
                <label>Price *</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                  className="input-field"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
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

              <div className="form-group">
                <label>Spice Level (1-3)</label>
                <input
                  type="number"
                  value={formData.spicy}
                  onChange={(e) => setFormData({ ...formData, spicy: parseInt(e.target.value) })}
                  className="input-field"
                  min="1"
                  max="3"
                />
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.bestseller}
                    onChange={(e) => setFormData({ ...formData, bestseller: e.target.checked })}
                  />
                  Bestseller
                </label>
              </div>

              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.available}
                    onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                  />
                  Available
                </label>
              </div>
            </div>

            <div className="form-actions">
              <button
                className="button button-primary"
                onClick={handleSave}
                disabled={updating}
              >
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                className="button button-secondary"
                onClick={() => {
                  setEditing(false);
                  setSelectedItem(null);
                }}
                disabled={updating}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}