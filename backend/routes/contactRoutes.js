const express = require('express');
const {
  submitContact,
  getContacts,
  updateContact,
} = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', submitContact);
router.get('/', protect, authorizeRoles('admin', 'staff'), getContacts);
router.patch('/:id', protect, authorizeRoles('admin', 'staff'), updateContact);

module.exports = router;
