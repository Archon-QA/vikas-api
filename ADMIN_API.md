# Admin API Documentation

## Overview

The admin API provides protected endpoints for store management. All endpoints require JWT authentication with admin privileges.

**Base URL:** `http://localhost:3000/api/admin`

---

## Authentication Endpoints

### Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "admin@vikaskaryana.com",
  "password": "admin@123"
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "admin@vikaskaryana.com",
      "full_name": "Vikas Karyana Admin",
      "role": "admin"
    }
  }
}
```

---

### Get Current User
**GET** `/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "user": {
      "id": 1,
      "email": "admin@vikaskaryana.com",
      "full_name": "Vikas Karyana Admin",
      "role": "admin",
      "is_active": true,
      "last_login": "2026-05-05T10:30:00Z"
    }
  }
}
```

---

### Logout
**POST** `/auth/logout`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Logout successful"
}
```

---

## Product Management Endpoints

All product endpoints require authentication and admin role.

### Get All Products
**GET** `/products`

**Query Parameters:**
- `category_id` - Filter by category (1, 2, or 3)
- `search` - Search by product name
- `is_active` - Filter by active status (true/false)
- `limit` - Results per page (default: 20)
- `offset` - Pagination offset (default: 0)

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```bash
GET /api/admin/products?category_id=1&limit=10&offset=0
GET /api/admin/products?search=atta
GET /api/admin/products?is_active=true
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
        "sku": "AASH-ATTA-5KG",
        "stock_qty": 50,
        "is_featured": true,
        "is_active": true,
        "category_id": 1,
        "image_url": "https://...",
        "created_at": "2026-05-04T10:00:00Z",
        "updated_at": "2026-05-04T10:00:00Z"
      }
    ],
    "total": 6,
    "limit": 20,
    "offset": 0
  }
}
```

---

### Create Product
**POST** `/products`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Tata Salt",
  "description": "Premium iodized salt",
  "price": 25,
  "weight": "1 kg",
  "stock_qty": 100,
  "category_id": 3,
  "emoji": "🧂",
  "sku": "TATA-SALT-1KG",
  "is_featured": false,
  "image_url": "https://..."
}
```

**Response (201):**
```json
{
  "status": 201,
  "message": "Product created successfully",
  "data": {
    "product": {
      "id": 7,
      "name": "Tata Salt",
      "price": 25,
      "stock_qty": 100,
      "is_active": true,
      ...
    }
  }
}
```

---

### Update Product
**PUT** `/products/:id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body (all fields optional):**
```json
{
  "name": "Tata Salt Premium",
  "price": 30,
  "stock_qty": 150,
  "is_featured": true,
  "is_active": true
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Product updated successfully",
  "data": {
    "product": { ... }
  }
}
```

---

### Delete Product
**DELETE** `/products/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Product deleted successfully",
  "data": {
    "product_id": 7
  }
}
```

**Note:** Deletes are soft-deletes (marks as inactive). Data is not permanently removed.

---

### Get Product Statistics
**GET** `/products/stats`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "total_active": 6,
    "featured": 4,
    "low_stock_count": 2,
    "low_stock_products": [
      {
        "id": 3,
        "name": "Everest Masala",
        "stock_qty": 5
      }
    ]
  }
}
```

---

## Order Management Endpoints

All order endpoints require authentication and admin role.

### Get All Orders
**GET** `/orders`

**Query Parameters:**
- `status` - Filter by status (pending, confirmed, out_for_delivery, delivered, cancelled)
- `payment_status` - Filter by payment status (pending, completed, failed)
- `date_from` - Start date (ISO format)
- `date_to` - End date (ISO format)
- `limit` - Results per page (default: 20)
- `offset` - Pagination offset (default: 0)

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```bash
GET /api/admin/orders?status=pending
GET /api/admin/orders?status=delivered&date_from=2026-05-01&date_to=2026-05-05
GET /api/admin/orders?payment_status=completed
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "orders": [
      {
        "id": 1,
        "order_ref": "ORD-1714817400000-456",
        "customer_name": "Rajesh Kumar",
        "customer_phone": "9876543210",
        "customer_email": "rajesh@example.com",
        "delivery_address": "123 Main Street, Panchkula",
        "subtotal": 521,
        "delivery_fee": 0,
        "total_amount": 521,
        "status": "pending",
        "payment_status": "pending",
        "payment_method": null,
        "delivery_date": null,
        "preferred_delivery_time": null,
        "delivery_staff_id": null,
        "created_at": "2026-05-05T10:30:00Z",
        "updated_at": "2026-05-05T10:30:00Z"
      }
    ],
    "total": 15,
    "limit": 20,
    "offset": 0
  }
}
```

---

### Get Order Detail
**GET** `/orders/:order_id`

**Headers:**
```
Authorization: Bearer <token>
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
      "customer_email": "rajesh@example.com",
      "delivery_address": "123 Main Street, Panchkula",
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
      "payment_method": null,
      "razorpay_order_id": null,
      "razorpay_payment_id": null,
      "delivery_date": null,
      "preferred_delivery_time": null,
      "delivery_staff_id": null,
      "notes": null,
      "created_at": "2026-05-05T10:30:00Z",
      "updated_at": "2026-05-05T10:30:00Z"
    }
  }
}
```

---

### Update Order Status
**PUT** `/orders/:order_id/status`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "confirmed",
  "delivery_staff_id": 2,
  "delivery_date": "2026-05-06",
  "notes": "Deliver after 5 PM"
}
```

