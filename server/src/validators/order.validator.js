const Joi = require('joi');

const createOrder = {
  body: Joi.object({
    shippingAddress: Joi.object({
      fullName: Joi.string().required(),
      phone: Joi.string().required(),
      address: Joi.string().required(),
      city: Joi.string().required(),
      state: Joi.string().required(),
      postalCode: Joi.string().required(),
      country: Joi.string().required(),
    }).required(),
    paymentMethod: Joi.string().valid('stripe', 'easypaisa', 'jazzcash', 'cod').required(),
    currency: Joi.string().valid('USD', 'PKR').required(),
    couponCode: Joi.string().allow('', null).optional(),
  }),
};

const updateOrderStatus = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
  body: Joi.object({
    orderStatus: Joi.string()
      .valid('confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')
      .required(),
    trackingNumber: Joi.string().allow('').optional(),
    carrier: Joi.string().allow('').optional(),
    note: Joi.string().allow('').optional(),
  }),
};

module.exports = { createOrder, updateOrderStatus };
