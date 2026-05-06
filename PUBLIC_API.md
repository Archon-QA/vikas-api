# Public API Documentation

## Overview

The public API provides endpoints for customer-facing operations: browsing products, submitting orders, and handling payments. No authentication required for product browsing and order submission.

---

## Products Endpoints

### 1. Get All Products
**GET** `/api/products`

**Query Parameters:**
- `category_id` (optional): Filter by category ID (1, 2, or 3)
- `is_featured` (optional): Filter featured products only (true/false)
- `limit` (optional): Results per page (default: 100)
- `offset` (optional): Pagination offset (default: 0)

**Request:**
```bash
GET http://localhost:3000/api/products
GET http://localhost:3000/api/products?category_id=1
GET http://localhost:3000/api/products?is_featured=true
GET http://localhost:3000/api/products?limit=10&offset=0
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "products": [
      {
        "id": 1,
        "name": "Aashirvaad Atta",
        "description": "Premium wheat flour",
        "price": 245,
        "weight": "5 kg",
        "emoji": "🌾",
        "is_featured": true,
        "stock_qty": 50,
        "category": {
          "id": 1,
          "name": "Groceries & Staples",
          "emoji": "🛒"
        }
      },
      // ... more products
    ],
    "total": 6,
    "limit": 100,
    "offset": 0
  }
}
```

---

### 2. Get Single Product
**GET** `/api/products/:id`

**Request:**
```bash
GET http://localhost:3000/api/products/1
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "product": {
      "id": 1,
      "name": "Aashirvaad Atta",
      "description": "Premium wheat flour for everyday use",
      "price": 245,
      "weight": "5 kg",
      "emoji": "🌾",
      "sku": "AASH-ATTA-5KG",
      "is_featured": true,
      "stock_qty": 50,
      "category": {
        "id": 1,
        "name": "Groceries & Staples",
        "emoji": "🛒"
      },
      "created_at": "2026-05-04T10:00:00Z"
    }
  }
}
```

**Response (404):**
```json
{
  "error": "Product not found",
  "status": 404
}
```

---

### 3. Get All Categories
**GET** `/api/categories`

**Request:**
```bash
GET http://localhost:3000/api/categories
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "categories": [
      {
        "id": 1,
        "name": "Groceries & Staples",
        "emoji": "🛒",
        "description": "Essential groceries and staple items"
      },
      {
        "id": 2,
        "name": "Snacks & Beverages",
        "emoji": "🍿",
        "description": "Ready-to-eat snacks and drinks"
      },
      {
        "id": 3,
        "name": "Spices & Masalas",
        "emoji": "🌶️",
        "description": "Authentic Indian spices and masala blends"
      }
    ]
  }
}
```

---

## Orders Endpoints

### 4. Submit New Order
**POST** `/api/orders`

**Request Body:**
```json
{
  "customer_name": "Rajesh Kumar",
  "customer_phone": "9876543210",
  "customer_email": "rajesh@example.com",
  "delivery_address": "123 Main Street, Panchkula, Haryana 134112",
  "order_items": [
    {
      "id": 1,
      "qty": 1
    },
    {
      "id": 2,
      "qty": 2
    }
  ]
}
```

**Validation Rules:**
- `customer_name`: Minimum 3 characters, required
- `customer_phone`: Format `/^[6-9]\d{9}$/` (10 digits, starts with 6-9), required
- `customer_email`: Valid email format, required
- `delivery_address`: Minimum 10 characters, required
- `order_items`: Array of items with product `id` and `qty`, minimum 1 item required
- `subtotal`: Calculated server-side, minimum ₹20 required
- Delivery fee logic:
  - Subtotal < ₹100 → ₹40
  - Subtotal ₹100-₹299 → ₹30
  - Subtotal ≥ ₹300 → Free

**Response (201) - Success:**
```json
{
  "status": 201,
  "message": "Order created successfully",
  "data": {
    "order_id": 1,
    "order_ref": "ORD-1714817400000-456",
    "customer_name": "Rajesh Kumar",
    "customer_phone": "9876543210",
    "delivery_address": "123 Main Street, Panchkula, Haryana 134112",
    "order_items": [
      {
        "id": 1,
        "name": "Aashirvaad Atta",
        "price": 245,
        "weight": "5 kg",
        "qty": 1,
        "item_total": 245
      },
      {
        "id": 2,
        "name": "Fortune Oil",
        "price": 138,
        "weight": "1L",
        "qty": 2,
        "item_total": 276
      }
    ],
    "subtotal": 521,
    "delivery_fee": 0,
    "total_amount": 521,
    "status": "pending",
    "created_at": "2026-05-05T10:30:00Z"
  }
}
```

**Response (400) - Validation Error:**
```json
{
  "error": "Name must be at least 3 characters",
  "status": 400
}
```

**Common Errors:**
- Name too short (< 3 chars)
- Invalid phone format
- Invalid email format
- Address too short (< 10 chars)
- No order items
- Product not found
- Insufficient stock
- Subtotal below ₹20

**Store Order Reference:** The `order_ref` is used for tracking and payment. Keep it for reference.

---

### 5. Get Order Status
**GET** `/api/orders/:order_ref`

