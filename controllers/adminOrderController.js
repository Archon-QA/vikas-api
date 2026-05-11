const { Order, User } = require('../models');
const { Op } = require('sequelize');
const { sendOrderStatusSMS, sendFeedbackRequestSMS } = require('../services/smsService');

/**
 * Get all orders (admin view with filters)
 * Query params: status, payment_status, date_from, date_to, limit, offset
 */
const getAllOrders = async (req, res) => {
  try {
    const { status, payment_status, date_from, date_to, limit = 20, offset = 0 } = req.query;

    const where = {};
    if (status) where.status = status;
    if (payment_status) where.payment_status = payment_status;

    if (date_from || date_to) {
      where.created_at = {};
      if (date_from) where.created_at[Op.gte] = new Date(date_from);
      if (date_to) {
        const endDate = new Date(date_to);
        endDate.setHours(23, 59, 59, 999);
        where.created_at[Op.lte] = endDate;
      }
    }

    const orders = await Order.findAndCountAll({
      where,
      include: [
        { model: User, as: 'delivery_staff', attributes: ['id', 'full_name', 'phone'] }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['created_at', 'DESC']],
      attributes: [
        'id', 'order_ref', 'customer_name', 'customer_phone', 'customer_email',
        'delivery_address', 'subtotal', 'delivery_fee', 'total_amount',
        'status', 'payment_status', 'payment_method', 'delivery_date',
        'preferred_delivery_time', 'delivery_staff_id', 'created_at', 'updated_at'
      ]
    });

    res.json({
      status: 200,
      data: {
        orders: orders.rows,
        total: orders.count,
        limit: parseInt(limit),
        offset: parseInt(offset)
      }
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders', status: 500 });
  }
};

/**
 * Get single order with full details
 */
const getOrderDetail = async (req, res) => {
  try {
    const { order_id } = req.params;

    const order = await Order.findByPk(order_id, {
      include: [
        { model: User, as: 'delivery_staff', attributes: ['id', 'full_name', 'phone', 'role'] }
      ],
      attributes: [
        'id', 'order_ref', 'customer_name', 'customer_phone', 'customer_email',
        'delivery_address', 'order_items', 'subtotal', 'delivery_fee', 'total_amount',
        'status', 'payment_status', 'payment_method', 'razorpay_order_id',
        'razorpay_payment_id', 'delivery_date', 'preferred_delivery_time',
        'delivery_staff_id', 'notes', 'created_at', 'updated_at'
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

/**
 * Update order status
 * Body: status (pending, confirmed, out_for_delivery, delivered, cancelled)
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { order_id } = req.params;
    const { status, delivery_staff_id, delivery_date, notes } = req.body;

    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found', status: 404 });
    }

    // Validate status transition
    const validStatuses = ['pending', 'confirmed', 'out_for_delivery', 'delivered', 'cancelled'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status', status: 400 });
    }

    // Validate delivery staff if assigned
    if (delivery_staff_id) {
      const staff = await User.findOne({
        where: { id: delivery_staff_id, role: 'delivery_staff' }
      });
      if (!staff) {
        return res.status(404).json({ error: 'Delivery staff not found', status: 404 });
      }
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (delivery_staff_id) updateData.delivery_staff_id = delivery_staff_id;
    if (delivery_date) updateData.delivery_date = delivery_date;
    if (notes) updateData.notes = notes;

    await order.update(updateData);

    const updatedOrder = await Order.findByPk(order_id, {
      include: [
        { model: User, as: 'delivery_staff', attributes: ['id', 'full_name', 'phone'] }
      ]
    });

    // Send status update SMS asynchronously
    if (status && updatedOrder.customer_phone) {
      sendOrderStatusSMS(updatedOrder.customer_phone, updatedOrder.order_ref, status).catch(err => {
        console.error('Failed to send status SMS:', err);
      });

      // Send feedback request SMS if order is delivered
      if (status === 'delivered') {
        setTimeout(() => {
          sendFeedbackRequestSMS(updatedOrder.customer_phone, updatedOrder.order_ref).catch(err => {
            console.error('Failed to send feedback SMS:', err);
          });
        }, 5000); // Send after 5 seconds
      }
    }

    res.json({
      status: 200,
      message: 'Order updated successfully',
      data: { order: updatedOrder }
    });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order', status: 500 });
  }
};

/**
 * Assign delivery staff to order
 * Body: delivery_staff_id
 */
const assignDeliveryStaff = async (req, res) => {
  try {
    const { order_id } = req.params;
    const { delivery_staff_id } = req.body;

    if (!delivery_staff_id) {
      return res.status(400).json({ error: 'Delivery staff ID is required', status: 400 });
    }

    const order = await Order.findByPk(order_id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found', status: 404 });
    }

    const staff = await User.findOne({
      where: { id: delivery_staff_id, role: 'delivery_staff', is_active: true }
    });
    if (!staff) {
      return res.status(404).json({ error: 'Delivery staff not found', status: 404 });
    }

    await order.update({ delivery_staff_id });

    const updatedOrder = await Order.findByPk(order_id, {
      include: [
        { model: User, as: 'delivery_staff', attributes: ['id', 'full_name', 'phone'] }
      ]
    });

    res.json({
      status: 200,
      message: 'Delivery staff assigned successfully',
      data: { order: updatedOrder }
    });
  } catch (error) {
    console.error('Error assigning delivery staff:', error);
    res.status(500).json({ error: 'Failed to assign delivery staff', status: 500 });
  }
};

/**
 * Get order statistics (daily, by status, etc.)
 */
const getOrderStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalOrders = await Order.count();
    const todayOrders = await Order.count({
      where: { created_at: { [Op.gte]: today } }
    });
    const pendingOrders = await Order.count({ where: { status: 'pending' } });
    const confirmedOrders = await Order.count({ where: { status: 'confirmed' } });
    const deliveredOrders = await Order.count({ where: { status: 'delivered' } });
    const paidOrders = await Order.count({ where: { payment_status: 'completed' } });

    // Revenue calculation
    const revenue = await Order.sum('total_amount', {
      where: { status: 'delivered' }
    });
    const todayRevenue = await Order.sum('total_amount', {
      where: { status: 'delivered', created_at: { [Op.gte]: today } }
    });

    // Recent orders
    const recentOrders = await Order.findAll({
      limit: 5,
      order: [['created_at', 'DESC']],
      attributes: ['id', 'order_ref', 'customer_name', 'total_amount', 'status', 'created_at']
    });

    res.json({
      status: 200,
      data: {
        total_orders: totalOrders,
        today_orders: todayOrders,
        pending: pendingOrders,
        confirmed: confirmedOrders,
        delivered: deliveredOrders,
        paid: paidOrders,
        total_revenue: revenue || 0,
        today_revenue: todayRevenue || 0,
        recent_orders: recentOrders
      }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    res.status(500).json({ error: 'Failed to get order statistics', status: 500 });
  }
};

module.exports = {
  getAllOrders,
  getOrderDetail,
  updateOrderStatus,
  assignDeliveryStaff,
  getOrderStats
};
