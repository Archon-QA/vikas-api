const { Order } = require('../models');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'test_key_id',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_key_secret'
});

/**
 * Create Razorpay order
 * Body: order_id, total_amount
 * Response: razorpay_order_id
 */
const createPayment = async (req, res) => {
  try {
    const { order_id, total_amount } = req.body;

    if (!order_id || !total_amount) {
      return res.status(400).json({ error: 'Missing order_id or total_amount', status: 400 });
    }

    // Verify order exists
    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found', status: 404 });
    }

    // Validate amount
    if (parseFloat(total_amount) !== parseFloat(order.total_amount)) {
      return res.status(400).json({ error: 'Amount mismatch', status: 400 });
    }

    // Create Razorpay order
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(parseFloat(total_amount) * 100), // Convert to paise
      currency: 'INR',
      receipt: order.order_ref,
      notes: {
        order_id: order.id,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone
      }
    });

    res.json({
      status: 200,
      data: {
        razorpay_order_id: razorpayOrder.id,
        order_id: order.id,
        order_ref: order.order_ref,
        amount: total_amount,
        currency: 'INR',
        customer_name: order.customer_name,
        customer_email: order.customer_email,
        customer_phone: order.customer_phone,
        razorpay_key_id: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ error: 'Failed to create payment', status: 500 });
  }
};

/**
 * Verify Razorpay payment signature
 * Body: razorpay_order_id, razorpay_payment_id, razorpay_signature
 */
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment details', status: 400 });
    }

    // Verify signature using crypto
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'test_key_secret')
      .update(body.toString())
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ error: 'Invalid payment signature', status: 400 });
    }

    // Find and update order
    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found', status: 404 });
    }

    // Update order with payment info
    await order.update({
      payment_status: 'completed',
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      status: 'confirmed'
    });

    res.json({
      status: 200,
      message: 'Payment verified successfully',
      data: {
        order_ref: order.order_ref,
        payment_status: 'completed',
        status: 'confirmed'
      }
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ error: 'Failed to verify payment', status: 500 });
  }
};

/**
 * Handle COD (Cash on Delivery) orders
 * Body: order_id
 */
const initiateCOD = async (req, res) => {
  try {
    const { order_id } = req.body;

    if (!order_id) {
      return res.status(400).json({ error: 'Missing order_id', status: 400 });
    }

    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found', status: 404 });
    }

    // Update order for COD
    await order.update({
      payment_status: 'pending',
      payment_method: 'cod',
      status: 'confirmed'
    });

    res.json({
      status: 200,
      message: 'Order confirmed for COD',
      data: {
        order_ref: order.order_ref,
        payment_method: 'cod',
        status: 'confirmed'
      }
    });
  } catch (error) {
    console.error('Error initiating COD:', error);
    res.status(500).json({ error: 'Failed to initiate COD', status: 500 });
  }
};

module.exports = {
  createPayment,
  verifyPayment,
  initiateCOD
};
