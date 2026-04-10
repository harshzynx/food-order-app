import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function RestaurantSettings() {
  const [restaurant, setRestaurant] = useState(null);
  const [kitchenStatus, setKitchenStatus] = useState('open');
  const [autoAcceptOrders, setAutoAcceptOrders] = useState(false);
  const [dynamicPricing, setDynamicPricing] = useState([]);
  const [newSlot, setNewSlot] = useState({ label: 'Rush Hour', from: '18:00', to: '21:00', multiplier: 1.2, active: true });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('foodrush_token');
        const response = await axios.get('/api/restaurant/settings', {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success) {
          const { data } = response.data;
          setRestaurant(data);
          setKitchenStatus(data.settings?.kitchenStatus || 'open');
          setAutoAcceptOrders(!!data.settings?.autoAcceptOrders);
          setDynamicPricing(data.settings?.dynamicPricing || []);
        }
      } catch (error) {
        toast.error('Unable to load restaurant settings');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem('foodrush_token');
      const response = await axios.put(
        '/api/restaurant/settings',
        {
          settings: {
            kitchenStatus,
            autoAcceptOrders,
            dynamicPricing,
          },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        toast.success('Restaurant settings saved successfully');
        setRestaurant((prev) => ({ ...prev, settings: response.data.data }));
      }
    } catch (error) {
      toast.error('Failed to save settings');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleAddSlot = () => {
    setDynamicPricing([...dynamicPricing, { ...newSlot }]);
    setNewSlot({ label: 'Rush Hour', from: '18:00', to: '21:00', multiplier: 1.2, active: true });
  };

  const updateSlot = (index, field, value) => {
    setDynamicPricing((prev) => prev.map((slot, idx) => (idx === index ? { ...slot, [field]: value } : slot)));
  };

  const removeSlot = (index) => {
    setDynamicPricing((prev) => prev.filter((_, idx) => idx !== index));
  };

  if (loading) {
    return (
      <div className="restaurant-page page-enter">
        <div className="container">
          <div className="empty-card">
            <p className="page-copy">Loading settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="restaurant-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">⚙️ Restaurant Settings</h1>
            <p className="page-copy">Configure kitchen status, auto-accept, menu schedule and rush pricing.</p>
          </div>
        </section>

        <div className="settings-grid">
          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Operations</p>
                <h2 className="card-title">Kitchen & Orders</h2>
              </div>
            </div>

            <div className="settings-list">
              <div className="settings-item">
                <div>
                  <h3 className="setting-title">Kitchen status</h3>
                  <p className="setting-description">Put the kitchen online or offline for orders.</p>
                </div>
                <div className="button-group">
                  <button
                    type="button"
                    className={`button ${kitchenStatus === 'open' ? 'button-primary' : 'button-ghost'}`}
                    onClick={() => setKitchenStatus('open')}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    className={`button ${kitchenStatus === 'closed' ? 'button-danger' : 'button-ghost'}`}
                    onClick={() => setKitchenStatus('closed')}
                  >
                    Closed
                  </button>
                </div>
              </div>

              <div className="settings-item">
                <div>
                  <h3 className="setting-title">Auto accept orders</h3>
                  <p className="setting-description">Automatically confirm new orders during staffed hours.</p>
                </div>
                <button
                  type="button"
                  className={`toggle-switch-button ${autoAcceptOrders ? 'active' : ''}`}
                  onClick={() => setAutoAcceptOrders((prev) => !prev)}
                >
                  <span className={`toggle-indicator ${autoAcceptOrders ? 'active' : ''}`} />
                </button>
              </div>
            </div>
          </section>

          <section className="profile-card">
            <div className="card-header">
              <div>
                <p className="eyebrow">Rush Pricing</p>
                <h2 className="card-title">Dynamic Pricing</h2>
              </div>
            </div>

            <div className="dynamic-pricing-list">
              {dynamicPricing.length === 0 ? (
                <p className="page-copy">No rush hours configured yet. Add a pricing window below.</p>
              ) : (
                dynamicPricing.map((slot, index) => (
                  <div key={`${slot.label}-${index}`} className="dynamic-pricing-row">
                    <div className="dynamic-pricing-row-main">
                      <strong>{slot.label}</strong>
                      <p className="page-copy">{slot.from} - {slot.to} • x{slot.multiplier}</p>
                    </div>
                    <div className="button-group">
                      <button
                        type="button"
                        className={`button button-small ${slot.active ? 'button-primary' : 'button-ghost'}`}
                        onClick={() => updateSlot(index, 'active', !slot.active)}
                      >
                        {slot.active ? 'Active' : 'Paused'}
                      </button>
                      <button
                        type="button"
                        className="button button-small button-danger"
                        onClick={() => removeSlot(index)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="profile-card-inner">
              <h3 className="setting-title">Add new dynamic pricing slot</h3>
              <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
                <input
                  type="text"
                  className="input-field"
                  value={newSlot.label}
                  onChange={(e) => setNewSlot({ ...newSlot, label: e.target.value })}
                  placeholder="Label, e.g. Dinner Rush"
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <input
                    type="time"
                    className="input-field"
                    value={newSlot.from}
                    onChange={(e) => setNewSlot({ ...newSlot, from: e.target.value })}
                  />
                  <input
                    type="time"
                    className="input-field"
                    value={newSlot.to}
                    onChange={(e) => setNewSlot({ ...newSlot, to: e.target.value })}
                  />
                </div>
                <input
                  type="number"
                  className="input-field"
                  min="1"
                  step="0.1"
                  value={newSlot.multiplier}
                  onChange={(e) => setNewSlot({ ...newSlot, multiplier: parseFloat(e.target.value) || 1 })}
                  placeholder="Price multiplier"
                />
                <button type="button" className="button button-primary" onClick={handleAddSlot}>
                  Add pricing slot
                </button>
              </div>
            </div>
          </section>
        </div>

        <div className="form-actions" style={{ marginTop: '2rem' }}>
          <button className="button button-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save settings'}
          </button>
        </div>
      </div>
    </div>
  );
}
