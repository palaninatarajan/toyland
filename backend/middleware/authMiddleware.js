const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Parse cookies from req.headers.cookie without external dependencies.
 */
const parseCookies = (cookieHeader = '') => {
  const cookies = {};
  if (!cookieHeader) return cookies;
  cookieHeader.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx > -1) {
      const key = pair.slice(0, idx).trim();
      const val = decodeURIComponent(pair.slice(idx + 1).trim());
      cookies[key] = val;
    }
  });
  return cookies;
};

/**
 * Protect Middleware
 * Verifies JWT from HTTP-only cookie ('token') or Authorization Bearer header,
 * and attaches the authenticated user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    let token = null;

    const cookies = parseCookies(req.headers.cookie);
    if (cookies.token) {
      token = cookies.token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401);
      throw new Error('Not authorized, no token provided');
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      res.status(401);
      throw new Error('Not authorized, user not found');
    }

    if (user.status !== 'active') {
      res.status(403);
      throw new Error('Account is deactivated. Please contact support.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (res.statusCode === 200) res.status(401);
    next(error);
  }
};

module.exports = { protect };
