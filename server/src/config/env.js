const Joi = require('joi');
require('dotenv').config();

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(5000),
  CLIENT_URL: Joi.string().required(),
  MONGO_URI: Joi.string().required(),
  JWT_ACCESS_SECRET: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_ACCESS_EXPIRE: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRE: Joi.string().default('7d'),
  CLOUDINARY_CLOUD_NAME: Joi.string().required(),
  CLOUDINARY_API_KEY: Joi.string().required(),
  CLOUDINARY_API_SECRET: Joi.string().required(),
  STRIPE_SECRET_KEY: Joi.string().required(),
  STRIPE_WEBHOOK_SECRET: Joi.string().required(),
  STRIPE_PUBLISHABLE_KEY: Joi.string().required(),
  JAZZCASH_MERCHANT_ID: Joi.string().required(),
  JAZZCASH_PASSWORD: Joi.string().required(),
  JAZZCASH_INTEGRITY_SALT: Joi.string().required(),
  JAZZCASH_ENDPOINT: Joi.string().required(),
  EASYPAISA_STORE_ID: Joi.string().required(),
  EASYPAISA_CREDENTIALS: Joi.string().required(),
  EASYPAISA_ENDPOINT: Joi.string().required(),
  SMTP_HOST: Joi.string().required(),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().required(),
  SMTP_PASS: Joi.string().required(),
  EMAIL_FROM: Joi.string().required(),
  GOOGLE_CLIENT_ID: Joi.string().required(),
  GOOGLE_CLIENT_SECRET: Joi.string().required(),
}).unknown(true);

const { error, value: envVars } = envSchema.validate(process.env, {
  abortEarly: false,
  allowUnknown: true,
});

if (error) {
  const missing = error.details.map((d) => d.message).join('\n');
  console.error(`❌ Environment validation error:\n${missing}`);
  // Don't crash in development if some vars are missing — just warn
  if (process.env.NODE_ENV === 'production') {
    process.exit(1);
  }
}

module.exports = {
  NODE_ENV: envVars.NODE_ENV || 'development',
  PORT: envVars.PORT || 5000,
  CLIENT_URL: envVars.CLIENT_URL || 'http://localhost:5173',
  MONGO_URI: envVars.MONGO_URI,
  JWT_ACCESS_SECRET: envVars.JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET: envVars.JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRE: envVars.JWT_ACCESS_EXPIRE || '15m',
  JWT_REFRESH_EXPIRE: envVars.JWT_REFRESH_EXPIRE || '7d',
  CLOUDINARY_CLOUD_NAME: envVars.CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY: envVars.CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET: envVars.CLOUDINARY_API_SECRET,
  STRIPE_SECRET_KEY: envVars.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: envVars.STRIPE_WEBHOOK_SECRET,
  STRIPE_PUBLISHABLE_KEY: envVars.STRIPE_PUBLISHABLE_KEY,
  JAZZCASH_MERCHANT_ID: envVars.JAZZCASH_MERCHANT_ID,
  JAZZCASH_PASSWORD: envVars.JAZZCASH_PASSWORD,
  JAZZCASH_INTEGRITY_SALT: envVars.JAZZCASH_INTEGRITY_SALT,
  JAZZCASH_ENDPOINT: envVars.JAZZCASH_ENDPOINT,
  EASYPAISA_STORE_ID: envVars.EASYPAISA_STORE_ID,
  EASYPAISA_CREDENTIALS: envVars.EASYPAISA_CREDENTIALS,
  EASYPAISA_ENDPOINT: envVars.EASYPAISA_ENDPOINT,
  SMTP_HOST: envVars.SMTP_HOST,
  SMTP_PORT: envVars.SMTP_PORT || 587,
  SMTP_USER: envVars.SMTP_USER,
  SMTP_PASS: envVars.SMTP_PASS,
  EMAIL_FROM: envVars.EMAIL_FROM,
  GOOGLE_CLIENT_ID: envVars.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: envVars.GOOGLE_CLIENT_SECRET,
};
