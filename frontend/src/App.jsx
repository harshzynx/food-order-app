import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RestaurantDetail from './pages/RestaurantDetail';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import Profile from './pages/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import WebsiteSettings from './pages/admin/WebsiteSettings';
import DeliverySettings from './pages/admin/DeliverySettings';
import TaxSettings from './pages/admin/TaxSettings';
import PaymentSettings from './pages/admin/PaymentSettings';
import OrderManagement from './pages/admin/OrderManagement';
import UserManagement from './pages/admin/UserManagement';
import Reports from './pages/admin/Reports';
import RestaurantDashboard from './pages/restaurant/RestaurantDashboard';
import RestaurantOrders from './pages/restaurant/OrderManagement';
import MenuManagement from './pages/restaurant/MenuManagement';
import RestaurantSettings from './pages/restaurant/RestaurantSettings';
import Checkout from './pages/Checkout';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="spinner" />
    </div>
  );
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="spinner" />
    </div>
  );
  return !isAuthenticated ? children : <Navigate to="/" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="spinner" />
    </div>
  );
  return user?.role === 'admin' ? children : <Navigate to="/" replace />;
};

const RestaurantRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="spinner" />
    </div>
  );
  return user?.role === 'restaurant' ? children : <Navigate to="/" replace />;
};

function AppRoutes() {
  return (
    <div className="min-h-screen bg-[#fafaf8]">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
          <Route path="/restaurant/:id" element={<RestaurantDetail />} />
          <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute><WebsiteSettings /></AdminRoute>} />
          <Route path="/admin/delivery" element={<AdminRoute><DeliverySettings /></AdminRoute>} />
          <Route path="/admin/tax" element={<AdminRoute><TaxSettings /></AdminRoute>} />
          <Route path="/admin/payment" element={<AdminRoute><PaymentSettings /></AdminRoute>} />
          <Route path="/admin/orders" element={<AdminRoute><OrderManagement /></AdminRoute>} />
          <Route path="/admin/users" element={<AdminRoute><UserManagement /></AdminRoute>} />
          <Route path="/admin/reports" element={<AdminRoute><Reports /></AdminRoute>} />

          {/* Restaurant Routes */}
          <Route path="/restaurant" element={<RestaurantRoute><RestaurantDashboard /></RestaurantRoute>} />
          <Route path="/restaurant/orders" element={<RestaurantRoute><RestaurantOrders /></RestaurantRoute>} />
          <Route path="/restaurant/menu" element={<RestaurantRoute><MenuManagement /></RestaurantRoute>} />
          <Route path="/restaurant/settings" element={<RestaurantRoute><RestaurantSettings /></RestaurantRoute>} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: { fontFamily: 'DM Sans, sans-serif', fontSize: '14px', borderRadius: '12px' },
                success: { iconTheme: { primary: '#f97316', secondary: '#fff' } },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}