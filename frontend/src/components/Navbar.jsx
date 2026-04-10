import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
    setProfileOpen(false);
    setMenuOpen(false);
  };

  const handleSupportClick = () => {
    window.location.href = 'tel:+919122670674';
    toast.success('Calling customer support...');
  };

  const handleEmailSupport = () => {
    window.location.href = 'mailto:harshsharma18089@gmail.com?subject=FoodRush%20Support';
    toast.success('Opening email client...');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          <div className="nav-brand-icon">🍽️</div>
          <span>Food<span className="logo-highlight">Rush</span></span>
        </Link>

        <div className="nav-links desktop-only">
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
          {isAuthenticated && <Link to="/orders" className={`nav-link ${isActive('/orders') ? 'active' : ''}`}>My Orders</Link>}
        </div>

        <div className="nav-actions">
          <button className="support-button" onClick={handleSupportClick} title="Call Customer Support">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
          </button>

          <button className="support-button" onClick={handleEmailSupport} title="Email Customer Support">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="4" width="20" height="16" rx="2"></rect>
              <path d="m7 9 5 4 5-4"></path>
            </svg>
          </button>

          <button className="theme-toggle-button" onClick={toggleTheme} title={isDarkMode ? 'Light Mode' : 'Dark Mode'}>
            {isDarkMode ? '☀️' : '🌙'}
          </button>

          <Link to="/cart" className="cart-button">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="profile-menu">
              <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
                <div className="profile-circle">{user?.name?.charAt(0).toUpperCase()}</div>
                <span className="profile-name">{user?.name}</span>
                <span className={`profile-chevron ${profileOpen ? 'open' : ''}`}>▾</span>
              </button>
              {profileOpen && (
                <div className="profile-dropdown">
                  <Link to="/orders" onClick={() => setProfileOpen(false)} className="dropdown-item">My Orders</Link>
                  <Link to="/profile" onClick={() => setProfileOpen(false)} className="dropdown-item">My Profile</Link>
                  <button onClick={handleLogout} className="dropdown-item logout">Logout</button>
                </div>
              )}
            </div>
          ) : (
            <div className="nav-links desktop-only">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn-primary nav-signup">Sign Up</Link>
            </div>
          )}

          <button className="mobile-menu-button" onClick={() => setMenuOpen(!menuOpen)}>
            <span>{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <button onClick={handleSupportClick} className="mobile-menu-item">📞 Call: 9122670674</button>
          <button onClick={handleEmailSupport} className="mobile-menu-item">📧 Email: harshsharma18089@gmail.com</button>
          <Link to="/" onClick={() => setMenuOpen(false)} className="mobile-menu-item">Home</Link>
          {isAuthenticated ? (
            <>
              <Link to="/orders" onClick={() => setMenuOpen(false)} className="mobile-menu-item">My Orders</Link>
              <button onClick={handleLogout} className="mobile-menu-item mobile-menu-logout">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="mobile-menu-item">Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="mobile-menu-item">Sign Up</Link>
            </>
          )}
        </div>
      )}

      {profileOpen && <div className="overlay" onClick={() => setProfileOpen(false)} />}
    </nav>
  );
}