**Valid Status Values:**
- `pending` - Order created, awaiting confirmation
- `confirmed` - Order confirmed, payment received
- `out_for_delivery` - Order assigned to delivery staff
- `delivered` - Order successfully delivered
- `cancelled` - Order cancelled

**Response (200):**
```json
{
  "status": 200,
  "message": "Order updated successfully",
  "data": {
    "order": { ... }
  }
}
```

---

### Assign Delivery Staff
**PUT** `/orders/:order_id/assign-staff`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "delivery_staff_id": 2
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Delivery staff assigned successfully",
  "data": {
    "order": {
      "id": 1,
      "order_ref": "ORD-1714817400000-456",
      "delivery_staff_id": 2,
      "delivery_staff": {
        "id": 2,
        "full_name": "Amit Kumar",
        "phone": "9876543211"
      }
    }
  }
}
```

---

### Get Order Statistics
**GET** `/orders/stats`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "total_orders": 25,
    "today_orders": 5,
    "pending": 3,
    "confirmed": 8,
    "delivered": 14,
    "paid": 18,
    "total_revenue": 12500,
    "today_revenue": 2500,
    "recent_orders": [
      {
        "id": 1,
        "order_ref": "ORD-1714817400000-456",
        "customer_name": "Rajesh Kumar",
        "total_amount": 521,
        "status": "pending",
        "created_at": "2026-05-05T10:30:00Z"
      }
    ]
  }
}
```

---

## Settings & Delivery Staff Endpoints

All settings endpoints require authentication and admin role.

### Get Delivery Staff
**GET** `/delivery-staff`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "staff": [
      {
        "id": 2,
        "full_name": "Amit Kumar",
        "phone": "9876543211",
        "email": "amit@example.com",
        "is_active": true,
        "last_login": "2026-05-05T09:00:00Z",
        "created_at": "2026-05-04T10:00:00Z"
      }
    ]
  }
}
```

---

### Create Delivery Staff
**POST** `/delivery-staff`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "full_name": "Amit Kumar",
  "email": "amit@example.com",
  "password": "secure_password",
  "phone": "9876543211"
}
```

**Response (201):**
```json
{
  "status": 201,
  "message": "Delivery staff created successfully",
  "data": {
    "staff": {
      "id": 2,
      "full_name": "Amit Kumar",
      "email": "amit@example.com",
      "phone": "9876543211",
      "role": "delivery_staff",
      "is_active": true
    }
  }
}
```

---

### Update Delivery Staff
**PUT** `/delivery-staff/:staff_id`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body (all fields optional):**
```json
{
  "full_name": "Amit Kumar Singh",
  "phone": "9876543212",
  "is_active": true
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Delivery staff updated successfully",
  "data": { ... }
}
```

---

### Get Settings
**GET** `/settings`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "status": 200,
  "data": {
    "settings": {
      "delivery_fees": {
        "free_threshold": 300,
        "under_100": 40,
        "range_100_299": 30,
        "over_300": 0
      },
      "order_settings": {
        "min_order_value": 20,
        "max_items_per_order": 100,
        "delivery_time_slots": [
          {
            "id": 1,
            "name": "Morning (8AM - 12PM)",
            "start": "08:00",
            "end": "12:00"
          }
        ]
      },
      "store_info": {
        "name": "Vikas Karyana Store",
        "location": "Panchkula, Haryana",
        "phone": "+91 98765 43210",
        "email": "info@vikaskaryana.com"
      },
      "payment_methods": ["upi", "card", "netbanking", "cod"]
    }
  }
}
```

---

### Update Settings
**PUT** `/settings`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "delivery_fees": {
    "free_threshold": 300,
    "under_100": 50,
    "range_100_299": 35
  },
  "store_info": {
    "name": "Vikas Karyana Store",
    "phone": "+91 98765 43210"
  }
}
```

**Response (200):**
```json
{
  "status": 200,
  "message": "Settings updated successfully",
  "data": { ... }
}
```

---

## Error Codes

| Code | Error | Meaning |
|------|-------|---------|
| 200 | Success | Request completed successfully |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input or validation error |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | User not authorized (not admin) |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Internal server error |

---

## Authentication Pattern

All protected endpoints follow this pattern:

1. **Login** to get a JWT token
2. **Store** the token in localStorage or session
3. **Include** token in Authorization header for all requests
4. **Handle** 401 errors by re-prompting for login

**Example with cURL:**
```bash
# Step 1: Login
TOKEN=$(curl -X POST http://localhost:3000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vikaskaryana.com","password":"admin@123"}' \
  | jq -r '.data.token')

# Step 2: Use token
curl -X GET http://localhost:3000/api/admin/products \
  -H "Authorization: Bearer $TOKEN"
```

---

## Testing with Postman

1. **Set up environment variable:**
   - Go to Environments → Create "Vikas Admin"
   - Add: `base_url` = `http://localhost:3000/api/admin`
   - Add: `token` = `` (empty initially)

2. **Create Login request:**
   - POST `{{base_url}}/auth/login`
   - Body: `{"email":"admin@vikaskaryana.com","password":"admin@123"}`
   - Tests tab: `pm.environment.set("token", pm.response.json().data.token)`

3. **Use token in other requests:**
   - Headers: `Authorization: Bearer {{token}}`

4. **Test endpoints with sample data**

---

## Next Steps

Phase 2.2: Admin Panel Frontend
- Vue 3 + Vite setup
- Login page with token management
- Product management dashboard
- Order management dashboard
- Delivery staff management
