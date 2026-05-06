import axios from 'axios';

export const API = axios.create({
    baseURL: '/api',
});

// Add a request interceptor to include the auth token
API.interceptors.request.use((config) => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (userInfo && userInfo.token) {
        config.headers.Authorization = `Bearer ${userInfo.token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Admin API calls
export const fetchCategories = () => API.get('/admin/categories');
export const deleteCategory = (id) => API.delete(`/admin/categories/${id}`);
export const createCategory = (data) => API.post('/admin/categories', data);
export const updateCategory = (id, data) => API.put(`/admin/categories/${id}`, data);

export const fetchUsers = () => API.get('/admin/users');
export const deleteUser = (id) => API.delete(`/admin/users/${id}`);
export const createUser = (data) => API.post('/admin/users', data);
export const updateUser = (id, data) => API.put(`/admin/users/${id}`, data);
export const toggleUserStatus = (id, status) => API.put(`/admin/users/${id}`, { status });
export const toggleUserRefundRestriction = (id, restriction) => API.put(`/admin/users/${id}`, { refundRestrictions: restriction });

export const fetchDashboardStats = () => API.get('/admin/dashboard');
export const fetchReports = (range) => API.get('/admin/reports', { params: { range } });
export const fetchAdminPayments = () => API.get('/admin/payments');
export const fetchAdminNotifications = (params) => API.get('/admin/notifications', { params });
export const resendAdminNotification = (id) => API.post(`/admin/notifications/${id}/resend`);
export const fetchAdminReviews = () => API.get('/admin/reviews');
export const updateAdminReviewStatus = (productId, reviewId, data) =>
    API.put(`/admin/reviews/${productId}/${reviewId}/status`, data);
export const deleteAdminReview = (productId, reviewId) =>
    API.delete(`/admin/reviews/${productId}/${reviewId}`);

export const deleteAdminProduct = (id) => API.delete(`/products/${id}`);
export const createAdminProduct = (data) => API.post('/products', data);
export const updateAdminProduct = (id, data) => API.put(`/products/${id}`, data);

export const fetchOrders = () => API.get('/orders');
export const updateOrderStatus = (id, status) => API.put(`/orders/${id}/status`, { status });
export const deleteAdminOrder = (id) => API.delete(`/orders/${id}`);
export const deleteAdminService = (id) => API.delete(`/services/${id}`);

export const fetchCoupons = () => API.get('/admin/coupons');
export const deleteCoupon = (id) => API.delete(`/admin/coupons/${id}`);
export const createCoupon = (data) => API.post('/admin/coupons', data);
export const updateCoupon = (id, data) => API.put(`/admin/coupons/${id}`, data);

// Coupon Validation
export const validateCoupon = (data) => API.post('/coupons/validate', data);
export const fetchPublicCoupons = () => API.get('/coupons');

// Product API calls
export const fetchProducts = (params) => API.get('/products', { params });
export const fetchProductById = (id) => API.get(`/products/${id}`);
export const fetchRelatedProducts = (id) => API.get(`/products/${id}/related`);
export const createReview = (id, data) => API.post(`/products/${id}/reviews`, data);
export const upvoteReview = (productId, reviewId) => API.put(`/products/${productId}/reviews/${reviewId}/helpful`);
export const deleteReview = (productId, reviewId) => API.delete(`/products/${productId}/reviews/${reviewId}`);
export const fetchMyReviewForProduct = (id) => API.get(`/products/${id}/my-review`);

// Order API calls (User)
export const createOrder = (data) => API.post('/orders', data);
export const fetchMyOrders = () => API.get('/orders/myorders');
export const fetchOrderById = (id) => API.get(`/orders/${id}`);
export const updateOrderToPaid = (id, data) => API.put(`/orders/${id}/pay`, data);
export const updateOrderToDelivered = (id) => API.put(`/orders/${id}/deliver`);
export const cancelOrder = (id) => API.put(`/orders/${id}/cancel`);
export const requestOrderCancellation = (id, data) => API.put(`/orders/${id}/request-cancel`, data);
export const requestOrderReturn = (id, data) => API.put(`/orders/${id}/request-return`, data);

// Refund API calls
export const fetchRefunds = () => API.get('/refunds');
export const fetchMyRefunds = () => API.get('/refunds/my-refunds');
export const updateRefund = (id, data) => API.put(`/refunds/${id}`, data);
export const fetchRefundConfig = () => API.get('/refunds/config');
export const updateRefundConfig = (data) => API.put('/refunds/config', data);
export const requestRefund = (data) => API.post('/refunds', data);

// Service API calls (Admin & User)
export const fetchAdminServices = () => API.get('/services');
export const updateServiceStatus = (id, data) => API.put(`/services/${id}`, data);
export const createServiceRequest = (data) => API.post('/services', data);
export const fetchMyServices = () => API.get('/services/myrequests');
export const fetchServiceDetails = (id) => API.get(`/services/${id}`);

// Feedback API calls
export const submitFeedback = (data) => API.post('/feedback', data);
export const fetchMyFeedback = () => API.get('/feedback/my-feedback');
export const fetchAdminFeedback = () => API.get('/feedback');
export const updateAdminFeedback = (id, data) => API.put(`/feedback/${id}`, data);
export const deleteAdminFeedback = (id) => API.delete(`/feedback/${id}`);

// User & Auth API calls
export const login = (credentials) => API.post('/users/login', credentials);
export const adminLogin = (credentials) => API.post('/users/admin-login', credentials);
export const register = (data) => API.post('/users', data);
export const getProfile = () => API.get('/users/profile');
export const updateProfile = (data) => API.put('/users/profile', data);
export const uploadProfilePicture = (formData) => API.post('/users/profile-picture', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
});
export const forgotPassword = (email) => API.post('/users/forgot-password', { email });
export const resetPassword = (data) => API.post(`/users/reset-password`, data);
export const verifyEmailOTP = (data) => API.post('/users/verify-otp', data);
export const resendOTP = (email) => API.post('/users/resend-otp', { email });
export const verifyEmailToken = (token) => API.get(`/users/verify-email/${token}`);
export const resendVerification = (email) => API.post('/users/resend-verification', { email });
export const googleLogin = (token) => API.post('/users/google-login', { token });

export const getAddresses = () => API.get('/users/addresses');
export const addAddress = (data) => API.post('/users/addresses', data);
export const updateAddress = (id, data) => API.put(`/users/addresses/${id}`, data);
export const deleteAddress = (id) => API.delete(`/users/addresses/${id}`);

// Wishlist API calls
export const toggleWishlist = (productId) => API.post('/users/wishlist/toggle', { productId });
export const fetchWishlist = () => API.get('/users/wishlist');

export default API;
