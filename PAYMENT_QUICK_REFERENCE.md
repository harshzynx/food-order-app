# 💰 Payment Settings - Quick Reference

## Database Schema (PaymentSettings Model)

```javascript
{
  // RAZORPAY
  razorpayId: String,         // e.g., "rzp_live_XXXXX"
  razorpaySecret: String,     // Keep secret, never expose to frontend
  enableRazorpay: Boolean,    // Default: true
  
  // STRIPE
  stripePublishable: String,  // e.g., "pk_live_XXXXX" (safe for frontend)
  stripeSecret: String,       // Keep secret, never expose to frontend
  enableStripe: Boolean,      // Default: false
  
  // UPI
  enableUPI: Boolean,         // Default: true
  upiId: String,              // e.g., "merchant@okaxis" or "merchant@upi"
  upiMerchantName: String,    // e.g., "FoodRush India Pvt Ltd"
  
  // CARDS
  enableCards: Boolean,       // Default: true
  cardProcessor: String,      // "razorpay" or "stripe"
  acceptedCards: {
    visa: Boolean,            // Default: true
    mastercard: Boolean,      // Default: true
    amex: Boolean,            // Default: false
  },
  
  // CASH ON DELIVERY
  enableCOD: Boolean,         // Default: true
  codMinAmount: Number,       // Minimum order in rupees (Default: 50)
  codMaxAmount: Number,       // Maximum order in rupees (Default: 5000)
  codRequireVerification: Boolean, // Default: true
  
  // ADVANCED
  paymentTimeout: Number,     // In minutes (Default: 10)
  recurringPayment: Boolean,  // Default: false
  saveCardOption: Boolean,    // Allow save cards for future (Default: true)
  
  // METADATA
  updatedBy: ObjectId,        // Reference to admin user
  createdAt: Date,
  updatedAt: Date,
}
```

---

## API Endpoints

### Admin Only (Requires Authentication + Admin Role)

#### GET /api/admin/payment-settings
Retrieve current payment configuration

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "razorpayId": "rzp_live_...",
    "enableRazorpay": true,
    "enableRazorpay": true,
    "upiId": "merchant@okaxis",
    "enableCards": true,
    "acceptedCards": { "visa": true, "mastercard": true, "amex": false },
    "enableCOD": true,
    "codMaxAmount": 5000,
    ...
  }
}
```

#### POST /api/admin/payment-settings
Update payment configuration

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "razorpayId": "rzp_live_new_key",
  "razorpaySecret": "secret_key",
  "enableRazorpay": true,
  "codMaxAmount": 10000,
  "acceptedCards": {
    "visa": true,
    "mastercard": true,
    "amex": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment settings updated successfully",
  "data": { ... }
}
```

---

### Public Endpoints (No Authentication)

#### GET /api/admin/payment-methods
Get list of enabled payment methods for checkout

**Response Example:**
```json
{
  "success": true,
  "data": {
    "methods": ["razorpay", "upi", "cards", "cod"],
    "cod": {
      "enabled": true,
      "minAmount": 50,
      "maxAmount": 5000,
      "requireVerification": true
    },
    "cardProcessor": "razorpay",
    "acceptedCards": {
      "visa": true,
      "mastercard": true,
      "amex": false
    }
  }
}
```

#### GET /api/admin/payment-timeout
Get payment completion timeout

**Response:**
```json
{
  "success": true,
  "data": {
    "timeout": 600000  // 10 minutes in milliseconds
  }
}
```

#### GET /api/admin/gateway/:gateway
Get safe configuration for specific gateway
- `:gateway` = razorpay | stripe | upi | cards

**Example:** `GET /api/admin/gateway/razorpay`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "rzp_live_...",
    "enabled": true
  }
}
```

#### POST /api/admin/validate-payment
Validate if payment method is available for order

**Request:**
```json
{
  "method": "cod",      // razorpay, stripe, upi, cards, cod
  "amount": 500         // Order amount in rupees
}
```

**Response (Valid):**
```json
{
  "success": true,
  "data": {
    "isValid": true,
    "method": "cod",
    "reason": ""
  }
}
```

**Response (Invalid):**
```json
{
  "success": true,
  "data": {
    "isValid": false,
    "method": "cod",
    "reason": "Order amount cannot exceed ₹5000"
  }
}
```

---

## Frontend Usage Examples

### 1. Get Enabled Methods
```javascript
import axios from 'axios';

