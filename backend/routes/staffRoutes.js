const express = require('express');
const {
  getStaffDashboard,
  updateAssignedOrderStatus,
  respondToAssignedEnquiry,
} = require('../controllers/staffController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('staff', 'admin'));

router.get('/dashboard', getStaffDashboard);
router.put('/orders/:orderId/status', updateAssignedOrderStatus);
router.put('/enquiries/:enquiryId/respond', respondToAssignedEnquiry);

module.exports = router;
