# Authentication API Documentation

## Overview

The authentication system uses JWT (JSON Web Tokens) for securing admin endpoints. All admin requests require a valid JWT token in the Authorization header.

---

## Endpoints

### 1. Login
**POST** `/api/admin/auth/login`

**Request Body:**
```json
{
  "email": "admin@vikaskaryana.com",
  "password": "admin@123"
}
```

**Response (Success - 200):**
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
      "phone": "+91 98765 43210",
      "role": "admin"
    }
  }
}
```

**Response (Failure - 401):**
```json
{
  "error": "Invalid email or password",
  "status": 401
}
```

**Token Expiration:** 24 hours

---

### 2. Get Current User
**GET** `/api/admin/auth/me`

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Response (Success - 200):**
```json
{
  "status": 200,
  "data": {
    "user": {
      "id": 1,
      "email": "admin@vikaskaryana.com",
      "full_name": "Vikas Karyana Admin",
      "phone": "+91 98765 43210",
      "role": "admin",
      "is_active": true,
      "last_login": "2026-05-04T10:30:00Z",
      "created_at": "2026-05-04T09:00:00Z",
      "updated_at": "2026-05-04T10:30:00Z"
    }
  }
}
```

**Response (Failure - 401):**
```json
{
  "error": "No authorization header provided",
  "status": 401
}
```

---

### 3. Logout
**POST** `/api/admin/auth/logout`

**Headers:**
```
Authorization: Bearer <your_jwt_token>
```

**Response (Success - 200):**
```json
{
  "status": 200,
  "message": "Logout successful"
}
```

---

## How to Use Tokens

### In cURL:
```bash
# Login
curl -X POST http://localhost:3000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@vikaskaryana.com","password":"admin@123"}'

# Use token for protected endpoints
curl -X GET http://localhost:3000/api/admin/auth/me \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### In JavaScript/Frontend:
```javascript
// Login
const response = await fetch('http://localhost:3000/api/admin/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@vikaskaryana.com',
    password: 'admin@123'
  })
});

const data = await response.json();
const token = data.data.token;

// Store token in localStorage
localStorage.setItem('authToken', token);

// Use token in subsequent requests
const userResponse = await fetch('http://localhost:3000/api/admin/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### In Axios:
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api'
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Login
const response = await api.post('/admin/auth/login', {
  email: 'admin@vikaskaryana.com',
  password: 'admin@123'
});

const token = response.data.data.token;
localStorage.setItem('authToken', token);

// Subsequent requests will automatically include the token
const user = await api.get('/admin/auth/me');
```

---

## Error Codes

| Code | Error | Meaning |
|------|-------|---------|
| 200 | Success | Request completed successfully |
| 400 | Bad Request | Missing email/password |
| 401 | Unauthorized | Invalid credentials or token |
| 403 | Forbidden | User inactive or insufficient permissions |
| 500 | Server Error | Internal server error |

---

## Token Structure

JWT Token contains:
- **id** - User ID
- **email** - User email
- **full_name** - User full name
- **role** - User role (admin, delivery_staff, viewer)
- **is_active** - Account active status
- **exp** - Token expiration time (24 hours from issue)
- **iat** - Token issue time

---

## Security Notes

1. ✅ Passwords are hashed with bcryptjs (10 salt rounds)
2. ✅ JWT tokens expire after 24 hours
3. ✅ Tokens should be stored securely (localStorage for web apps)
4. ✅ Always use HTTPS in production
5. ✅ Change `JWT_SECRET` in `.env` before deploying
6. ✅ Keep tokens in httpOnly cookies for extra security (future enhancement)

---

## Testing with Postman

1. **Create Login Request:**
   - Method: POST
   - URL: `http://localhost:3000/api/admin/auth/login`
   - Body (JSON):
     ```json
     {
       "email": "admin@vikaskaryana.com",
       "password": "admin@123"
     }
     ```
   - Send and copy the token from response

2. **Create Get User Request:**
   - Method: GET
   - URL: `http://localhost:3000/api/admin/auth/me`
   - Headers:
     - Key: `Authorization`
     - Value: `Bearer <paste_token_here>`
   - Send

---

## Next Steps

Phase 2.1 Step 4: Create public API endpoints for:
- GET /api/products
- POST /api/orders
- POST /api/payments/create
- POST /api/payments/verify
