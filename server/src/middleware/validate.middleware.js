const ApiError = require('../utils/ApiError');

/**
 * Factory that creates a validation middleware from a Joi schema.
 * @param {Object} schema - Joi schema object with optional body, params, query keys
 */
const validate = (schema) => {
  return (req, res, next) => {
    const validationErrors = [];

    ['body', 'params', 'query'].forEach((key) => {
      if (schema[key]) {
        const { error, value } = schema[key].validate(req[key], {
          abortEarly: false,
          stripUnknown: true,
        });

        if (error) {
          error.details.forEach((detail) => {
            validationErrors.push(detail.message);
          });
        } else {
          req[key] = value; // Replace with sanitized values
        }
      }
    });

    if (validationErrors.length > 0) {
      throw new ApiError(400, validationErrors.join(', '));
    }

    next();
  };
};

module.exports = { validate };
