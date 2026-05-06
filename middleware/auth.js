const jwt = require('jsonwebtoken');

// Verify JWT Token Middleware
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ 
      error: 'No authorization header provided',
      status: 401 
    });
  }

  // Extract token from "Bearer <token>"
  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      error: 'Invalid authorization format. Use: Bearer <token>',
      status: 401 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token has expired',
        status: 401 
      });
    }
    return res.status(401).json({ 
      error: 'Invalid or malformed token',
      status: 401 
    });
  }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ 
      error: 'Access denied. Admin privileges required.',
      status: 403 
    });
  }
  next();
};

// Check if user is active
const isActive = (req, res, next) => {
  if (!req.user || !req.user.is_active) {
    return res.status(403).json({ 
      error: 'User account is inactive',
      status: 403 
    });
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin,
  isActive
};
