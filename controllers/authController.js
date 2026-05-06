const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Generate JWT token
const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    role: user.role,
    is_active: user.is_active
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '24h' // Token valid for 24 hours
  });

  return token;
};

// Admin Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        error: 'Email and password are required',
        status: 400
      });
    }

    // Find user by email
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({
        error: 'Invalid email or password',
        status: 401
      });
    }

    // Check if user is active
    if (!user.is_active) {
      return res.status(403).json({
        error: 'User account is inactive. Please contact administrator.',
        status: 403
      });
    }

    // Verify password
    const isPasswordValid = await user.verifyPassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        error: 'Invalid email or password',
        status: 401
      });
    }

    // Update last_login timestamp
    await user.update({ last_login: new Date() });

    // Generate JWT token
    const token = generateToken(user);

    // Return success response
    res.status(200).json({
      status: 200,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          phone: user.phone,
          role: user.role
        }
      }
    });

  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      error: 'Internal server error during login',
      status: 500,
      ...(process.env.NODE_ENV === 'development' && { message: error.message })
    });
  }
};

// Get current user info (for authenticated requests)
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        status: 404
      });
    }

    res.status(200).json({
      status: 200,
      data: {
        user
      }
    });

  } catch (error) {
    console.error('Get user error:', error.message);
    res.status(500).json({
      error: 'Internal server error',
      status: 500
    });
  }
};

// Logout (frontend should delete token, but we can invalidate on backend if needed)
const logout = async (req, res) => {
  try {
    // In a simple setup, logout happens on frontend by deleting the token
    // In production, you might want to maintain a token blacklist
    
    res.status(200).json({
      status: 200,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error.message);
    res.status(500).json({
      error: 'Internal server error',
      status: 500
    });
  }
};

module.exports = {
  login,
  getCurrentUser,
  logout,
  generateToken
};
