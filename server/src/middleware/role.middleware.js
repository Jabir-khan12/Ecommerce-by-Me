const ApiError = require('../utils/ApiError');

/**
 * Role-based access control middleware.
 * @param  {...string} roles - Allowed roles (e.g., 'admin', 'seller')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Not authorized');
    }

    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, `Role '${req.user.role}' is not authorized to access this resource`);
    }

    next();
  };
};

module.exports = { authorize };
