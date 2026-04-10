# 🍳 Restaurant Panel Implementation

## Overview

The Restaurant Panel is a comprehensive management interface for restaurant owners to:
- **Accept/Reject Orders**: Review incoming orders with customer details and accept or reject with reasons
- **Track Order Status**: Update order progress through multiple stages (pending → confirmed → preparing → ready)
- **Manage Menu**: Add, edit, delete, and toggle availability of menu items
- **View Analytics**: Dashboard with revenue, acceptance rate, and performance metrics

## Architecture

### Frontend Components

#### RestaurantDashboard (`frontend/src/pages/restaurant/RestaurantDashboard.jsx`)
- **Purpose**: Overview dashboard for restaurant owners
- **Features**:
  - Real-time stats (Today's Orders, Revenue, Acceptance Rate, Avg Prep Time)
  - Quick action cards linking to Orders and Menu management
  - Recent orders table with Accept/Reject buttons
  - Overall statistics (Total Orders, Rating, Revenue, Completed Orders)
- **API Integration**:
  - `GET /api/restaurant/dashboard` - Fetch dashboard data
  - `POST /api/restaurant/orders/:orderId/accept` - Accept order
  - `POST /api/restaurant/orders/:orderId/reject` - Reject order

#### OrderManagement (`frontend/src/pages/restaurant/OrderManagement.jsx`)
- **Purpose**: Full order lifecycle management
- **Features**:
  - Three-tab view: Pending (accept/reject), Active (status updates), Ready (pickup)
  - Accept workflow with instant status change to "confirmed"
  - Reject with reason modal for customer communication
  - Status progression: pending → confirmed → preparing → ready
  - Order timeline showing acceptance and preparation timestamps
- **API Integration**:
  - `GET /api/restaurant/orders` - Fetch all orders
  - `POST /api/restaurant/orders/:orderId/accept` - Accept order
  - `POST /api/restaurant/orders/:orderId/reject` - Reject with reason
  - `PUT /api/restaurant/orders/:orderId/status` - Update status

#### MenuManagement (`frontend/src/pages/restaurant/MenuManagement.jsx`)
- **Purpose**: Complete menu CRUD interface
- **Features**:
  - Grid view of menu items with filters
  - Add new items with full form
  - Edit existing items inline
  - Toggle availability without editing
  - Delete menu items with confirmation
  - Filters by availability (available/unavailable) and category
  - Category selector (Starters, Main Course, Breads, Desserts, Beverages)
- **API Integration**:
  - `GET /api/restaurant/menu` - Fetch all menu items
  - `POST /api/restaurant/menu` - Add new item
  - `PUT /api/restaurant/menu/:itemId` - Update item
  - `DELETE /api/restaurant/menu/:itemId` - Delete item
  - `PATCH /api/restaurant/menu/:itemId/availability` - Toggle availability

### Backend Implementation

#### Restaurant Controller (`backend/controllers/restaurantController.js`)
- **getDashboard()** - Returns restaurant stats and today's data
- **getOrders()** - Fetches orders filtered by status
- **acceptOrder()** - Changes order status to "confirmed"
- **rejectOrder()** - Rejects order with reason
- **updateOrderStatus()** - Updates order status through lifecycle
- **getMenuItems()** - Fetches all restaurant menu items
- **addMenuItem()** - Creates new menu item
- **updateMenuItem()** - Updates existing menu item
- **deleteMenuItem()** - Removes menu item
- **toggleMenuItemAvailability()** - Toggles item availability

#### Restaurant Routes (`backend/routes/restaurant.js`)
All routes require authentication (Bearer token).

**Dashboard Routes:**
- `GET /api/restaurant/dashboard` - Fetch dashboard data

**Order Management Routes:**
- `GET /api/restaurant/orders` - Get orders (query: ?status=pending|confirmed|preparing|ready)
- `POST /api/restaurant/orders/:orderId/accept` - Accept order
- `POST /api/restaurant/orders/:orderId/reject` - Reject order with reason
- `PUT /api/restaurant/orders/:orderId/status` - Update order status

**Menu Management Routes:**
- `GET /api/restaurant/menu` - Get all menu items
- `POST /api/restaurant/menu` - Create menu item
- `PUT /api/restaurant/menu/:itemId` - Update menu item
- `DELETE /api/restaurant/menu/:itemId` - Delete menu item
- `PATCH /api/restaurant/menu/:itemId/availability` - Toggle availability

## API Endpoint Details

### Dashboard Endpoint
```
GET /api/restaurant/dashboard

Response:
{
  "success": true,
  "data": {
    "restaurant": {
      "name": "Restaurant Name",
      "rating": 4.5,
      "totalOrders": 24,
      "pendingOrders": 5,
      "completedOrders": 19,
      "totalMenuItems": 12
    },
    "stats": {
      "todayOrders": 8,
      "acceptanceRate": 95,
      "averagePrepTime": 22
    }
  }
}
```

### Get Orders Endpoint
```
GET /api/restaurant/orders?status=pending

Response:
{
  "success": true,
  "data": [
    {
      "_id": "ORD001",
      "customerId": "CUST001",
      "customerName": "Rajesh Kumar",
      "customerPhone": "+919876543210",
      "items": [
        { "name": "Biryani", "qty": 2, "price": 200 },
        { "name": "Naan", "qty": 3, "price": 30 }
      ],
      "total": 450,
      "status": "pending",
      "deliveryAddress": "123 Main St, Apt 4, Mumbai",
      "notes": "No onions",
      "createdAt": "2026-04-05T10:15:00Z",
      "acceptedAt": null,
      "startedAt": null,
      "readyAt": null
    }
  ]
}
```

### Accept Order Endpoint
```
POST /api/restaurant/orders/:orderId/accept

Response:
{
  "success": true,
  "message": "Order accepted",
  "data": { order object with updated status }
}
```

### Reject Order Endpoint
```
POST /api/restaurant/orders/:orderId/reject

Request Body:
{
  "reason": "Out of stock"
}

Response:
{
  "success": true,
  "message": "Order rejected",
  "data": { order object }
}
```

### Update Order Status Endpoint
```
PUT /api/restaurant/orders/:orderId/status

Request Body:
{
  "status": "confirmed|preparing|ready"
}

Valid Statuses:
- pending (initial)
- confirmed (after accept)
- preparing (when kitchen starts)
- ready (when ready for delivery/pickup)
- out_for_delivery
- delivered

Response:
{
  "success": true,
  "message": "Order status updated to preparing",
  "data": { updated order }
}
```

### Menu Item Endpoints
```
GET /api/restaurant/menu
Response: { "success": true, "data": [menu items array] }

POST /api/restaurant/menu
Request: {
  "name": "Samosa",
  "description": "Crispy pastry with filling",
  "price": 20,
  "category": "Starters",
  "available": true,
  "spicy": 2,
  "bestseller": true
}
Response: { "success": true, "message": "Menu item added", "data": { new item } }

PUT /api/restaurant/menu/:itemId
Request: { same fields as POST }
Response: { "success": true, "message": "Menu item updated" }

DELETE /api/restaurant/menu/:itemId
Response: { "success": true, "message": "Menu item deleted" }

PATCH /api/restaurant/menu/:itemId/availability
Response: { "success": true, "message": "Item marked as available/unavailable" }
```

## Authentication

All endpoints require a valid Bearer token in the Authorization header:
```
Authorization: Bearer <token>
```

The token is obtained from the login endpoint and stored in localStorage. The restaurant user role is automatically identified from the token's user data.

## User Role Requirements

- Restaurant owner user account with role: `restaurant`
- User must have `restaurantId` associated in their profile
- Backend validates `req.user?.restaurantId` for all operations

## Setup Instructions

### 1. Backend Setup
```bash
# Ensure restaurantController.js is imported in server.js ✅
# Ensure restaurant routes are registered: ✅
app.use('/api/restaurant', require('./routes/restaurant'));
```

### 2. Frontend Setup
```bash
# Components are already integrated in App.jsx ✅
# Routes configured:
- /restaurant → RestaurantDashboard
- /restaurant/orders → OrderManagement
- /restaurant/menu → MenuManagement
```

### 3. Database Models
Restaurant data is stored in:
- `Order` model - Contains order items, status, timestamps
- `Restaurants` model - Contains menu items and restaurant info

## Data Models

### Order Model (existing)
```javascript
{
  _id: ObjectId,
  customerId: String,
  customerName: String,
  customerPhone: String,
  items: [{
    name: String,
    qty: Number,
    price: Number
  }],
  total: Number,
  status: String, // pending, confirmed, preparing, ready, etc
  deliveryAddress: String,
  notes: String,
  restaurantId: ObjectId,
  createdAt: Date,
  acceptedAt: Date,
  startedAt: Date,
  readyAt: Date,
  rejectionReason: String
}
```

### Menu Item Structure
```javascript
{
  _id: String,
  name: String,
  description: String,
  price: Number,
  category: String, // Starters, Main Course, Breads, Desserts, Beverages
  image: String, // URL
  available: Boolean,
  spicy: Number, // 1-3 scale
  bestseller: Boolean
}
```

## Testing

### Test Restaurant Order Flow
1. Login as restaurant user
2. Navigate to /restaurant/orders
3. Accept a pending order - Status should change to "confirmed"
4. Update status to "preparing" - Timeline should show acceptance time
5. Update status to "ready" - Timeline should show all timestamps

### Test Menu Management
1. Navigate to /restaurant/menu
2. Add new item with all fields filled
3. Toggle availability - Item should show updated status
4. Edit item - Form should populate with current data
5. Delete item - Item should be removed from grid

### Test Dashboard
1. Navigate to /restaurant
2. Stats should load from API
3. Recent orders should show pending orders
4. Accept/Reject buttons should trigger status changes

## Future Enhancements

- [ ] Real-time order notifications via WebSocket
- [ ] Order delivery partner assignment
- [ ] Customer feedback and ratings
- [ ] Advanced analytics and reporting
- [ ] Order history export
- [ ] Kitchen display system (KDS)
- [ ] Multi-restaurant support for franchises
- [ ] Seasonal menu management
- [ ] Staff and shift management
- [ ] Inventory tracking integration

## Troubleshooting

### Orders not loading
- Check bearing token in localStorage
- Verify restaurantId is set in user profile
- Check server logs for authentication errors

### Menu items not updating
- Ensure spicy level is 1-3 (numeric)
- Price must be greater than 0
- Category must match predefined list

### Status update not working
- Verify order exists for restaurant
- Check order status is valid (pending, confirmed, preparing, ready)
- Ensure order hasn't been rejected

## Error Handling

All endpoints return standardized error responses:
```javascript
{
  "success": false,
  "message": "Error description"
}
```

Frontend catches all errors and displays user-friendly toast notifications.

## Performance Considerations

- Dashboard stats fetched on component mount
- Orders fetched on component mount with tab filtering
- Menu items cached in state - POST/PUT/DELETE refresh the list
- Avatar/image loading uses placeholder URLs
- No real-time updates yet (TODO: WebSocket integration)

---

**Last Updated**: April 2026
**Status**: Production Ready (with TODO items for enhancements)
