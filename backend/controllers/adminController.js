const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Order = require('../models/Order');

/**
 * @desc    Get Admin Dashboard statistics
 * @route   GET /api/admin/dashboard
 * @access  Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalOrders, totalCustomers, totalStaff, revenueAgg, recentOrders] =
      await Promise.all([
        Order.countDocuments(),
        User.countDocuments({ role: 'customer' }),
        User.countDocuments({ role: 'staff' }),
        Order.aggregate([
          { $match: { status: { $ne: 'cancelled' } } },
          { $group: { _id: null, totalRevenueINR: { $sum: '$totalINR' } } },
        ]),
        Order.find()
          .populate('userId', 'name email')
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

    const totalRevenueINR =
      revenueAgg.length > 0 ? revenueAgg[0].totalRevenueINR : 0;

    res.status(200).json({
      success: true,
      stats: {
        totalOrders,
        totalRevenueINR,
        totalCustomers,
        totalStaff,
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (Admin & Staff & Customers)
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new Staff account
 * @route   POST /api/admin/staff
 * @access  Admin
 */
const createStaff = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      res.status(409);
      throw new Error('An account with this email already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const staff = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'staff',
    });

    res.status(201).json({
      success: true,
      staff: {
        id: staff._id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        status: staff.status,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Activate or deactivate a user account
 * @route   PATCH /api/admin/users/:id/status
 * @access  Admin
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive'].includes(status)) {
      res.status(400);
      throw new Error("Status must be 'active' or 'inactive'");
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  createStaff,
  updateUserStatus,
};
