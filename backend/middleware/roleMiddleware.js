/**
 * Role-Based Authorization Middleware
 * Usage: authorizeRoles('admin', 'staff')
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(`Access denied. Required role: ${roles.join(' or ')}`)
      );
    }
    next();
  };
};

module.exports = { authorizeRoles };
