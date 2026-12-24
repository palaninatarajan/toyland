// Currency configuration and formatting helper using Intl.NumberFormat.
// All product prices in toysData.js are stored in INR (base currency).
// Fixed demonstration exchange rates:
// 1 INR = ₹1 | 1 USD = ₹90 | 1 EUR = ₹105

export const CURRENCIES = {
  INR: {
    code: 'INR',
    label: 'INR (₹)',
    locale: 'en-IN',
    rateFromINR: 1,
  },
  USD: {
    code: 'USD',
    label: 'USD ($)',
    locale: 'en-US',
    rateFromINR: 1 / 90,
  },
  EUR: {
    code: 'EUR',
    label: 'EUR (€)',
    locale: 'en-IE',
    rateFromINR: 1 / 105,
  },
};

/**
 * Converts an INR amount to the selected currency and formats it with Intl.NumberFormat.
 * @param {number} amountInINR - Original price in Indian Rupees
 * @param {string} currencyCode - 'INR' | 'USD' | 'EUR'
 * @returns {string} Formatted currency string
 */
export function formatPrice(amountInINR, currencyCode = 'INR') {
  const config = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const convertedAmount = amountInINR * config.rateFromINR;

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: config.code === 'INR' ? 0 : 2,
    maximumFractionDigits: config.code === 'INR' ? 0 : 2,
  }).format(convertedAmount);
}
