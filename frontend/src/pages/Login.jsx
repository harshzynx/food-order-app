import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎉');
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
      if (msg.includes('password')) setErrors({ password: 'Incorrect password' });
      else if (msg.includes('email')) setErrors({ email: 'Email not found' });
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setForm({ email: 'demo@foodorder.com', password: 'demo1234' });
    setErrors({});
  };

  return (
    <div className="auth-page page-enter">
      <aside className="auth-side auth-side--orange">
        <div className="auth-side-decor auth-side-decor--large" />
        <div className="auth-side-decor auth-side-decor--medium" />
        <div className="auth-side-decor auth-side-decor--small" />
        <div className="auth-side-content">
          <div className="auth-brand">🍽️</div>
          <h2 className="auth-heading">Delicious food, delivered fast.</h2>
          <p className="auth-copy">Order from the best restaurants in town and enjoy fresh meals in minutes.</p>
          <div className="auth-feature-list">
            {['Fast delivery', 'Fresh ingredients', 'Secure checkout', 'Live order tracking'].map((item) => (
              <div key={item} className="auth-feature-item">
                <span className="auth-feature-icon">•</span>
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
              <h1 className="auth-title">Welcome back!</h1>
              <p className="auth-subtitle">Sign in to continue your food journey.</p>
            </div>
          </div>

          <button type="button" onClick={fillDemo} className="button button-alt button-block">
            <span>🧪</span>
            Use demo credentials
          </button>

          <div className="auth-divider">or sign in with email</div>

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setErrors((er) => ({ ...er, email: '' })); }}
                placeholder="you@example.com"
                className={`input-field ${errors.email ? 'input-error' : ''}`}
              />
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-group">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => { setForm((f) => ({ ...f, password: e.target.value })); setErrors((er) => ({ ...er, password: '' })); }}
                  placeholder="Enter your password"
                  className={`input-field ${errors.password ? 'input-error' : ''} input-with-icon`}
                />
                <button type="button" className="input-icon" onClick={() => setShowPass(!showPass)}>
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <button type="submit" disabled={loading} className="button button-primary button-block button-loading">
              {loading ? 'Signing in...' : 'Sign in to FoodRush'}
            </button>
          </form>

          <p className="auth-footnote">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="auth-link">Create one free</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
