const crypto = require('crypto');
const stripe = require('../config/stripe');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

// =====================
// STRIPE (USD)
// =====================

/**
 * Create a Stripe Checkout Session
 */
const createStripeCheckoutSession = async (order) => {
  const lineItems = order.orderItems.map((item) => ({
    price_data: {
      currency: 'usd',
      product_data: {
        name: item.name,
        images: item.image ? [item.image] : [],
      },
      unit_amount: Math.round(item.price * 100), // Stripe uses cents
    },
    quantity: item.quantity,
  }));

  // Add shipping
  if (order.shippingPrice > 0) {
    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: { name: 'Shipping' },
        unit_amount: Math.round(order.shippingPrice * 100),
      },
      quantity: 1,
    });
  }

  // Add tax
  if (order.taxPrice > 0) {
    lineItems.push({
      price_data: {
        currency: 'usd',
        product_data: { name: 'Tax' },
        unit_amount: Math.round(order.taxPrice * 100),
      },
      quantity: 1,
    });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItems,
    mode: 'payment',
    success_url: `${env.CLIENT_URL}/orders/${order._id}?payment=success`,
    cancel_url: `${env.CLIENT_URL}/checkout?payment=cancelled`,
    metadata: {
      orderId: order._id.toString(),
    },
    customer_email: order.user?.email || undefined,
  });

  return session;
};

/**
 * Verify Stripe webhook signature
 */
const verifyStripeWebhook = (rawBody, signature) => {
  try {
    return stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    throw new ApiError(400, `Webhook signature verification failed: ${error.message}`);
  }
};

// =====================
// JAZZCASH (PKR)
// =====================

/**
 * Generate HMAC-SHA256 hash for JazzCash
 */
const generateJazzCashHash = (params) => {
  // Sort keys and concatenate values
  const sortedKeys = Object.keys(params).sort();
  const hashString = env.JAZZCASH_INTEGRITY_SALT + '&' + sortedKeys.map((key) => params[key]).join('&');

  return crypto.createHmac('sha256', env.JAZZCASH_INTEGRITY_SALT).update(hashString).digest('hex');
};

/**
 * Create JazzCash payment form data
 */
const createJazzCashPayment = (order) => {
  const now = new Date();
  const txnDateTime = now.toISOString().replace(/[-:T.Z]/g, '').substring(0, 14);
  const expiryDateTime = new Date(now.getTime() + 60 * 60 * 1000)
    .toISOString()
    .replace(/[-:T.Z]/g, '')
    .substring(0, 14);

  const params = {
    pp_Version: '1.1',
    pp_TxnType: 'MWALLET',
    pp_Language: 'EN',
    pp_MerchantID: env.JAZZCASH_MERCHANT_ID,
    pp_Password: env.JAZZCASH_PASSWORD,
    pp_TxnRefNo: `T${Date.now()}`,
    pp_Amount: Math.round(order.totalPrice * 100).toString(), // In paisa
    pp_TxnCurrency: 'PKR',
    pp_TxnDateTime: txnDateTime,
    pp_TxnExpiryDateTime: expiryDateTime,
    pp_BillReference: `ORDER-${order._id}`,
    pp_Description: `E-Store Order #${order._id}`,
    pp_ReturnURL: `${env.CLIENT_URL}/api/payments/jazzcash/callback`,
  };

  params.pp_SecureHash = generateJazzCashHash(params);

  return {
    formData: params,
    endpoint: env.JAZZCASH_ENDPOINT,
    txnRefNo: params.pp_TxnRefNo,
  };
};

/**
 * Verify JazzCash callback response
 */
const verifyJazzCashResponse = (responseParams) => {
  const { pp_SecureHash, ...params } = responseParams;

  const calculatedHash = generateJazzCashHash(params);

  if (calculatedHash !== pp_SecureHash) {
    throw new ApiError(400, 'JazzCash response verification failed');
  }

  return {
    success: responseParams.pp_ResponseCode === '000',
    txnRefNo: responseParams.pp_TxnRefNo,
    responseCode: responseParams.pp_ResponseCode,
    responseMessage: responseParams.pp_ResponseMessage,
  };
};

// =====================
// EASYPAISA (PKR)
// =====================

/**
 * Generate HMAC for Easypaisa
 */
const generateEasypaisaHash = (params) => {
  const hashString = Object.keys(params)
    .sort()
    .map((key) => params[key])
    .join('&');

  return crypto
    .createHmac('sha256', env.EASYPAISA_CREDENTIALS)
    .update(hashString)
    .digest('hex');
};

/**
 * Create Easypaisa payment
 */
const createEasypaisaPayment = (order) => {
  const params = {
    storeId: env.EASYPAISA_STORE_ID,
    orderId: `EP-${order._id}`,
    transactionAmount: order.totalPrice.toFixed(2),
    transactionType: 'MA',
    tokenExpiry: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    postBackURL: `${env.CLIENT_URL}/api/payments/easypaisa/callback`,
  };

  params.signature = generateEasypaisaHash(params);

  return {
    formData: params,
    endpoint: env.EASYPAISA_ENDPOINT,
    orderId: params.orderId,
  };
};

/**
 * Verify Easypaisa callback
 */
const verifyEasypaisaResponse = (responseParams) => {
  const { signature, ...params } = responseParams;
  const calculatedHash = generateEasypaisaHash(params);

  if (calculatedHash !== signature) {
    throw new ApiError(400, 'Easypaisa response verification failed');
  }

  return {
    success: responseParams.responseCode === '0000',
    orderId: responseParams.orderId,
    responseCode: responseParams.responseCode,
  };
};

module.exports = {
  createStripeCheckoutSession,
  verifyStripeWebhook,
  createJazzCashPayment,
  verifyJazzCashResponse,
  createEasypaisaPayment,
  verifyEasypaisaResponse,
};
