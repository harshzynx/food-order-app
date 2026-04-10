# 🍳 Restaurant Panel Setup Guide

## Quick Start

### 1. Backend Setup

The restaurant panel backend is already configured with:
- ✅ Restaurant controller at `backend/controllers/restaurantController.js`
- ✅ Restaurant routes at `backend/routes/restaurant.js`
- ✅ Routes registered in `backend/server.js`
- ✅ Authentication middleware configured
- ✅ Order and User models updated with restaurant fields

**No additional backend setup needed!** The endpoints are ready to use.

### 2. Frontend Components

Restaurant-specific components are at:
- `frontend/src/pages/restaurant/RestaurantDashboard.jsx` - Overview dashboard
- `frontend/src/pages/restaurant/OrderManagement.jsx` - Order operations
- `frontend/src/pages/restaurant/MenuManagement.jsx` - Menu CRUD

Routes are configured in `frontend/src/App.jsx`:
- `/restaurant` - Dashboard
- `/restaurant/orders` - Order management
- `/restaurant/menu` - Menu management

Protected by `RestaurantRoute` component ensuring only users with `role === 'restaurant'` can access.

## Testing the Restaurant Panel

### Setup Test Restaurant User

1. **Create a restaurant in MongoDB:**
```javascript
// In MongoDB shell or Compass
db.restaurants.insertOne({
  name: "Test Restaurant",
  description: "Test restaurant description",
  cuisine: ["Indian", "Chinese"],
  image: "https://via.placeholder.com/300",
  coverImage: "https://via.placeholder.com/600",
  rating: 4.5,
  totalReviews: 150,
  deliveryTime: "30-45 mins",
  deliveryFee: 40,
  minimumOrder: 200,
  address: {
    street: "123 Main St",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001"
  },
  phone: "+919876543210",
  isOpen: true,
  tags: ["Popular", "Veg", "Non-Veg"],
  featured: true,
  menu: [
    {
      name: "Samosa",
      description: "Crispy triangular pastry",
      price: 20,
      category: "Starters",
      isVeg: true,
      calories: 150,
      rating: 4.5,
      image: "https://via.placeholder.com/100"
    },
    {
      name: "Biryani",
      description: "Fragrant rice with meat",
      price: 200,
      category: "Main Course",
      isVeg: false,
      calories: 450,
      rating: 4.7,
      image: "https://via.placeholder.com/100"
    }
  ]
})
```

2. **Get the restaurant ID** from the response (_id field)

3. **Create a restaurant user:**
```javascript
db.users.insertOne({
  name: "Owner Name",
  email: "owner@restaurant.com",
  password: "hashedpassword", // Will be hashed by bcrypt
  phone: "+919876543210",
  role: "restaurant",
  restaurantId: ObjectId("restaurant_id_from_step_2"),
  address: {
    street: "123 Main St",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001"
  },
  avatar: "https://via.placeholder.com/50"
})
```

4. **Login with restaurant user credentials:**
- Email: `owner@restaurant.com`
- Password: (whatever you set, will be hashed on registration)

### Test Order Management

1. **Create test orders** in MongoDB:
```javascript
db.orders.insertOne({
  user: ObjectId("customer_user_id"),
  restaurant: ObjectId("restaurant_id"),
  restaurantName: "Test Restaurant",
  items: [
    { name: "Biryani", price: 200, quantity: 2, isVeg: false },
    { name: "Naan", price: 30, quantity: 3, isVeg: true }
  ],
  subtotal: 490,
  deliveryFee: 40,
  tax: 50,
  total: 580,
  deliveryAddress: {
    street: "456 Customer St",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400002"
  },
  paymentMethod: "upi",
  notes: "No onions, extra spicy",
  status: "pending",
  createdAt: new Date()
})
```

2. **Login as restaurant user** and navigate to `/restaurant/orders`

3. **Test workflow:**
   - Accept pending order → Status changes to "confirmed"
   - Update status to "preparing" → Shows cooking timeline
   - Update status to "ready" → Shows customer can pickup
   - Reject order → Modal shows reason input

