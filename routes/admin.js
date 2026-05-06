const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const adminProductController = require('../controllers/adminProductController');
const adminOrderController = require('../controllers/adminOrderController');
const adminSettingsController = require('../controllers/adminSettingsController');
const { verifyToken, isAdmin, isActive } = require('../middleware/auth');

// ===== AUTHENTICATION (Public) =====
router.post('/auth/login', authController.login);

// ===== AUTHENTICATION (Protected) =====
router.get('/auth/me', verifyToken, isActive, authController.getCurrentUser);
router.post('/auth/logout', verifyToken, authController.logout);

// ===== PRODUCTS (Protected - Admin only) =====
router.get('/products', verifyToken, isAdmin, isActive, adminProductController.getAllProducts);
router.post('/products', verifyToken, isAdmin, isActive, adminProductController.createProduct);
router.put('/products/:id', verifyToken, isAdmin, isActive, adminProductController.updateProduct);
router.delete('/products/:id', verifyToken, isAdmin, isActive, adminProductController.deleteProduct);
router.get('/products/stats', verifyToken, isAdmin, isActive, adminProductController.getProductStats);

// ===== ORDERS (Protected - Admin only) =====
router.get('/orders', verifyToken, isAdmin, isActive, adminOrderController.getAllOrders);
router.get('/orders/:order_id', verifyToken, isAdmin, isActive, adminOrderController.getOrderDetail);
router.put('/orders/:order_id/status', verifyToken, isAdmin, isActive, adminOrderController.updateOrderStatus);
router.put('/orders/:order_id/assign-staff', verifyToken, isAdmin, isActive, adminOrderController.assignDeliveryStaff);
router.get('/orders/stats', verifyToken, isAdmin, isActive, adminOrderController.getOrderStats);

// ===== SETTINGS (Protected - Admin only) =====
router.get('/delivery-staff', verifyToken, isAdmin, isActive, adminSettingsController.getDeliveryStaff);
router.post('/delivery-staff', verifyToken, isAdmin, isActive, adminSettingsController.createDeliveryStaff);
router.put('/delivery-staff/:staff_id', verifyToken, isAdmin, isActive, adminSettingsController.updateDeliveryStaff);
router.get('/settings', verifyToken, isAdmin, isActive, adminSettingsController.getSettings);
router.put('/settings', verifyToken, isAdmin, isActive, adminSettingsController.updateSettings);

module.exports = router;