async function getPaymentMethods() {
  try {
    const res = await axios.get('/api/admin/payment-methods');
    console.log('Available methods:', res.data.data.methods);
    // Returns: ['razorpay', 'upi', 'cards', 'cod']
  } catch (err) {
    console.error('Failed to load methods');
  }
}
```

### 2. Validate Payment Before Checkout
```javascript
async function validatePayment(method, amount) {
  try {
    const res = await axios.post('/api/admin/validate-payment', {
      method,
      amount
    });
    
    if (res.data.data.isValid) {
      // Show this payment method as available
      return true;
    } else {
      // Show error reason
      showError(res.data.data.reason);
      return false;
    }
  } catch (err) {
    console.error('Validation error');
    return false;
  }
}

// Usage
const canUseCOD = await validatePayment('cod', 500);
if (canUseCOD) {
  // Show COD option
}
```

### 3. Get Razorpay Key for Payment
```javascript
async function initializeRazorpay() {
  try {
    const res = await axios.get('/api/admin/gateway/razorpay');
    const razorpayKey = res.data.data.id;
    
    // Initialize Razorpay with key
    const rzp = new Razorpay({
      key: razorpayKey
    });
  } catch (err) {
    console.error('Failed to load Razorpay');
  }
}
```

### 4. Admin: Update Payment Settings
```javascript
async function updatePaymentSettings(settings) {
  try {
    const token = localStorage.getItem('token');
    const res = await axios.post(
      '/api/admin/payment-settings',
      settings,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    
    if (res.data.success) {
      toast.success('Settings updated!');
    }
  } catch (err) {
    if (err.response?.status === 403) {
      toast.error('Admin access required');
    } else {
      toast.error('Failed to update');
    }
  }
}

// Usage
updatePaymentSettings({
  enableRazorpay: true,
  razorpayId: 'rzp_live_new_key',
  codMaxAmount: 10000
});
```

---

## Default Settings

New PaymentSettings auto-created with defaults:
```javascript
{
  enableRazorpay: true,
  enableStripe: false,
  enableUPI: true,
  enableCards: true,
  cardProcessor: 'razorpay',
  acceptedCards: { visa: true, mastercard: true, amex: false },
  enableCOD: true,
  codMinAmount: 50,
  codMaxAmount: 5000,
  codRequireVerification: true,
  paymentTimeout: 10, // minutes
  recurringPayment: false,
  saveCardOption: true,
}
```

---

## Key Security Points

✅ **Never expose to frontend:**
- razorpaySecret
- stripeSecret

✅ **Safe to expose to frontend:**
- razorpayId (public key)
- stripePublishable (public key)
- upiId
- enableRazorpay, enableUPI, etc.

✅ **Validation happens on:**
- Backend (API endpoints validate all requests)
- Frontend (UX feedback for customers)

---

## State Management (React)

```javascript
const [settings, setSettings] = useState({
  razorpayId: '',
  razorpaySecret: '',
  enableRazorpay: true,
  // ... all other fields
});

const [tempSettings, setTempSettings] = useState(settings);
const [editing, setEditing] = useState(false);

// When editing form: modify tempSettings
// On save: POST tempSettings to API, then setSettings(tempSettings)
// On cancel: setTempSettings(settings) to revert changes
```

---

## Testing Example

```bash
# Create initial settings
curl -X POST http://localhost:5000/api/admin/payment-settings \
  -H "Authorization: Bearer token123" \
  -H "Content-Type: application/json" \
  -d '{
    "razorpayId": "rzp_live_test123",
    "enableRazorpay": true,
    "enableCOD": true,
    "codMaxAmount": 2000
  }'

# Validate COD for order of ₹1500
curl -X POST http://localhost:5000/api/admin/validate-payment \
  -H "Content-Type: application/json" \
  -d '{"method": "cod", "amount": 1500}'
# Returns: { isValid: true }

# Validate COD for order of ₹3000 (exceeds limit)
curl -X POST http://localhost:5000/api/admin/validate-payment \
  -H "Content-Type: application/json" \
  -d '{"method": "cod", "amount": 3000}'
# Returns: { isValid: false, reason: "Order amount cannot exceed ₹2000" }
```

---

*Quick Reference | Last Updated: April 5, 2026*
