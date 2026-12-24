/**
 * Generates a unique human-readable ToyLand Order ID (e.g. TL-10482).
 */
const generateOrderId = () => {
  const randomDigits = Math.floor(10000 + Math.random() * 90000);
  return `TL-${randomDigits}`;
};

module.exports = generateOrderId;
