import { useState } from 'react';
import toast from 'react-hot-toast';

export default function AdminTaxSettings() {
  const [settings, setSettings] = useState({
    gstPercentage: 18,
    serviceCharge: 5,
    platformFee: 2,
    applyTaxOn: 'subtotal', // 'subtotal', 'total'
  });
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);

  const handleChange = (field, value) => {
    setTempSettings(prev => ({ ...prev, [field]: isNaN(value) ? value : Number(value) }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      // TODO: Call API to save settings
      setSettings(tempSettings);
      toast.success('Tax settings updated! ✨');
      setEditing(false);
    } catch (err) {
      toast.error('Failed to update settings');
    } finally {
      setLoading(false);
    }
  };

  const calculateExample = () => {
    const subtotal = 500;
    const delivery = 30;
    const tax = (subtotal * tempSettings.gstPercentage) / 100;
    const service = (subtotal * tempSettings.serviceCharge) / 100;
    const platform = (subtotal * tempSettings.platformFee) / 100;
    return subtotal + delivery + tax + service + platform;
  };

  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">Tax Settings</h1>
            <p className="page-copy">Configure GST and service charges</p>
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
              <label>GST Percentage</label>
              <span className="setting-value">{settings.gstPercentage}%</span>
            </div>
            <div className="setting-row">
              <label>Service Charge</label>
              <span className="setting-value">{settings.serviceCharge}%</span>
            </div>
            <div className="setting-row">
              <label>Platform Fee</label>
              <span className="setting-value">{settings.platformFee}%</span>
            </div>
            <div className="setting-row">
              <label>Apply Tax On</label>
              <span className="setting-value capitalize">{settings.applyTaxOn}</span>
            </div>

            <div className="tax-example">
              <h3 className="card-title">Example Calculation</h3>
              <p className="page-copy">Based on ₹500 order + ₹30 delivery:</p>
              <ul className="tax-breakdown">
                <li>Subtotal: <strong>₹500</strong></li>
                <li>Delivery: <strong>₹30</strong></li>
                <li>GST ({settings.gstPercentage}%): <strong>₹{(500 * settings.gstPercentage) / 100}</strong></li>
                <li>Service Charge ({settings.serviceCharge}%): <strong>₹{(500 * settings.serviceCharge) / 100}</strong></li>
                <li>Platform Fee ({settings.platformFee}%): <strong>₹{(500 * settings.platformFee) / 100}</strong></li>
                <li className="total">Total: <strong>₹{calculateExample()}</strong></li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="settings-form">
            <div className="form-group">
              <label className="form-label">GST Percentage (%)</label>
              <input
                type="number"
                value={tempSettings.gstPercentage}
                onChange={(e) => handleChange('gstPercentage', e.target.value)}
                className="input-field"
                min="0"
                max="100"
                step="0.1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Service Charge (%)</label>
              <input
                type="number"
                value={tempSettings.serviceCharge}
                onChange={(e) => handleChange('serviceCharge', e.target.value)}
                className="input-field"
                min="0"
                max="100"
                step="0.1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Platform Fee (%)</label>
              <input
                type="number"
                value={tempSettings.platformFee}
                onChange={(e) => handleChange('platformFee', e.target.value)}
                className="input-field"
                min="0"
                max="100"
                step="0.1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Apply Tax On</label>
              <select
                value={tempSettings.applyTaxOn}
                onChange={(e) => handleChange('applyTaxOn', e.target.value)}
                className="input-field"
              >
                <option value="subtotal">Subtotal Only</option>
                <option value="total">Total (including delivery)</option>
              </select>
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
