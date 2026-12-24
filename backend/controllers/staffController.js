const StaffAssignment = require('../models/StaffAssignment');
const Order = require('../models/Order');
const Enquiry = require('../models/Enquiry');

/**
 * @desc    Get staff dashboard overview & assigned tasks
 * @route   GET /api/staff/dashboard
 * @access  Private (staff, admin)
 */
const getStaffDashboard = async (req, res, next) => {
  try {
    const assignments = await StaffAssignment.find({ staff: req.user._id })
      .populate({
        path: 'order',
        populate: { path: 'user', select: 'name email phone' },
      })
      .populate('enquiry')
      .sort({ createdAt: -1 });

    const assignedOrders = assignments.filter((a) => a.taskType === 'order_fulfillment' && a.order);
    const assignedEnquiries = assignments.filter((a) => a.taskType === 'enquiry_response' && a.enquiry);

    res.status(200).json({
      success: true,
      stats: {
        totalAssigned: assignments.length,
        pendingOrders: assignedOrders.filter((a) => a.status !== 'completed').length,
        pendingEnquiries: assignedEnquiries.filter((a) => a.status !== 'completed').length,
        completedTasks: assignments.filter((a) => a.status === 'completed').length,
      },
      assignedOrders,
      assignedEnquiries,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update assigned order processing/packing/shipping status
 * @route   PUT /api/staff/orders/:orderId/status
 * @access  Private (staff, admin)
 */
const updateAssignedOrderStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { status, notes } = req.body;

    const assignment = await StaffAssignment.findOne({
      staff: req.user._id,
      order: orderId,
    });

    if (!assignment && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You are not assigned to this order');
    }

    const order = await Order.findById(orderId);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (status) {
      order.status = status;
      await order.save();
    }

    if (assignment) {
      assignment.status = status === 'Delivered' ? 'completed' : 'in_progress';
      if (notes !== undefined) assignment.notes = notes;
      await assignment.save();
    }

    res.status(200).json({
      success: true,
      order,
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Respond to an assigned enquiry
 * @route   PUT /api/staff/enquiries/:enquiryId/respond
 * @access  Private (staff, admin)
 */
const respondToAssignedEnquiry = async (req, res, next) => {
  try {
    const { enquiryId } = req.params;
    const { response, status } = req.body;

    const assignment = await StaffAssignment.findOne({
      staff: req.user._id,
      enquiry: enquiryId,
    });

    if (!assignment && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('You are not assigned to this enquiry');
    }

    const enquiry = await Enquiry.findById(enquiryId);
    if (!enquiry) {
      res.status(404);
      throw new Error('Enquiry not found');
    }

    if (response) enquiry.adminReply = response;
    enquiry.status = status || 'Resolved';
    await enquiry.save();

    if (assignment) {
      assignment.status = 'completed';
      if (response) assignment.notes = response;
      await assignment.save();
    }

    res.status(200).json({
      success: true,
      enquiry,
      assignment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStaffDashboard,
  updateAssignedOrderStatus,
  respondToAssignedEnquiry,
};
