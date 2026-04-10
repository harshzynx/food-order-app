import { useState } from 'react';
import toast from 'react-hot-toast';

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    websiteName: 'FoodRush',
    tagline: 'Order food from your favorite restaurants',
    description: 'A complete food delivery platform',
    logo: 'https://via.placeholder.com/200x100?text=FoodRush',
    email: 'harshsharma18089@gmail.com',
    phone: '+91 9122670674',
    address: 'Rajkot, Gujarat',
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);

  const handleChange = (field, value) => {
    setTempSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      // TODO: Call API to save settings
      setSettings(tempSettings);
      toast.success('Website settings updated! ✨');
      setEditing(false);
    } catch (err) {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Website Settings</h1>
            <p className="page-copy">Configure your website branding and contact information</p>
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
              <label>Website Name</label>
              <span className="setting-value">{settings.websiteName}</span>
            </div>
            <div className="setting-row">
              <label>Tagline</label>
              <span className="setting-value">{settings.tagline}</span>
            </div>
            <div className="setting-row">
              <label>Description</label>
              <span className="setting-value">{settings.description}</span>
            </div>
            <div className="setting-row">
              <label>Logo URL</label>
              <span className="setting-value">{settings.logo}</span>
            </div>
            <div className="setting-row">
              <label>Email</label>
              <span className="setting-value">{settings.email}</span>
            </div>
            <div className="setting-row">
              <label>Phone</label>
              <span className="setting-value">{settings.phone}</span>
            </div>
            <div className="setting-row">
              <label>Address</label>
              <span className="setting-value">{settings.address}</span>
            </div>
          </div>
        ) : (
          <div className="settings-form">
            <div className="form-group">
              <label className="form-label">Website Name</label>
              <input
                type="text"
                value={tempSettings.websiteName}
                onChange={(e) => handleChange('websiteName', e.target.value)}
                className="input-field"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tagline</label>
              <input
                type="text"
                value={tempSettings.tagline}
                onChange={(e) => handleChange('tagline', e.target.value)}
                className="input-field"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                value={tempSettings.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className="input-field"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Logo URL</label>
              <input
                type="url"
                value={tempSettings.logo}
                onChange={(e) => handleChange('logo', e.target.value)}
                className="input-field"
                placeholder="https://example.com/logo.png"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={tempSettings.email}
                onChange={(e) => handleChange('email', e.target.value)}
                className="input-field"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                value={tempSettings.phone}
                onChange={(e) => handleChange('phone', e.target.value)}
                className="input-field"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <input
                type="text"
                value={tempSettings.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="input-field"
              />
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
