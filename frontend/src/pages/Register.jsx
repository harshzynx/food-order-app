import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (field, val) => {
    setForm((f) => ({ ...f, [field]: val }));
    setErrors((e) => ({ ...e, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.phone);
      toast.success('Account created! Welcome to FoodRush 🎉');
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      toast.error(msg);
      if (msg.toLowerCase().includes('email')) setErrors((prev) => ({ ...prev, email: 'Email already registered' }));
    } finally {
      setLoading(false);
    }
  };

  const strength = (p) => {
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  };

  const pw = strength(form.password);
  const pwLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];

  return (
    <div className="auth-page page-enter">
      <aside className="auth-side auth-side--red">
        <div className="auth-side-decor auth-side-decor--large" />
        <div className="auth-side-decor auth-side-decor--medium" />
        <div className="auth-side-decor auth-side-decor--small" />
        <div className="auth-side-content">
          <div className="auth-brand">🛵</div>
          <h2 className="auth-heading">Join FoodRush today.</h2>
          <p className="auth-copy">Create your free account and start ordering from the city’s best restaurants.</p>
          <div className="auth-feature-list">
            {['Order fast', 'Save addresses', 'Track orders', 'Member offers'].map((item) => (
              <div key={item} className="auth-feature-item">
                <span className="auth-feature-icon">✓</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="auth-header">
            <Link to="/" className="auth-back-link">← Back to home</Link>
            <div>
              <h1 className="auth-title">Create your account</h1>
              <p className="auth-subtitle">Join thousands of food lovers on FoodRush.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label className="form-label">Full name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="John Doe"
                className={`input-field ${errors.name ? 'input-error' : ''}`}
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => handleChange('email', e.target.value)}
                placeholder="you@example.com"
                className={`input-field ${errors.email ? 'input-error' : ''}`}
              />
              {errors.email && <p className="form-error">{errors.email}</p>}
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

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-group">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  placeholder="At least 6 characters"
                  className={`input-field ${errors.password ? 'input-error' : ''} input-with-icon`}
                />
                <button type="button" className="input-icon" onClick={() => setShowPass(!showPass)}>
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <div className="password-strength">
              <div className="strength-bar">
                {[1, 2, 3, 4, 5].map((step) => (
                  <span key={step} className={`strength-segment ${step <= pw ? 'strength-segment--active' : ''}`} />
                ))}
              </div>
              <p className="strength-label">{pwLabels[pw]}</p>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm password</label>
              <input
                type="password"
                value={form.confirmPassword}
                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                placeholder="Repeat your password"
                className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`}
              />
              {form.confirmPassword && form.password === form.confirmPassword && (
                <p className="form-success">Passwords match</p>
              )}
              {errors.confirmPassword && <p className="form-error">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" disabled={loading} className="button button-primary button-block button-loading">
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="auth-footnote">
            Already have an account?{' '}
            <Link to="/login" className="auth-link">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