### Test Menu Management

1. **Navigate to `/restaurant/menu`**

2. **Test CRUD operations:**
   - **Add Item**: Click "➕ Add New Item" button
   - **Edit Item**: Click edit or item card
   - **Toggle Availability**: Click availability toggle
   - **Delete Item**: Click delete button (requires confirmation)
   - **Filter**: Use filters to show available/unavailable items

3. **Test form validation:**
   - Try saving without name/price → Error message
   - Add item with all fields → Success notification

## API Endpoint Testing

### Using cURL

**1. Authenticate (Get Bearer Token)**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@restaurant.com",
    "password": "password"
  }'

# Response will include: { success, token, user }
# Copy the token for subsequent requests
```

**2. Get Dashboard Data**
```bash
curl -X GET http://localhost:5000/api/restaurant/dashboard \
  -H "Authorization: Bearer <token>"
```

**3. Get Orders**
```bash
curl -X GET http://localhost:5000/api/restaurant/orders \
  -H "Authorization: Bearer <token>"

# Filter by status
curl -X GET "http://localhost:5000/api/restaurant/orders?status=pending" \
  -H "Authorization: Bearer <token>"
```

**4. Accept Order**
```bash
curl -X POST http://localhost:5000/api/restaurant/orders/ORDER_ID/accept \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{}'
```

**5. Reject Order**
```bash
curl -X POST http://localhost:5000/api/restaurant/orders/ORDER_ID/reject \
  -H "Authorization: Bearer <token}" \
  -H "Content-Type: application/json" \
  -d '{ "reason": "Out of ingredients" }'
```

**6. Update Order Status**
```bash
curl -X PUT http://localhost:5000/api/restaurant/orders/ORDER_ID/status \
  -H "Authorization: Bearer <token}" \
  -H "Content-Type: application/json" \
  -d '{ "status": "preparing" }'
```

**7. Get Menu**
```bash
curl -X GET http://localhost:5000/api/restaurant/menu \
  -H "Authorization: Bearer <token}"
```

**8. Add Menu Item**
```bash
curl -X POST http://localhost:5000/api/restaurant/menu \
  -H "Authorization: Bearer <token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Paneer Tikka",
    "description": "Grilled cottage cheese",
    "price": 180,
    "category": "Main Course",
    "spicy": 2,
    "bestseller": true,
    "available": true
  }'
```

## Database Schema

### Order Model Updates
```javascript
// Added fields for restaurant operations:
acceptedAt: Date,        // When restaurant accepted the order
startedAt: Date,         // When kitchen started preparing
readyAt: Date,           // When food is ready
rejectionReason: String, // Reason if order was rejected
status: String,          // Now includes: prepared, ready, rejected
```

### User Model Updates
```javascript
// Added fields:
role: String,         // 'user', 'admin', 'restaurant', 'delivery'
restaurantId: ObjectId, // Reference to restaurant
```

## Workflow Diagrams

### Order Lifecycle
```
pending → confirmed → preparing → ready → out_for_delivery → delivered
  ↓
