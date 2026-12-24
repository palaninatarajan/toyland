const mongoose = require('mongoose');

/**
 * Product Schema
 * Stores authoritative product prices in INR.
 */
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
    },
    priceINR: {
      type: Number,
      required: [true, 'Product price in INR is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,
      default: '/images/teddy-bear.jpg',
    },
    stock: {
      type: Number,
      required: true,
      default: 20,
      min: [0, 'Stock cannot be negative'],
    },
    category: {
      type: String,
      default: 'Toys',
      trim: true,
    },
    badge: {
      type: String,
      default: 'Popular',
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
