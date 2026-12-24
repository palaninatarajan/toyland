const Order = require('../models/Order');
const Product = require('../models/Product');
const generateOrderId = require('../utils/generateOrderId');

// Fixed demonstration exchange rates relative to INR
const EXCHANGE_RATES = {
  INR: 1,
  USD: 1 / 90,
  EUR: 1 / 105,
};

/**
 * @desc    Place a new order (validates prices & stock on the server)
 * @route   POST /api/orders
 * @access  Private (Customer, Staff, Admin)
 */
const placeOrder = async (req, res, next) => {
  try {
    const { items, currency = 'INR', shippingAddress } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      res.status(400);
      throw new Error('Order must contain at least one item');
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.address) {
      res.status(400);
      throw new Error('Complete shipping address is required');
    }

    let totalINR = 0;
    const verifiedItems = [];

    // Validate each item against database prices and stock
    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        { _id: item.productId, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!product) {
        res.status(400);
        throw new Error(`Product unavailable or insufficient stock for ID: ${item.productId}`);
      }

      totalINR += product.priceINR * item.quantity;
      verifiedItems.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        priceINR: product.priceINR,
      });
    }

    const selectedCurrency = EXCHANGE_RATES[currency] ? currency : 'INR';
    const order = await Order.create({
      orderId: generateOrderId(),
      userId: req.user._id,
      items: verifiedItems,
      totalINR,
      currency: selectedCurrency,
      exchangeRate: EXCHANGE_RATES[selectedCurrency],
      shippingAddress,
    });

    res.status(201).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged-in customer's own orders
 * @route   GET /api/orders/my
 * @access  Private
 */
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get orders (Admin sees all; Staff sees assigned orders)
 * @route   GET /api/orders
 * @access  Admin, Staff
 */
const getAllOrders = async (req, res, next) => {
  try {
    const filter = req.user.role === 'staff' ? { assignedStaff: req.user._id } : {};
    const orders = await Order.find(filter)
      .populate('userId', 'name email')
      .populate('assignedStaff', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Assign an order to a staff member
 * @route   PATCH /api/orders/:id/assign
 * @access  Admin
 */
const assignOrderToStaff = async (req, res, next) => {
  try {
    const { staffId } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { assignedStaff: staffId },
      { new: true }
    );

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status (and optional internal notes)
 * @route   PATCH /api/orders/:id/status
 * @access  Admin, Staff (assigned only)
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, internalNotes } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    if (
      req.user.role === 'staff' &&
      String(order.assignedStaff) !== String(req.user._id)
    ) {
      res.status(403);
      throw new Error('You can only update orders assigned to you');
    }

    if (status) order.status = status;
    if (internalNotes !== undefined) order.internalNotes = internalNotes;
    await order.save();

    res.status(200).json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  placeOrder,
  getMyOrders,
  getAllOrders,
  assignOrderToStaff,
  updateOrderStatus,
};
