const express = require('express');
const {
  createEnquiry,
  getMyEnquiries,
  getEnquiries,
  updateEnquiry,
} = require('../controllers/enquiryController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', protect, createEnquiry);
router.get('/my', protect, getMyEnquiries);
router.get('/', protect, authorizeRoles('admin', 'staff'), getEnquiries);
router.patch('/:id', protect, authorizeRoles('admin', 'staff'), updateEnquiry);

module.exports = router;
