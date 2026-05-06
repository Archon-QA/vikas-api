# Vikas Karyana Store - Backend API

Node.js/Express API backend for Vikas Karyana Store online ordering system.

## Setup Instructions

### 1. Environment Configuration

Create a `.env` file in the root directory with these variables:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=vikas_store
DB_USER=postgres
DB_PASSWORD=postgres
DB_SSL=false

# API
PORT=3000
NODE_ENV=development

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Frontend URLs (CORS)
FRONTEND_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174

# Payment Gateway (add later)
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# SMS Service (add later)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Initialize Database

**First time only** - Creates tables and default data:

```bash
npm run init-db
```

This will:
- ✅ Create all tables (categories, products, users, orders)
- ✅ Create default admin user (admin@vikaskaryana.com / admin@123)
- ✅ Seed default categories and products

### 4. Start Development Server

```bash
npm run dev
```

Server will start on `http://localhost:3000`

### 5. Verify Setup

Visit: `http://localhost:3000/api/health`

Expected response:
```json
{
  "status": "API is running",
  "timestamp": "2026-05-04T...",
  "database": "connected",
  "environment": "development"
}
```

---

## Database Schema

### Categories
- id (INTEGER, PK)
- name (VARCHAR)
- emoji (VARCHAR)
- display_order (INTEGER)
- is_active (BOOLEAN)
- timestamps

### Products
- id (INTEGER, PK)
- category_id (FK → categories)
- name (VARCHAR)
- description (TEXT)
- price (DECIMAL)
- weight (VARCHAR)
- stock_qty (INTEGER)
- image_url (VARCHAR)
- emoji (VARCHAR)
- sku (VARCHAR, unique)
- is_featured (BOOLEAN)
- is_active (BOOLEAN)
- timestamps

### Users (Admin)
- id (INTEGER, PK)
- email (VARCHAR, unique)
- password_hash (VARCHAR)
- full_name (VARCHAR)
- phone (VARCHAR)
- role (ENUM: admin, delivery_staff, viewer)
- is_active (BOOLEAN)
- last_login (TIMESTAMP)
- timestamps

### Orders
- id (INTEGER, PK)
- order_ref (VARCHAR, unique)
- customer_name (VARCHAR)
- customer_phone (VARCHAR)
- customer_email (VARCHAR)
- delivery_address (TEXT)
- order_items (JSONB) - Array of products with qty & price
- subtotal (DECIMAL)
- delivery_fee (DECIMAL)
- total_amount (DECIMAL)
- status (ENUM: pending, confirmed, out_for_delivery, delivered, cancelled)
- preferred_delivery_time (VARCHAR)
- delivery_date (DATE)
- notes (TEXT)
- payment_status (ENUM: pending, completed, failed)
- payment_method (ENUM: upi, card, netbanking, cod)
- razorpay_order_id (VARCHAR)
- razorpay_payment_id (VARCHAR)
- razorpay_signature (VARCHAR)
- delivery_staff_id (FK → users)
- timestamps

---

## Project Structure

```
vikas-api/
├── config/
│   └── database.js          # Sequelize configuration
├── models/
│   ├── index.js             # Model associations
│   ├── Category.js
│   ├── Product.js
│   ├── User.js
│   └── Order.js
├── routes/                  # API routes (coming next)
├── controllers/             # Business logic (coming next)
├── middleware/              # Auth, validation (coming next)
├── migrations/
│   └── init-db.js           # Database initialization
├── .env                     # Configuration (local only)
├── .gitignore
├── package.json
└── server.js                # Entry point
```

---

## Default Admin Credentials

After running `npm run init-db`:

- **Email:** admin@vikaskaryana.com
- **Password:** admin@123

⚠️ **Change these in production!**

---

## Next Steps

Phase 2.1 Step 3: Authentication
- Create JWT middleware
- Create login endpoint
- Password hashing & verification

