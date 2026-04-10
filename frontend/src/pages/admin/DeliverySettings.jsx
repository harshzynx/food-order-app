import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AdminDeliverySettings() {
  const [settings, setSettings] = useState(null);
  const [tempSettings, setTempSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('foodrush_token');
        const { data } = await axios.get('/api/admin/delivery-settings', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSettings(data.data);
        setTempSettings(data.data);
      } catch (err) {
        toast.error('Failed to load delivery settings');
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setTempSettings(prev => ({ ...prev, [field]: typeof prev[field] === 'number' ? Number(value) : value }));
  };

  const handleToggle = (field) => {
    setTempSettings(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('foodrush_token');
      const { data } = await axios.put('/api/admin/delivery-settings', tempSettings, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSettings(data.data);
      setTempSettings(data.data);
      toast.success('Delivery settings updated! ✨');
      setEditing(false);
    } catch (err) {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  if (!settings) {
    return (
      <div className="admin-page page-enter">
        <div className="container">
          <div className="empty-card">
            <p className="page-copy">Loading delivery settings…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Delivery Settings</h1>
            <p className="page-copy">Configure delivery charges, range, ETA, and partner tools.</p>
          </div>
          {!editing && (
            <button className="button button-primary" onClick={() => { setTempSettings(settings); setEditing(true); }}>
              ✏️ Edit
            </button>
          )}
        </section>

        {!editing ? (
          <div className="settings-view">
            <div className="setting-row">
              <label>Base Delivery Fee (₹)</label>
              <span className="setting-value">₹{settings.baseFee}</span>
            </div>
            <div className="setting-row">
              <label>Per KM Fee (₹)</label>
              <span className="setting-value">₹{settings.perKmFee}/km</span>
            </div>
            <div className="setting-row">
              <label>Max Delivery Radius (KM)</label>
              <span className="setting-value">{settings.deliveryRadius} km</span>
            </div>
            <div className="setting-row">
              <label>Minimum Order Value (₹)</label>
              <span className="setting-value">₹{settings.minimumOrderValue}</span>
            </div>
            <div className="setting-row">
              <label>Min Delivery Time</label>
              <span className="setting-value">{settings.minDeliveryTime} min</span>
            </div>
            <div className="setting-row">
              <label>Max Delivery Time</label>
              <span className="setting-value">{settings.maxDeliveryTime} min</span>
            </div>
            <div className="setting-row">
              <label>Live tracking</label>
              <span className="setting-value">{settings.liveTrackingEnabled ? 'Enabled' : 'Disabled'}</span>
            </div>
            <div className="setting-row">
              <label>Delivery partner app</label>
              <span className="setting-value">{settings.deliveryPartnerAppEnabled ? 'Enabled' : 'Disabled'}</span>
            </div>
          </div>
        ) : (
          <div className="settings-form">
            <div className="form-group">
              <label className="form-label">Base Delivery Fee (₹)</label>
              <input
                type="number"
                value={tempSettings.baseFee}
                onChange={(e) => handleChange('baseFee', e.target.value)}
                className="input-field"
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Per KM Fee (₹)</label>
              <input
                type="number"
                value={tempSettings.perKmFee}
                onChange={(e) => handleChange('perKmFee', e.target.value)}
                className="input-field"
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Max Delivery Radius (KM)</label>
              <input
                type="number"
                value={tempSettings.deliveryRadius}
                onChange={(e) => handleChange('deliveryRadius', e.target.value)}
                className="input-field"
                min="1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Minimum Order Value (₹)</label>
              <input
                type="number"
                value={tempSettings.minimumOrderValue}
                onChange={(e) => handleChange('minimumOrderValue', e.target.value)}
                className="input-field"
                min="0"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Min Delivery Time (minutes)</label>
              <input
                type="number"
                value={tempSettings.minDeliveryTime}
                onChange={(e) => handleChange('minDeliveryTime', e.target.value)}
                className="input-field"
                min="5"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Max Delivery Time (minutes)</label>
              <input
                type="number"
                value={tempSettings.maxDeliveryTime}
                onChange={(e) => handleChange('maxDeliveryTime', e.target.value)}
                className="input-field"
                min="30"
              />
            </div>

            <div className="form-group checkbox">
              <input
                type="checkbox"
                id="liveTrackingEnabled"
                checked={tempSettings.liveTrackingEnabled}
                onChange={() => handleToggle('liveTrackingEnabled')}
              />
              <label htmlFor="liveTrackingEnabled">Enable live tracking</label>
            </div>

            <div className="form-group checkbox">
              <input
                type="checkbox"
                id="deliveryPartnerAppEnabled"
                checked={tempSettings.deliveryPartnerAppEnabled}
                onChange={() => handleToggle('deliveryPartnerAppEnabled')}
              />
              <label htmlFor="deliveryPartnerAppEnabled">Enable delivery partner app</label>
            </div>

            <div className="form-actions">
              <button className="button button-primary" onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
              <button className="button button-ghost" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
