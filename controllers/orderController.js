const { Order, Product } = require('../models');
const { sendOrderConfirmationSMS } = require('../services/smsService');

/**
 * Validation helpers
 */
const validatePhone = (phone) => {
  const cleaned = phone.replace(/\s+/g, '').replace(/^\+91/, '');
  return /^\d{10}$/.test(cleaned);
};
const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/**
 * Calculate delivery fee based on subtotal
 */
const calculateDeliveryFee = (subtotal) => {
  if (subtotal >= 300) return 0;
  if (subtotal >= 100) return 30;
  return 40;
};

/**
 * Submit new order
 * Body: customer_name, customer_phone, customer_email, delivery_address, order_items (array of {id, qty})
 */
const submitOrder = async (req, res) => {
  try {
    const { customer_name, customer_phone, customer_email, delivery_address, order_items } = req.body;

    // Validate input
    if (!customer_name || customer_name.trim().length < 3) {
      return res.status(400).json({ error: 'Name must be at least 3 characters', status: 400 });
    }

    if (!validatePhone(customer_phone)) {
      return res.status(400).json({ error: 'Invalid phone number format', status: 400 });
    }

    if (customer_email && !validateEmail(customer_email)) {
      return res.status(400).json({ error: 'Invalid email format', status: 400 });
    }

    if (!delivery_address || delivery_address.trim().length < 10) {
      return res.status(400).json({ error: 'Address must be at least 10 characters', status: 400 });
    }

    if (!Array.isArray(order_items) || order_items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item', status: 400 });
    }

    // Fetch products and calculate subtotal
    const productIds = order_items.map(item => item.id);
    const products = await Product.findAll({
      where: { id: productIds, is_active: true },
      attributes: ['id', 'name', 'price', 'weight', 'stock_qty']
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ error: 'One or more products not found', status: 400 });
    }

    // Build order items with details
    let subtotal = 0;
    const orderItemsData = [];

    for (const orderItem of order_items) {
      const product = products.find(p => p.id === orderItem.id);
      const qty = parseInt(orderItem.qty) || 1;

      if (qty < 1) {
        return res.status(400).json({ error: 'Invalid quantity', status: 400 });
      }

      // Check stock
      if (product.stock_qty < qty) {
        return res.status(400).json({ 
          error: `${product.name} has only ${product.stock_qty} items available`, 
          status: 400 
        });
      }

      const itemTotal = product.price * qty;
      subtotal += itemTotal;

      orderItemsData.push({
        id: product.id,
        name: product.name,
        price: product.price,
        weight: product.weight,
        qty: qty,
        item_total: itemTotal
      });
    }

    // Validate minimum order
    if (subtotal < 20) {
      return res.status(400).json({ error: 'Minimum order amount is ₹20', status: 400 });
    }

    // Calculate delivery fee
    const delivery_fee = calculateDeliveryFee(subtotal);
    const total_amount = subtotal + delivery_fee;

    // Generate unique order reference
    const order_ref = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Create order
    const order = await Order.create({
      order_ref,
      customer_name: customer_name.trim(),
      customer_phone,
      customer_email: customer_email.trim(),
      delivery_address: delivery_address.trim(),
      order_items: orderItemsData,
      subtotal: parseFloat(subtotal.toFixed(2)),
      delivery_fee: parseFloat(delivery_fee.toFixed(2)),
      total_amount: parseFloat(total_amount.toFixed(2)),
      status: 'pending',
      payment_status: 'pending'
    });

    res.status(201).json({
      status: 201,
      message: 'Order created successfully',
      data: {
        order_id: order.id,
        order_ref: order.order_ref,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        delivery_address: order.delivery_address,
        order_items: order.order_items,
        subtotal: order.subtotal,
        delivery_fee: order.delivery_fee,
        total_amount: order.total_amount,
        status: order.status,
        created_at: order.created_at
      }
    });

    // Send confirmation SMS asynchronously (don't wait for it)
    sendOrderConfirmationSMS(order.customer_phone, order.order_ref, order.total_amount).catch(err => {
      console.error('Failed to send SMS:', err);
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Failed to create order', status: 500 });
  }
};

/**
 * Get order by reference (customer view)
 */
const getOrderByRef = async (req, res) => {
  try {
    const { order_ref } = req.params;

    const order = await Order.findOne({
      where: { order_ref },
      attributes: [
        'id', 'order_ref', 'customer_name', 'customer_phone', 
        'delivery_address', 'order_items', 'subtotal', 'delivery_fee', 
        'total_amount', 'status', 'payment_status', 'preferred_delivery_time',
        'delivery_date', 'created_at', 'updated_at'
      ]
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found', status: 404 });
    }

    res.json({
      status: 200,
      data: { order }
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Failed to fetch order', status: 500 });
  }
};

module.exports = {
  submitOrder,
  getOrderByRef
};
