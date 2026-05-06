import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import AdminLayout from './components/admin/AdminLayout';
import UserLayout from './components/UserLayout';
import AdminOrderPage from './pages/admin/AdminOrderPage';
import AdminServicePage from './pages/admin/AdminServicePage';
import AdminUserPage from './pages/admin/AdminUserPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminCategoryPage from './pages/admin/AdminCategoryPage';
import AdminCategoryFormPage from './pages/admin/AdminCategoryFormPage';
import AdminReviewsPage from './pages/admin/AdminReviewsPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminCouponPage from './pages/admin/AdminCouponPage';
import AdminRefundPage from './pages/admin/AdminRefundPage';
import AdminFeedbackPage from './pages/admin/AdminFeedbackPage';
import AdminNotificationPage from './pages/admin/AdminNotificationPage';

import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CategoriesPage from './pages/CategoriesPage';
import PublicServicesPage from './pages/PublicServicesPage';
import ServicePage from './pages/ServicePage';
import RequestServicePage from './pages/RequestServicePage';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import RegisterPage from './pages/RegisterPage';
import VerifyOTPPage from './pages/VerifyOTPPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import AdminProductListPage from './pages/AdminProductListPage';
import AdminProductFormPage from './pages/admin/AdminProductFormPage';
import AdminPaymentPage from './pages/admin/AdminPaymentPage';
import { CartProvider } from './context/CartContext';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage from './pages/CartPage';
import { NotificationProvider } from './context/NotificationContext';
import CheckoutPage from './pages/CheckoutPage';
import MyOrdersPage from './pages/MyOrdersPage';
import OrderDetailsPage from './pages/OrderDetailsPage';
import MyRefundsPage from './pages/MyRefundsPage';
import MyServicesPage from './pages/MyServicesPage';
import MyWishlistPage from './pages/MyWishlistPage';
import MyFeedbackPage from './pages/MyFeedbackPage';
import ContactPage from './pages/ContactPage';
import UserProfilePage from './pages/UserProfilePage';
import SettingsPage from './pages/SettingsPage';
import { useNotifications } from './context/NotificationContext';
import { Bell } from 'lucide-react';
import useScrollReveal from './hooks/useScrollReveal';

const Toast = () => {
  const { toast, setToast } = useNotifications();
  if (!toast) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      zIndex: 9999,
      background: 'rgba(15, 15, 20, 0.95)',
      backdropFilter: 'blur(10px)',
      border: '1px solid var(--primary)',
      borderRadius: '12px',
      padding: '1.2rem',
      width: '320px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.4), 0 0 20px rgba(0, 225, 255, 0.2)',
      display: 'flex',
      gap: '12px',
      animation: 'slideInUp 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    }}>
      <div style={{
        width: '40px',
        height: '40px',
        borderRadius: '8px',
        background: 'rgba(0, 225, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--primary)',
        flexShrink: 0
      }}>
        <Bell size={20} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 'bold', fontSize: '0.95rem', marginBottom: '4px', color: '#fff' }}>{toast.title}</div>
        <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', lineHeight: '1.4' }}>{toast.message}</div>
      </div>
      <button 
        onClick={() => setToast(null)}
        style={{ background: 'transparent', border: 'none', color: '#666', cursor: 'pointer', fontSize: '1.2rem', alignSelf: 'flex-start' }}
      >
        ×
      </button>
      <style>{`
        @keyframes slideInUp {
          from { transform: translateY(100%) scale(0.9); opacity: 0; }
          to { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

const ScrollRevealHandler = () => {
  useScrollReveal();
  return null;
};

function App() {
  const [serverMessage, setServerMessage] = useState('');

  useEffect(() => {
    console.log('App loaded');
  }, []);

  return (
    <CartProvider>
      <NotificationProvider>
        <Router>
          <ScrollRevealHandler />
          <Toast />
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/verify-email" element={<VerifyOTPPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/services" element={<ServicePage />} />
              <Route path="/request-service" element={<RequestServicePage />} />
              <Route path="/services-info" element={<PublicServicesPage />} />
            </Route>

            {/* External Admin Login */}
            <Route path="/admin-login" element={<AdminLoginPage />} />

            {/* User Dashboard Routes */}
            <Route element={<UserLayout />}>
              <Route path="/profile" element={<UserProfilePage />} />
              <Route path="/my-orders" element={<MyOrdersPage />} />
              <Route path="/my-refunds" element={<MyRefundsPage />} />
              <Route path="/my-services" element={<MyServicesPage />} />
              <Route path="/my-wishlist" element={<MyWishlistPage />} />
              <Route path="/my-feedback" element={<MyFeedbackPage />} />
              <Route path="/order/:id" element={<OrderDetailsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductListPage />} />
              <Route path="inventory" element={<AdminInventoryPage />} />
              <Route path="products/new" element={<AdminProductFormPage />} />
              <Route path="products/:id/edit" element={<AdminProductFormPage />} />
              <Route path="orders" element={<AdminOrderPage />} />
              <Route path="payments" element={<AdminPaymentPage />} />
              <Route path="services" element={<AdminServicePage />} />
              <Route path="users" element={<AdminUserPage />} />
              <Route path="notifications" element={<AdminNotificationPage />} />
              <Route path="categories" element={<AdminCategoryPage />} />
              <Route path="categories/new" element={<AdminCategoryFormPage />} />
              <Route path="categories/:id/edit" element={<AdminCategoryFormPage />} />
              <Route path="reviews" element={<AdminReviewsPage />} />
              <Route path="feedback" element={<AdminFeedbackPage />} />
              <Route path="coupons" element={<AdminCouponPage />} />
              <Route path="refunds" element={<AdminRefundPage />} />
              <Route path="reports" element={<AdminReportsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>
          </Routes>
        </Router>
      </NotificationProvider>
    </CartProvider>
  );
}

export default App;
