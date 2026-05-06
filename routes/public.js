const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');

// ===== PRODUCTS =====

/**
 * GET /api/products
 * Get all products with optional filters
 * Query params: category_id, is_featured, limit, offset
 */
router.get('/products', productController.getProducts);

/**
 * GET /api/products/:id
 * Get single product by ID
 */
router.get('/products/:id', productController.getProductById);

/**
 * GET /api/categories
 * Get all categories
 */
router.get('/categories', productController.getCategories);

// ===== ORDERS =====

/**
 * POST /api/orders
 * Submit new order
 * Body: customer_name, customer_phone, customer_email, delivery_address, order_items
 */
router.post('/orders', orderController.submitOrder);

/**
 * GET /api/orders/:order_ref
 * Get order by reference (customer view)
 */
router.get('/orders/:order_ref', orderController.getOrderByRef);

// ===== PAYMENTS =====

/**
 * POST /api/payments/create
 * Create Razorpay order
 * Body: order_id, total_amount
 */
router.post('/payments/create', paymentController.createPayment);

/**
 * POST /api/payments/verify
 * Verify Razorpay payment signature
 * Body: razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id
 */
router.post('/payments/verify', paymentController.verifyPayment);

/**
 * POST /api/payments/cod
 * Handle COD (Cash on Delivery) orders
 * Body: order_id
 */
router.post('/payments/cod', paymentController.initiateCOD);

module.exports = router;
