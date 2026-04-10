import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import axios from 'axios';

export default function AdminPaymentSettings() {
  const [settings, setSettings] = useState({
    // Razorpay
    razorpayId: 'rzp_live_XXXXXXXXXXXXXX',
    razorpaySecret: '****************************',
    enableRazorpay: true,
    
    // Stripe
    stripePublishable: 'pk_live_XXXXXXXXXXXXXX',
    stripeSecret: '****************************',
    enableStripe: false,
    
    // UPI
    enableUPI: true,
    upiId: 'foodorder@upi',
    upiMerchantName: 'FoodRush India',
    
    // Cards (Visa/MasterCard)
    enableCards: true,
    cardProcessor: 'razorpay', // razorpay or stripe
    acceptedCards: {
      visa: true,
      mastercard: true,
      amex: false,
    },
    
    // Cash on Delivery
    enableCOD: true,
    codMaxAmount: 5000,
    codMinAmount: 50,
    codRequireVerification: true,
    
    // Payment Settings
    paymentTimeout: 10, // minutes
    recurringPayment: false,
    saveCardOption: true,
  });
  
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [tempSettings, setTempSettings] = useState(settings);
  const [showSecrets, setShowSecrets] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch payment settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/admin/payment-settings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data.success) {
          setSettings(response.data.data);
          setTempSettings(response.data.data);
        }
      } catch (err) {
        console.error('Failed to load payment settings:', err);
        // Use default settings if API fails
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (field, value) => {
    setTempSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleNestedChange = (parent, field, value) => {
    setTempSettings(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value }
    }));
  };

  const handleToggle = (field) => {
    setTempSettings(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleCardToggle = (cardType) => {
    setTempSettings(prev => ({
      ...prev,
      acceptedCards: {
        ...prev.acceptedCards,
        [cardType]: !prev.acceptedCards[cardType]
      }
    }));
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/admin/payment-settings',
        tempSettings,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setSettings(tempSettings);
        toast.success('Payment settings updated! 💳');
        setEditing(false);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to update settings';
      toast.error(errorMsg);
      console.error('Update error:', err);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="admin-page page-enter">
      <div className="container">
        <section className="admin-header">
          <div>
            <h1 className="page-title">⚙️ Payment Gateway Settings</h1>
            <p className="page-copy">Manage all payment methods and API configurations</p>
          </div>
          {!editing && (
            <button className="button button-primary" onClick={() => { setTempSettings(settings); setEditing(true); }}>
              ✏️ Edit Settings
            </button>
          )}
        </section>

        {/* Tabs */}
        {!editing && (
          <div className="payment-tabs" style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid #f0f0f0', paddingBottom: '1rem' }}>
            <button
              className={`filter-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              📋 Overview
            </button>
            <button
              className={`filter-btn ${activeTab === 'gateways' ? 'active' : ''}`}
              onClick={() => setActiveTab('gateways')}
            >
              🔗 Gateways
            </button>
            <button
              className={`filter-btn ${activeTab === 'methods' ? 'active' : ''}`}
              onClick={() => setActiveTab('methods')}
            >
              💳 Payment Methods
            </button>
            <button
              className={`filter-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              ⚙️ Advanced
            </button>
          </div>
        )}

        <div className="payment-methods">
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && !editing && (
            <section className="admin-overview">
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon">💳</div>
                  <div>
                    <p className="stat-label">Active Payment Methods</p>
                    <p className="stat-value">
                      {[settings.enableRazorpay, settings.enableStripe, settings.enableUPI, settings.enableCards, settings.enableCOD].filter(Boolean).length}
                    </p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div>
                    <p className="stat-label">Gateways Enabled</p>
                    <p className="stat-value">{settings.enableRazorpay + settings.enableStripe}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🔐</div>
                  <div>
                    <p className="stat-label">Card Types</p>
                    <p className="stat-value">{Object.values(settings.acceptedCards).filter(Boolean).length}</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🛵</div>
                  <div>
                    <p className="stat-label">COD Limit</p>
                    <p className="stat-value">₹{settings.codMaxAmount}</p>
                  </div>
                </div>
              </div>

              <section className="payment-section" style={{ marginTop: '2rem' }}>
                <h2 className="section-title">✅ Enabled Methods</h2>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {settings.enableRazorpay && <p style={{ margin: 0 }}><strong>💰 Razorpay</strong> - ID: {settings.razorpayId}</p>}
                  {settings.enableStripe && <p style={{ margin: 0 }}><strong>🔐 Stripe</strong> - Key: {settings.stripePublishable}</p>}
                  {settings.enableUPI && <p style={{ margin: 0 }}><strong>📱 UPI</strong> - {settings.upiId}</p>}
                  {settings.enableCards && <p style={{ margin: 0 }}><strong>💳 Cards</strong> - Via {settings.cardProcessor}</p>}
                  {settings.enableCOD && <p style={{ margin: 0 }}><strong>🛵 COD</strong> - ₹{settings.codMinAmount}-₹{settings.codMaxAmount}</p>}
                </div>
              </section>
            </section>
          )}

          {/* GATEWAYS TAB */}
          {(activeTab === 'gateways' || editing) && (
            <>
              <section className="payment-section">
                <h2 className="section-title">💰 Razorpay Gateway</h2>
                {!editing ? (
                  <div className="payment-view">
                    <div className="method-status">
                      <span>{settings.enableRazorpay ? '✅ Enabled' : '❌ Disabled'}</span>
                    </div>
                    <p className="page-copy" style={{ marginTop: '0.75rem' }}>
                      <strong>ID:</strong> {settings.razorpayId.substring(0, 15)}...
                    </p>
                  </div>
                ) : (
                  <div className="payment-form">
                    <div className="form-group">
                      <label className="form-label">Razorpay Key ID</label>
                      <input
                        type="text"
                        value={tempSettings.razorpayId}
                        onChange={(e) => handleChange('razorpayId', e.target.value)}
                        className="input-field"
                        placeholder="rzp_live_XXXXXXXXXXXXXX"
                      />
                      <small style={{ color: 'var(--muted)', marginTop: '0.25rem', display: 'block' }}>
                        Get from Razorpay Dashboard → Settings → API Keys
                      </small>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Razorpay Secret Key</label>
                      <input
                        type={showSecrets ? 'text' : 'password'}
                        value={tempSettings.razorpaySecret}
                        onChange={(e) => handleChange('razorpaySecret', e.target.value)}
                        className="input-field"
                        placeholder="Keep this secret"
                      />
                    </div>

                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="razorpay-toggle"
                        checked={tempSettings.enableRazorpay}
                        onChange={() => handleToggle('enableRazorpay')}
                      />
                      <label htmlFor="razorpay-toggle">✅ Enable Razorpay</label>
                    </div>
                  </div>
                )}
              </section>

              <section className="payment-section">
                <h2 className="section-title">🔐 Stripe Gateway</h2>
                {!editing ? (
                  <div className="payment-view">
                    <div className="method-status">
                      <span>{settings.enableStripe ? '✅ Enabled' : '❌ Disabled'}</span>
                    </div>
                    <p className="page-copy" style={{ marginTop: '0.75rem' }}>
                      <strong>Key:</strong> {settings.stripePublishable.substring(0, 15)}...
                    </p>
                  </div>
                ) : (
                  <div className="payment-form">
                    <div className="form-group">
                      <label className="form-label">Stripe Publishable Key</label>
                      <input
                        type="text"
                        value={tempSettings.stripePublishable}
                        onChange={(e) => handleChange('stripePublishable', e.target.value)}
                        className="input-field"
                        placeholder="pk_live_XXXXXXXXXXXXXX"
                      />
                      <small style={{ color: 'var(--muted)', marginTop: '0.25rem', display: 'block' }}>
                        Get from Stripe Dashboard → Developers → API Keys
                      </small>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Stripe Secret Key</label>
                      <input
                        type={showSecrets ? 'text' : 'password'}
                        value={tempSettings.stripeSecret}
                        onChange={(e) => handleChange('stripeSecret', e.target.value)}
                        className="input-field"
                        placeholder="sk_live_XXXXXXXXXXXXXX"
                      />
                    </div>

                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="stripe-toggle"
                        checked={tempSettings.enableStripe}
                        onChange={() => handleToggle('enableStripe')}
                      />
                      <label htmlFor="stripe-toggle">✅ Enable Stripe</label>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {/* PAYMENT METHODS TAB */}
          {(activeTab === 'methods' || editing) && (
            <>
              <section className="payment-section">
                <h2 className="section-title">📱 UPI Payment</h2>
                {!editing ? (
                  <div className="payment-view">
                    <div className="method-status">
                      <span>{settings.enableUPI ? '✅ Enabled' : '❌ Disabled'}</span>
                    </div>
                    <p className="page-copy" style={{ marginTop: '0.75rem' }}>
                      <strong>UPI ID:</strong> {settings.upiId}
                    </p>
                    <p className="page-copy">
                      <strong>Merchant:</strong> {settings.upiMerchantName}
                    </p>
                  </div>
                ) : (
                  <div className="payment-form">
                    <div className="form-group">
                      <label className="form-label">UPI ID</label>
                      <input
                        type="text"
                        value={tempSettings.upiId}
                        onChange={(e) => handleChange('upiId', e.target.value)}
                        className="input-field"
                        placeholder="yourcompany@upi"
                      />
                      <small style={{ color: 'var(--muted)', marginTop: '0.25rem', display: 'block' }}>
                        Format: username@bankname (e.g., foodorder@okaxis)
                      </small>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Merchant Name</label>
                      <input
                        type="text"
                        value={tempSettings.upiMerchantName}
                        onChange={(e) => handleChange('upiMerchantName', e.target.value)}
                        className="input-field"
                        placeholder="Your Company Name"
                      />
                    </div>

                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="upi-toggle"
                        checked={tempSettings.enableUPI}
                        onChange={() => handleToggle('enableUPI')}
                      />
                      <label htmlFor="upi-toggle">✅ Enable UPI</label>
                    </div>
                  </div>
                )}
              </section>

              <section className="payment-section">
                <h2 className="section-title">💳 Card Payments (Visa/MasterCard)</h2>
                {!editing ? (
                  <div className="payment-view">
                    <div className="method-status">
                      <span>{settings.enableCards ? '✅ Enabled' : '❌ Disabled'}</span>
                    </div>
                    <p className="page-copy" style={{ marginTop: '0.75rem' }}>
                      <strong>Processor:</strong> {settings.cardProcessor === 'razorpay' ? 'Razorpay' : 'Stripe'}
                    </p>
                    <p className="page-copy">
                      <strong>Accepted Cards:</strong> {Object.entries(settings.acceptedCards).filter(([_, v]) => v).map(([k]) => k.charAt(0).toUpperCase() + k.slice(1)).join(', ')}
                    </p>
                  </div>
                ) : (
                  <div className="payment-form">
                    <div className="form-group">
                      <label className="form-label">Card Processor</label>
                      <select
                        value={tempSettings.cardProcessor}
                        onChange={(e) => handleChange('cardProcessor', e.target.value)}
                        className="input-field"
                      >
                        <option value="razorpay">Razorpay</option>
                        <option value="stripe">Stripe</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label style={{ fontWeight: '600', display: 'block', marginBottom: '0.75rem' }}>Accepted Card Types</label>
                      <div style={{ display: 'grid', gap: '0.5rem' }}>
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="visa-toggle"
                            checked={tempSettings.acceptedCards.visa}
                            onChange={() => handleCardToggle('visa')}
                          />
                          <label htmlFor="visa-toggle">💜 Visa</label>
                        </div>
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="mastercard-toggle"
                            checked={tempSettings.acceptedCards.mastercard}
                            onChange={() => handleCardToggle('mastercard')}
                          />
                          <label htmlFor="mastercard-toggle">🔴 MasterCard</label>
                        </div>
                        <div className="form-group checkbox">
                          <input
                            type="checkbox"
                            id="amex-toggle"
                            checked={tempSettings.acceptedCards.amex}
                            onChange={() => handleCardToggle('amex')}
                          />
                          <label htmlFor="amex-toggle">🟦 American Express</label>
                        </div>
                      </div>
                    </div>

                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="cards-toggle"
                        checked={tempSettings.enableCards}
                        onChange={() => handleToggle('enableCards')}
                      />
                      <label htmlFor="cards-toggle">✅ Enable Card Payments</label>
                    </div>
                  </div>
                )}
              </section>

              <section className="payment-section">
                <h2 className="section-title">🛵 Cash on Delivery (COD)</h2>
                {!editing ? (
                  <div className="payment-view">
                    <div className="method-status">
                      <span>{settings.enableCOD ? '✅ Enabled' : '❌ Disabled'}</span>
                    </div>
                    <div style={{ marginTop: '1rem', display: 'grid', gap: '0.5rem' }}>
                      <p className="page-copy" style={{ margin: 0 }}>
                        <strong>Min Amount:</strong> ₹{settings.codMinAmount}
                      </p>
                      <p className="page-copy" style={{ margin: 0 }}>
                        <strong>Max Amount:</strong> ₹{settings.codMaxAmount}
                      </p>
                      <p className="page-copy" style={{ margin: 0 }}>
                        <strong>Verification:</strong> {settings.codRequireVerification ? 'Required' : 'Not Required'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="payment-form">
                    <div className="form-group">
                      <label className="form-label">Min Order Amount (₹)</label>
                      <input
                        type="number"
                        value={tempSettings.codMinAmount}
                        onChange={(e) => handleChange('codMinAmount', parseInt(e.target.value))}
                        className="input-field"
                        placeholder="50"
                        min="0"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Max Order Amount (₹)</label>
                      <input
                        type="number"
                        value={tempSettings.codMaxAmount}
                        onChange={(e) => handleChange('codMaxAmount', parseInt(e.target.value))}
                        className="input-field"
                        placeholder="5000"
                        min="0"
                      />
                    </div>

                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="cod-verify-toggle"
                        checked={tempSettings.codRequireVerification}
                        onChange={() => handleToggle('codRequireVerification')}
                      />
                      <label htmlFor="cod-verify-toggle">🔐 Require Customer Verification</label>
                    </div>

                    <div className="form-group checkbox">
                      <input
                        type="checkbox"
                        id="cod-toggle"
                        checked={tempSettings.enableCOD}
                        onChange={() => handleToggle('enableCOD')}
                      />
                      <label htmlFor="cod-toggle">✅ Enable Cash on Delivery</label>
                    </div>
                  </div>
                )}
              </section>
            </>
          )}

          {/* ADVANCED SETTINGS TAB */}
          {(activeTab === 'settings' || editing) && (
            <section className="payment-section">
              <h2 className="section-title">⚙️ Advanced Payment Settings</h2>
              {!editing ? (
                <div className="payment-view">
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    <p className="page-copy" style={{ margin: 0 }}>
                      <strong>Payment Timeout:</strong> {settings.paymentTimeout} minutes
                    </p>
                    <p className="page-copy" style={{ margin: 0 }}>
                      <strong>Recurring Payments:</strong> {settings.recurringPayment ? '✅ Enabled' : '❌ Disabled'}
                    </p>
                    <p className="page-copy" style={{ margin: 0 }}>
                      <strong>Save Card Option:</strong> {settings.saveCardOption ? '✅ Enabled' : '❌ Disabled'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="payment-form">
                  <div className="form-group">
                    <label className="form-label">Payment Timeout (minutes)</label>
                    <input
                      type="number"
                      value={tempSettings.paymentTimeout}
                      onChange={(e) => handleChange('paymentTimeout', parseInt(e.target.value))}
                      className="input-field"
                      placeholder="10"
                      min="1"
                      max="60"
                    />
                    <small style={{ color: 'var(--muted)', marginTop: '0.25rem', display: 'block' }}>
                      Payment window closes after this time
                    </small>
                  </div>

                  <div className="form-group checkbox">
                    <input
                      type="checkbox"
                      id="recurring-toggle"
                      checked={tempSettings.recurringPayment}
                      onChange={() => handleToggle('recurringPayment')}
                    />
                    <label htmlFor="recurring-toggle">Allow Recurring Payments (Subscriptions)</label>
                  </div>

                  <div className="form-group checkbox">
                    <input
                      type="checkbox"
                      id="save-card-toggle"
                      checked={tempSettings.saveCardOption}
                      onChange={() => handleToggle('saveCardOption')}
                    />
                    <label htmlFor="save-card-toggle">Allow Customers to Save Cards</label>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        {editing && (
          <div className="form-actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group checkbox">
                <input
                  type="checkbox"
                  id="show-secrets"
                  checked={showSecrets}
                  onChange={() => setShowSecrets(!showSecrets)}
                />
                <label htmlFor="show-secrets">🔓 Show Secret Keys</label>
              </div>
              <small style={{ color: 'var(--muted)' }}>For security review only</small>
            </div>
            <div style={{ display: 'grid', gap: '1rem' }}>
              <button className="button button-primary" onClick={handleSave} disabled={loading}>
                {loading ? '💾 Saving...' : '💾 Save All Changes'}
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
