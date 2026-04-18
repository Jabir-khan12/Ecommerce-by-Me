const Joi = require('joi');

const createProduct = {
  body: Joi.object({
    name: Joi.string().max(200).required(),
    description: Joi.string().max(5000).required(),
    richDescription: Joi.string().allow('').optional(),
    price: Joi.number().min(0).required(),
    compareAtPrice: Joi.number().min(0).optional(),
    category: Joi.string().required(),
    brand: Joi.string().allow('').optional(),
    stock: Joi.number().min(0).required(),
    isFeatured: Joi.boolean().optional(),
    tags: Joi.alternatives().try(
      Joi.array().items(Joi.string()),
      Joi.string()
    ).optional(),
    variants: Joi.array().items(
      Joi.object({
        name: Joi.string().required(),
        options: Joi.array().items(
          Joi.object({
            value: Joi.string().required(),
            priceModifier: Joi.number().default(0),
            stock: Joi.number().min(0).default(0),
          })
        ),
      })
    ).optional(),
    specifications: Joi.object().pattern(Joi.string(), Joi.string()).optional(),
  }),
};

const updateProduct = {
  params: Joi.object({
    id: Joi.string().required(),
  }),
  body: Joi.object({
    name: Joi.string().max(200).optional(),
    description: Joi.string().max(5000).optional(),
    richDescription: Joi.string().allow('').optional(),
    price: Joi.number().min(0).optional(),
    compareAtPrice: Joi.number().min(0).optional(),
    category: Joi.string().optional(),
    brand: Joi.string().allow('').optional(),
    stock: Joi.number().min(0).optional(),
    isFeatured: Joi.boolean().optional(),
    isActive: Joi.boolean().optional(),
    tags: Joi.alternatives().try(
      Joi.array().items(Joi.string()),
      Joi.string()
    ).optional(),
    variants: Joi.array().items(
      Joi.object({
        name: Joi.string().required(),
        options: Joi.array().items(
          Joi.object({
            value: Joi.string().required(),
            priceModifier: Joi.number().default(0),
            stock: Joi.number().min(0).default(0),
          })
        ),
      })
    ).optional(),
    specifications: Joi.object().pattern(Joi.string(), Joi.string()).optional(),
  }),
};

module.exports = { createProduct, updateProduct };
