const Enquiry = require('../models/Enquiry');

const generateRef = () => `ENQ-${Math.floor(10000 + Math.random() * 90000)}`;

/**
 * @desc    Submit a new customer enquiry
 * @route   POST /api/enquiries
 * @access  Private
 */
const createEnquiry = async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) {
      res.status(400);
      throw new Error('Subject and message are required');
    }

    const enquiry = await Enquiry.create({
      referenceId: generateRef(),
      userId: req.user._id,
      subject,
      message,
    });

    res.status(201).json({ success: true, enquiry });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in customer's own enquiries
 * @route   GET /api/enquiries/my
 * @access  Private
 */
const getMyEnquiries = async (req, res, next) => {
  try {
    const enquiries = await Enquiry.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: enquiries.length, enquiries });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get enquiries (Admin sees all; Staff sees assigned)
 * @route   GET /api/enquiries
 * @access  Admin, Staff
 */
const getEnquiries = async (req, res, next) => {
  try {
    // Staff see enquiries assigned to them OR unassigned enquiries so new enquiries are visible
    const filter =
      req.user.role === 'staff'
        ? { $or: [{ assignedStaff: req.user._id }, { assignedStaff: null }] }
        : {};
    const enquiries = await Enquiry.find(filter)
      .populate('userId', 'name email')
      .populate('assignedStaff', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: enquiries.length, enquiries });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update enquiry status, response, internalNotes, or assignedStaff
 * @route   PATCH /api/enquiries/:id
 * @access  Admin, Staff
 */
const updateEnquiry = async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      res.status(404);
      throw new Error('Enquiry not found');
    }

    const { status, response, internalNotes, assignedStaff } = req.body;
    if (status) enquiry.status = status;
    if (response !== undefined) enquiry.response = response;
    if (internalNotes !== undefined) enquiry.internalNotes = internalNotes;
    if (assignedStaff !== undefined && req.user.role === 'admin') {
      enquiry.assignedStaff = assignedStaff;
    }

    await enquiry.save();
    res.status(200).json({ success: true, enquiry });
  } catch (error) {
    next(error);
  }
};

module.exports = { createEnquiry, getMyEnquiries, getEnquiries, updateEnquiry };