rejected
```

### Restaurant User Roles
```
Restaurant Owner (role: 'restaurant')
├── Can view dashboard stats
├── Can accept/reject orders
├── Can update order status
├── Can manage menu items
└── Cannot: view other restaurants, access admin panel
```

## Common Issues & Solutions

### Issue: "Not authorized, token missing"
**Solution:**
- Ensure Authorization header is included in request
- Format: `Authorization: Bearer <token>`
- Check token is valid and not expired

### Issue: "Restaurant ID not found"
**Solution:**
- Verify user has role = 'restaurant'
- Verify user.restaurantId is set in MongoDB
- Check User model has restaurantId field

### Issue: "Order not found"
**Solution:**
- Verify orderId matches _id field in MongoDB
- Ensure order.restaurantId matches current restaurant
- Check order status is not already rejected

### Issue: "Menu item not updating"
**Solution:**
- Verify all required fields (name, price) are provided
- Price must be > 0, spicy level must be 1-3
- Check category matches predefined list

### Issue: Frontend showing "Failed to fetch"
**Solution:**
- Check backend server is running on port 5000
- Verify CORS is enabled for localhost:5173
- Check network tab in browser dev tools for error details
- Ensure token is valid in localStorage

## Performance Tips

1. **Caching Orders:** Orders list fetches on component mount - consider adding pagination for large volumes
2. **Menu Optimization:** Menu items loaded once, mutations update local state
3. **Search/Filter:** Implement server-side filtering for production
4. **Real-time Updates:** Currently uses polling, consider WebSocket for live order updates
5. **Image Optimization:** Use CDN for menu item images in production

## Security Considerations

1. ✅ All restaurant routes require Bearer token authentication
2. ✅ System validates restaurantId matches request user
3. ✅ Role-based access control (only 'restaurant' users can access)
4. ✅ Passwords hashed with bcrypt
5. ⚠️ TODO: Add rate limiting for API endpoints
6. ⚠️ TODO: Add request validation (joi/yup)
7. ⚠️ TODO: Add audit logging for order rejections

## Next Steps for Enhancement

### Phase 1: Core Features ✅ COMPLETE
- [x] Dashboard with stats
- [x] Order accept/reject workflow
- [x] Order status tracking
- [x] Menu CRUD operations
- [x] API endpoints

### Phase 2: Real-time Features (TODO)
- [ ] WebSocket for live order notifications
- [ ] Real-time order status updates to customers
- [ ] Kitchen display system (KDS)
- [ ] Order notification sounds

### Phase 3: Advanced Features (TODO)
- [ ] Multi-restaurant support
- [ ] Staff management
- [ ] Shift scheduling
- [ ] Inventory tracking
- [ ] Analytics dashboard
- [ ] Customer feedback/ratings
- [ ] Delivery partner assignment
- [ ] Promotional campaigns

### Phase 4: Optimization (TODO)
- [ ] Add request validation
- [ ] Implement rate limiting
- [ ] Add audit logging
- [ ] Database query optimization
- [ ] Caching strategy
- [ ] Image optimization

## File Checklist

✅ Backend Files:
- `backend/controllers/restaurantController.js` - All 9 functions implemented
- `backend/routes/restaurant.js` - 9 endpoints configured
- `backend/middleware/auth.js` - Authentication middleware
- `backend/models/Order.js` - Updated with new fields
- `backend/models/User.js` - Updated with role & restaurantId
- `backend/models/Restaurant.js` - Menu item support
- `backend/server.js` - Routes registered

✅ Frontend Files:
- `frontend/src/pages/restaurant/RestaurantDashboard.jsx` - Dashboard component
- `frontend/src/pages/restaurant/OrderManagement.jsx` - Order operations
- `frontend/src/pages/restaurant/MenuManagement.jsx` - Menu CRUD
- `frontend/src/App.jsx` - Routes and RestaurantRoute component

✅ Documentation:
- `RESTAURANT_PANEL.md` - API documentation
- `RESTAURANT_SETUP.md` - This file

## Support & Debugging

**Enable Debug Logging:**
- Backend: Check console logs in terminal
- Frontend: Open browser DevTools → Console tab
- Network tab to inspect API requests/responses

**Common Curl Testing:**
- Use `curl -v` for verbose output
- Use online curl-to-JavaScript converter for frontend testing
- Save curl commands in a test script file

**Database Query for Debugging:**
```javascript
// Check restaurant user
db.users.findOne({ email: "owner@restaurant.com" })

// Check restaurant record
db.restaurants.findOne()

// Check orders for restaurant
db.orders.find({ restaurantId: ObjectId(...) })

// Check menu items
db.restaurants.findOne({}, { menu: 1 })
```

---

**Version**: 1.0
**Last Updated**: April 2026
**Status**: Ready for Production Testing