**Request:**
```bash
GET http://localhost:3000/api/orders/ORD-1714817400000-456
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "order": {
      "id": 1,
      "order_ref": "ORD-1714817400000-456",
      "customer_name": "Rajesh Kumar",
      "customer_phone": "9876543210",
      "delivery_address": "123 Main Street, Panchkula, Haryana 134112",
      "order_items": [
        {
          "id": 1,
          "name": "Aashirvaad Atta",
          "price": 245,
          "weight": "5 kg",
          "qty": 1,
          "item_total": 245
        },
        {
          "id": 2,
          "name": "Fortune Oil",
          "price": 138,
          "weight": "1L",
          "qty": 2,
          "item_total": 276
        }
      ],
      "subtotal": 521,
      "delivery_fee": 0,
      "total_amount": 521,
      "status": "pending",
      "payment_status": "pending",
      "preferred_delivery_time": null,
      "delivery_date": null,
      "created_at": "2026-05-05T10:30:00Z",
      "updated_at": "2026-05-05T10:30:00Z"
    }
  }
}
```

**Order Status Flow:**
- `pending` → Order created, waiting for payment
- `confirmed` → Payment successful
- `out_for_delivery` → Order assigned to delivery staff
- `delivered` → Order successfully delivered
- `cancelled` → Order cancelled by customer or admin

---

## Payments Endpoints

### 6. Create Razorpay Order
**POST** `/api/payments/create`

**Request Body:**
```json
{
  "order_id": 1,
  "total_amount": 521
}
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "razorpay_order_id": "order_1714817400000",
    "order_id": 1,
    "order_ref": "ORD-1714817400000-456",
    "amount": 521,
    "currency": "INR",
    "customer_name": "Rajesh Kumar",
    "customer_email": "rajesh@example.com",
    "customer_phone": "9876543210"
  }
}
```

**Note:** In Phase 2.4, this will integrate with Razorpay API. For now, returns mock response.

---

### 7. Verify Payment
**POST** `/api/payments/verify`

**Request Body:**
```json
{
  "razorpay_order_id": "order_1714817400000",
  "razorpay_payment_id": "pay_1714817450000",
  "razorpay_signature": "9ef4dffbfd84f1318f6739a3ce19f9d85851857ae648f114332d8401e0949a3d",
  "order_id": 1
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Payment verified successfully",
  "data": {
    "order_ref": "ORD-1714817400000-456",
    "payment_status": "completed",
    "status": "confirmed"
  }
}
```

**Error (400):**
```json
{
  "error": "Invalid payment signature",
  "status": 400
}
```

**Note:** In Phase 2.4, this will verify Razorpay signature using HMAC-SHA256. For now, accepts any signature.

---

### 8. Initiate COD (Cash on Delivery)
**POST** `/api/payments/cod`

**Request Body:**
```json
{
  "order_id": 1
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Order confirmed for COD",
  "data": {
    "order_ref": "ORD-1714817400000-456",
    "payment_method": "cod",
    "status": "confirmed"
  }
}
```

---

## Complete Order Flow Example

### Step 1: Fetch Products
```javascript
// Get all featured products
const response = await fetch('http://localhost:3000/api/products?is_featured=true');
const data = await response.json();
console.log(data.data.products);
```

### Step 2: Submit Order
```javascript
const orderResponse = await fetch('http://localhost:3000/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customer_name: 'Rajesh Kumar',
    customer_phone: '9876543210',
    customer_email: 'rajesh@example.com',
    delivery_address: '123 Main Street, Panchkula',
    order_items: [
      { id: 1, qty: 1 },
      { id: 2, qty: 2 }
    ]
  })
});

const orderData = await orderResponse.json();
const orderId = orderData.data.order_id;
const orderRef = orderData.data.order_ref;
```

### Step 3: Initiate Payment (Option A: Online)
```javascript
const paymentResponse = await fetch('http://localhost:3000/api/payments/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    order_id: orderId,
    total_amount: orderData.data.total_amount
  })
});

const paymentData = await paymentResponse.json();
// Open Razorpay checkout with paymentData.data.razorpay_order_id
```

### Step 3: Initiate Payment (Option B: COD)
```javascript
const codResponse = await fetch('http://localhost:3000/api/payments/cod', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    order_id: orderId
  })
});

const codData = await codResponse.json();
console.log('Order confirmed for COD:', codData.data);
```

### Step 4: Track Order
```javascript
const trackResponse = await fetch(`http://localhost:3000/api/orders/${orderRef}`);
const trackData = await trackResponse.json();
console.log('Order status:', trackData.data.order.status);
```

---

## Error Codes

| Code | Error | Meaning |
|------|-------|---------|
| 200 | Success | Request completed successfully |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input or validation error |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

---

## Testing with Postman

1. **GET Products:**
   - Method: GET
   - URL: `http://localhost:3000/api/products`
   - Send

2. **POST Order:**
   - Method: POST
   - URL: `http://localhost:3000/api/orders`
   - Headers: Content-Type: application/json
   - Body (JSON):
     ```json
     {
       "customer_name": "Test User",
       "customer_phone": "9876543210",
       "customer_email": "test@example.com",
       "delivery_address": "123 Test Street, City, State 123456",
       "order_items": [{"id": 1, "qty": 1}]
     }
     ```
   - Send and save order_ref

3. **GET Order Status:**
   - Method: GET
   - URL: `http://localhost:3000/api/orders/ORD-xxxxx-xxx`
   - Send

---

## Next Steps

Phase 2.1 Step 5: Admin API Endpoints
- Product CRUD operations (POST/PUT/DELETE)
- Order management (status updates, delivery assignment)
- Settings management
- All protected with JWT authentication
