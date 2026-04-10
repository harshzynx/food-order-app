# 💳 Payment Gateway Integration - Complete Implementation

## Overview
Comprehensive payment integration supporting multiple payment methods:
- **💰 Razorpay** - Indian payment gateway with cards, UPI, and more
- **🔐 Stripe** - International payment processor (cards)
- **📱 UPI** - Unified Payments Interface (popular in India)
- **💳 Cards** - Visa, MasterCard, American Express
- **🛵 COD** - Cash on Delivery with verification

---

## 📁 Backend Structure

### Models
**File:** `backend/models/PaymentSettings.js`
- Stores all payment configuration
- Supports multiple payment gateways
- Contains COD limits and card type preferences
- Tracks who updated the settings

### Controllers
**File:** `backend/controllers/paymentController.js`
- `getPaymentSettings()` - Retrieve current payment config
- `updatePaymentSettings()` - Update payment methods (admin only)
- `getGatewayConfig()` - Get specific gateway credentials (safe for frontend)
- `getEnabledMethods()` - List available payment methods for customers
- `validatePaymentMethod()` - Validate payment method for order
- `verifyPaymentTimeout()` - Get payment timeout duration

### Routes
**File:** `backend/routes/admin.js`
```
POST   /api/admin/payment-settings      → Update payment settings (admin only)
GET    /api/admin/payment-settings      → Get payment settings (admin only)
GET    /api/admin/payment-methods       → Get enabled methods (public)
POST   /api/admin/validate-payment      → Validate payment method (public)
GET    /api/admin/gateway/:gateway      → Get gateway config (public)
GET    /api/admin/payment-timeout       → Get payment timeout (public)
```

### Middleware
**File:** `backend/middleware/adminAuth.js`
- Checks user role is 'admin'
- Required for admin payment settings endpoints

---

## 🎨 Frontend Structure

### Payment Settings Component
**File:** `frontend/src/pages/admin/PaymentSettings.jsx`

#### Features:
✅ Tab-based navigation (Overview, Gateways, Payment Methods, Advanced)
✅ Overview tab shows active methods count and stats
✅ Live API integration with error handling
✅ Settings persistence to MongoDB

#### Payment Methods:

**1. 💰 Razorpay**
```javascript
razorpayId: "rzp_live_XXXXXX"
razorpaySecret: "secret_key"
enableRazorpay: true
```

**2. 🔐 Stripe**
```javascript
stripePublishable: "pk_live_XXXXXX"
stripeSecret: "sk_live_XXXXXX"
enableStripe: true
```

**3. 📱 UPI**
```javascript
upiId: "merchant@bankname"
upiMerchantName: "Your Company"
enableUPI: true
```

**4. 💳 Cards (Visa/MasterCard/Amex)**
```javascript
enableCards: true
cardProcessor: "razorpay" // or "stripe"
acceptedCards: {
  visa: true,
  mastercard: true,
  amex: false
}
```

**5. 🛵 COD (Cash on Delivery)**
```javascript
enableCOD: true
codMinAmount: 50          // Minimum order for COD
codMaxAmount: 5000        // Maximum order for COD
codRequireVerification: true
```

**6. ⚙️ Advanced Settings**
```javascript
paymentTimeout: 10        // Minutes
recurringPayment: false   // Alternative payment option
saveCardOption: true      // Allow saving cards for future use
```

---

## 🔄 API Integration Examples

### Frontend: Get Payment Methods
```javascript
// Get enabled payment methods for checkout
const response = await axios.get('/api/admin/payment-methods');
// Returns: { methods: ['razorpay', 'upi', 'cod'], cod: {...} }
```

### Frontend: Validate Payment Method
```javascript
// Check if a payment method is valid for order amount
const response = await axios.post('/api/admin/validate-payment', {
  method: 'cod',
  amount: 500
});
// Returns: { isValid: true, method: 'cod' }
```

### Frontend: Get Gateway Config
```javascript
// Get Razorpay config for payment processing
const response = await axios.get('/api/admin/gateway/razorpay');
// Returns: { data: { id: 'rzp_live_...', enabled: true } }
```

### Admin: Save Payment Settings
```javascript
const response = await axios.post('/api/admin/payment-settings', settings, {
  headers: { Authorization: `Bearer ${token}` }
});
// Requires admin role
```

---

## 🔐 Security Considerations

### Secret Key Management
✅ Secret keys stored in database (not in frontend)
✅ "Show Secrets" toggle only for admin review
✅ API never returns secrets to frontend (only public keys)
✅ Always use Bearer tokens for authentication

### API Endpoints
✅ Admin endpoints require auth + admin role
✅ Public endpoints (for customers) only return safe config
✅ Payment validation uses backend logic (not manipulable)

### Best Practices
✅ Never commit API keys to version control
✅ Use environment variables for keys in production
✅ Rotate keys periodically
✅ Enable 2FA on payment dashboard accounts

---

## 📊 Data Flow

```
Customer Checkout
    ↓
Frontend: Get enabled methods → /api/admin/payment-methods
    ↓
Frontend: Validate payment → /api/admin/validate-payment
    ↓
Frontend: Get gateway config → /api/admin/gateway/:gateway
    ↓
Frontend: Process payment with selected method
    ↓
Backend: Verify payment and update order status
```

---

## 🚀 Setup Instructions

### Backend Setup
1. Create payment settings in MongoDB:
   ```javascript
   await PaymentSettings.create({
     enableRazorpay: true,
     razorpayId: "YOUR_RAZORPAY_KEY",
     razorpaySecret: "YOUR_RAZORPAY_SECRET",
     enableUPI: true,
     upiId: "merchant@upi",
     enableCOD: true,
     codMaxAmount: 5000
   });
   ```

2. Verify admin middleware is loaded in routes

### Frontend Setup
1. Component automatically fetches settings on mount
2. Uses localStorage for auth token
3. Displays tabs for easy configuration
4. Real-time validation and toast notifications

---

## 🧪 Testing Checklist

- [ ] Admin can view payment settings
- [ ] Admin can update Razorpay credentials
- [ ] Admin can toggle each payment method
- [ ] COD min/max amounts are validated
- [ ] UPI ID format is validated
- [ ] Card types can be selected
- [ ] Settings persist after page reload
- [ ] Toast notifications show on save
- [ ] Unauthorized users cannot access admin endpoints
- [ ] Payment methods display correctly in checkout

---

## 💡 Tips

**For Development:**
- Use Razorpay test keys: `rzp_test_XXXXXX`
- Use Stripe test keys: `pk_test_XXXXXX`
- Set COD minimum to 0 for testing
- Enable all payment methods for testing

**For Production:**
- Use live keys from payment dashboards
- Set realistic COD limits
- Monitor payment success rates
- Enable customer verification for COD

---

## 🔗 Configuration Links

- **Razorpay:** https://dashboard.razorpay.com/app/settings/api-keys
- **Stripe:** https://dashboard.stripe.com/apikeys
- **UPI:** Configure through your payment gateway

---

## 📞 Support

For payment integration issues:
1. Check browser console for API errors
2. Verify admin role in user object
3. Check MongoDB connection
4. Confirm Bearer token is valid
5. Review API response structure

---

*Last Updated: April 5, 2026*
*Status: ✅ Feature Complete with API Integration*
