const Contact = require('../models/Contact');

const generateRef = () => `MSG-${Math.floor(10000 + Math.random() * 90000)}`;

/**
 * @desc    Submit a public contact form message
 * @route   POST /api/contact
 * @access  Public
 */
const submitContact = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('Name, email, subject, and message are required');
    }

    const contact = await Contact.create({
      referenceId: generateRef(),
      name,
      email,
      subject,
      message,
    });

    res.status(201).json({ success: true, contact });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all contact messages
 * @route   GET /api/contact
 * @access  Admin, Staff
 */
const getContacts = async (req, res, next) => {
  try {
    const contacts = await Contact.find()
      .populate('assignedStaff', 'name email')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: contacts.length, contacts });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update contact message status or response
 * @route   PATCH /api/contact/:id
 * @access  Admin, Staff
 */
const updateContact = async (req, res, next) => {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) {
      res.status(404);
      throw new Error('Contact message not found');
    }

    const { status, response, assignedStaff } = req.body;
    if (status) contact.status = status;
    if (response !== undefined) contact.response = response;
    if (assignedStaff !== undefined && req.user.role === 'admin') {
      contact.assignedStaff = assignedStaff;
    }

    await contact.save();
    res.status(200).json({ success: true, contact });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitContact, getContacts, updateContact };
