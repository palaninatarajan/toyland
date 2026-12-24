const express = require('express');
const {
  getDashboardStats,
  getUsers,
  createStaff,
  updateUserStatus,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes in this file require Admin access
router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.post('/staff', createStaff);
router.patch('/users/:id/status', updateUserStatus);

module.exports = router;
