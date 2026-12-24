const express = require('express');
const {
  placeOrder,
  getMyOrders,
  getAllOrders,
  assignOrderToStaff,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', protect, placeOrder);
router.get('/my', protect, getMyOrders);
router.get('/', protect, authorizeRoles('admin', 'staff'), getAllOrders);
router.patch('/:id/assign', protect, authorizeRoles('admin'), assignOrderToStaff);
router.patch('/:id/status', protect, authorizeRoles('admin', 'staff'), updateOrderStatus);

module.exports = router;
