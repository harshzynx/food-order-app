# 🧪 Payment Integration Testing Guide

## Prerequisites
- Backend running on `http://localhost:5000`
- Frontend running on `http://localhost:5173`
- Admin account created with `role: 'admin'`
- MongoDB connected (PaymentSettings collection will auto-create)

---

## Step 1️⃣: Verify Backend is Running

Open terminal and run:
```bash
cd backend
npm start
```

Check that server starts and shows:
```
🚀 Server running on http://localhost:5000
```

---

## Step 2️⃣: Test Payment API Endpoints

### Test 1: Get Enabled Payment Methods (Public)
```bash
curl http://localhost:5000/api/admin/payment-methods
```

Expected response:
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
    }
  }
}
```

### Test 2: Validate Payment Method (Public)
```bash
curl -X POST http://localhost:5000/api/admin/validate-payment \
  -H "Content-Type: application/json" \
  -d '{
    "method": "cod",
    "amount": 500
  }'
```

Expected response:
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

### Test 3: Get Razorpay Config (Public)
```bash
curl http://localhost:5000/api/admin/gateway/razorpay
```

Expected response:
```json
{
  "success": true,
  "data": {
    "id": "rzp_live_XXXXXX",
    "enabled": true
  }
}
```

### Test 4: Get Payment Settings (Admin Only)
```bash
# First login to get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password"
  }'

# Then use token to get payment settings
curl http://localhost:5000/api/admin/payment-settings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Expected response:
```json
{
  "success": true,
  "data": {
    "razorpayId": "rzp_live_XXXXXX",
    "razorpaySecret": "****",
    "enableRazorpay": true,
    "upiId": "foodorder@upi",
    "enableUPI": true,
    ...
  }
}
```

---

## Step 3️⃣: Test Frontend Integration

### Test in Browser

1. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Login as Admin**
   - Navigate to `http://localhost:5173/login`
   - Use admin account credentials
   - You should have `role: 'admin'` in user object

3. **Navigate to Payment Settings**
   - Go to Admin Dashboard: `/admin`
   - Click "⚙️ Payment Settings" card
   - Should see "📋 Overview" tab with stats

4. **Test Tabs**
   - Click each tab to verify content loads
   - Check that enabled methods are displayed
   - Verify COD limits show correctly

5. **Test Edit Mode**
   - Click "✏️ Edit Settings" button
   - Update a payment setting (e.g., change UPI ID)
   - Click "💾 Save All Changes"
   - Check for success toast notification
   - Refresh page - settings should persist from database

---

## Step 4️⃣: Expected Behaviors

### ✅ Success Cases
- [x] Admin can view all payment methods
- [x] Settings auto-load on component mount
- [x] Edit mode displays forms
- [x] Toggling methods adds/removes from list
- [x] Save updates database
- [x] Page refresh shows updated settings
- [x] Toast notifications appear

### ❌ Error Cases
- User without admin role gets 403 error
- Failed API call shows error toast
- Settings revert if save fails
- Validation errors shown in form

---

## Step 5️⃣: Test Different Scenarios

### Scenario A: COD Validation
1. Go to Admin → Payment Settings
2. Edit: Set COD max amount to ₹500
3. Test validation:
   ```bash
   curl -X POST http://localhost:5000/api/admin/validate-payment \
     -H "Content-Type: application/json" \
     -d '{"method": "cod", "amount": 600}'
   ```
   - Should return `isValid: false` (exceeds limit)

### Scenario B: UPI Payment
1. Admin updates UPI ID: `merchant@okaxis`
2. Customer checks payment methods:
   ```bash
   curl http://localhost:5000/api/admin/payment-methods
   ```
   - Should include `upi` in methods list

### Scenario C: Card Types
1. Admin disables American Express
2. Admin sets Razorpay as processor
3. Verify in settings display

---

## 🐛 Troubleshooting

### Issue: API returns 500 error
- [ ] Check MongoDB is connected
- [ ] Verify network tab in browser shows correct URL
- [ ] Check backend console for error message
- [ ] Ensure PaymentSettings collection exists

### Issue: Settings not saving
- [ ] Check admin token is valid (not expired)
- [ ] Verify user has `role: 'admin'`
- [ ] Check browser console for axios errors
- [ ] Verify Content-Type header is application/json

### Issue: Settings not loading
- [ ] Verify backend is running on port 5000
- [ ] Check CORS is configured
- [ ] Check token is in localStorage
- [ ] Verify user is authenticated

### Issue: "Admin access required" error
- [ ] Login with correct admin account
- [ ] Check that user.role === 'admin' in backend
- [ ] Verify adminAuth middleware is loaded

---

## 📝 Test Checklist

| Test | Status | Notes |
|------|--------|-------|
| Backend server starts | [ ] | Port 5000 |
| GET /api/admin/payment-methods works | [ ] | Public endpoint |
| POST /api/admin/validate-payment works | [ ] | Method validation |
| GET /api/admin/gateway/razorpay works | [ ] | Safe config |
| GET /api/admin/payment-settings (admin only) | [ ] | Requires auth |
| Frontend page loads | [ ] | Tab UI visible |
| Settings auto-fetch on mount | [ ] | useEffect works |
| Edit form displays | [ ] | All fields visible |
| Toggle payment method | [ ] | Checkbox works |
| Change COD limits | [ ] | Input validation |
| Save settings | [ ] | API call works |
| Success notification appears | [ ] | Toast displays |
| Settings persist after refresh | [ ] | Database saves |
| Unauthorized access blocked | [ ] | 403 error |

---

## ✨ Sample Test Data

Use these credentials for testing:

**Admin User:**
```json
{
  "email": "admin@foodrush.com",
  "password": "admin123",
  "role": "admin"
}
```

**Test COD Order:**
- Amount: ₹300 (within default 50-5000 range)
- Method: Cash on Delivery
- Should be valid

**Test Razorpay:**
- Use test keys from Razorpay Dashboard
- Never use test keys in production

---

## 🚀 Go Live Checklist

Before deploying to production:
- [ ] Replace test API keys with live keys
- [ ] Set COD limits appropriately for your region
- [ ] Enable only verified payment gateways
- [ ] Test payment flow end-to-end
- [ ] Monitor failed payments
- [ ] Set up payment webhooks
- [ ] Enable customer verification for COD
- [ ] Test with real small transaction amount

---

*Last Updated: April 5, 2026*
*Ready for Testing*
