const { User } = require('../models');

/**
 * Get all delivery staff
 */
const getDeliveryStaff = async (req, res) => {
  try {
    const staff = await User.findAll({
      where: { role: 'delivery_staff' },
      attributes: ['id', 'full_name', 'phone', 'email', 'is_active', 'last_login', 'created_at']
    });

    res.json({
      status: 200,
      data: { staff }
    });
  } catch (error) {
    console.error('Error fetching delivery staff:', error);
    res.status(500).json({ error: 'Failed to fetch delivery staff', status: 500 });
  }
};

/**
 * Create new delivery staff user
 * Body: full_name, email, password, phone
 */
const createDeliveryStaff = async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    // Validation
    if (!full_name || full_name.trim().length === 0) {
      return res.status(400).json({ error: 'Full name is required', status: 400 });
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email is required', status: 400 });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters', status: 400 });
    }

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: 'Valid phone number is required', status: 400 });
    }

    // Check email uniqueness
    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists', status: 400 });
    }

    const staff = await User.create({
      full_name: full_name.trim(),
      email: email.trim(),
      password,
      phone,
      role: 'delivery_staff',
      is_active: true
    });

    res.status(201).json({
      status: 201,
      message: 'Delivery staff created successfully',
      data: {
        staff: {
          id: staff.id,
          full_name: staff.full_name,
          email: staff.email,
          phone: staff.phone,
          role: staff.role,
          is_active: staff.is_active
        }
      }
    });
  } catch (error) {
    console.error('Error creating delivery staff:', error);
    res.status(500).json({ error: 'Failed to create delivery staff', status: 500 });
  }
};

/**
 * Update delivery staff
 * Body: full_name, phone, is_active
 */
const updateDeliveryStaff = async (req, res) => {
  try {
    const { staff_id } = req.params;
    const { full_name, phone, is_active } = req.body;

    const staff = await User.findByPk(staff_id);
    if (!staff || staff.role !== 'delivery_staff') {
      return res.status(404).json({ error: 'Delivery staff not found', status: 404 });
    }

    const updateData = {};
    if (full_name !== undefined) {
      if (!full_name || full_name.trim().length === 0) {
        return res.status(400).json({ error: 'Full name cannot be empty', status: 400 });
      }
      updateData.full_name = full_name.trim();
    }

    if (phone !== undefined) {
      if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
        return res.status(400).json({ error: 'Valid phone number is required', status: 400 });
      }
      updateData.phone = phone;
    }

    if (is_active !== undefined) {
      updateData.is_active = is_active === true || is_active === 'true';
    }

    await staff.update(updateData);

    res.json({
      status: 200,
      message: 'Delivery staff updated successfully',
      data: {
        staff: {
          id: staff.id,
          full_name: staff.full_name,
          email: staff.email,
          phone: staff.phone,
          is_active: staff.is_active
        }
      }
    });
  } catch (error) {
    console.error('Error updating delivery staff:', error);
    res.status(500).json({ error: 'Failed to update delivery staff', status: 500 });
  }
};

/**
 * Get settings (delivery fees, order settings, etc.)
 */
const getSettings = async (req, res) => {
  try {
    // For now, return hardcoded settings
    // In production, these would be stored in a Settings table
    const settings = {
      delivery_fees: {
        free_threshold: 300,
        under_100: 40,
        range_100_299: 30,
        over_300: 0
      },
      order_settings: {
        min_order_value: 20,
        max_items_per_order: 100,
        delivery_time_slots: [
          { id: 1, name: 'Morning (8AM - 12PM)', start: '08:00', end: '12:00' },
          { id: 2, name: 'Afternoon (12PM - 4PM)', start: '12:00', end: '16:00' },
          { id: 3, name: 'Evening (4PM - 8PM)', start: '16:00', end: '20:00' }
        ]
      },
      store_info: {
        name: 'Vikas Karyana Store',
        location: 'Panchkula, Haryana',
        phone: '+91 98765 43210',
        email: 'info@vikaskaryana.com',
        opening_time: '08:00',
        closing_time: '20:00'
      },
      payment_methods: ['upi', 'card', 'netbanking', 'cod']
    };

    res.json({
      status: 200,
      data: { settings }
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings', status: 500 });
  }
};

/**
 * Update settings
 * Body: settings object (partial update)
 */
const updateSettings = async (req, res) => {
  try {
    const { delivery_fees, order_settings, store_info } = req.body;

    // Validate inputs
    if (delivery_fees) {
      if (delivery_fees.free_threshold < 0 || delivery_fees.under_100 < 0) {
        return res.status(400).json({ error: 'Invalid delivery fee values', status: 400 });
      }
    }

    if (order_settings) {
      if (order_settings.min_order_value < 0) {
        return res.status(400).json({ error: 'Invalid minimum order value', status: 400 });
      }
    }

    // For now, just return the updated settings (in production, save to database)
    const updatedSettings = {
      delivery_fees: delivery_fees || {
        free_threshold: 300,
        under_100: 40,
        range_100_299: 30,
        over_300: 0
      },
      order_settings: order_settings || {
        min_order_value: 20,
        max_items_per_order: 100
      },
      store_info: store_info || {
        name: 'Vikas Karyana Store',
        location: 'Panchkula, Haryana'
      }
    };

    res.json({
      status: 200,
      message: 'Settings updated successfully',
      data: { settings: updatedSettings }
    });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings', status: 500 });
  }
};

module.exports = {
  getDeliveryStaff,
  createDeliveryStaff,
  updateDeliveryStaff,
  getSettings,
  updateSettings
};
