const handlebars = require('handlebars');
const sendEmail = require('../utils/sendEmail');

/**
 * Email templates as Handlebars strings
 */
const templates = {
  welcome: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="text-align:center;padding:20px 0;background:#4F46E5;border-radius:8px 8px 0 0;">
        <h1 style="color:#fff;margin:0;">🛒 E-Store</h1>
      </div>
      <div style="padding:30px;background:#f9fafb;border:1px solid #e5e7eb;">
        <h2>Welcome, {{name}}!</h2>
        <p>Thank you for joining E-Store. We're excited to have you on board!</p>
        <p>Start exploring our amazing products and great deals.</p>
        <a href="{{shopUrl}}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:6px;margin:16px 0;">Start Shopping</a>
      </div>
      <div style="text-align:center;padding:16px;color:#6b7280;font-size:12px;">
        <p>&copy; {{year}} E-Store. All rights reserved.</p>
      </div>
    </div>
  `,

  orderConfirmation: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="text-align:center;padding:20px 0;background:#4F46E5;border-radius:8px 8px 0 0;">
        <h1 style="color:#fff;margin:0;">🛒 E-Store</h1>
      </div>
      <div style="padding:30px;background:#f9fafb;border:1px solid #e5e7eb;">
        <h2>Order Confirmed! 🎉</h2>
        <p>Hi {{name}}, your order <strong>#{{orderId}}</strong> has been placed successfully.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr style="background:#e5e7eb;">
            <th style="padding:8px;text-align:left;">Item</th>
            <th style="padding:8px;text-align:right;">Qty</th>
            <th style="padding:8px;text-align:right;">Price</th>
          </tr>
          {{#each items}}
          <tr style="border-bottom:1px solid #e5e7eb;">
            <td style="padding:8px;">{{this.name}}</td>
            <td style="padding:8px;text-align:right;">{{this.quantity}}</td>
            <td style="padding:8px;text-align:right;">{{this.price}}</td>
          </tr>
          {{/each}}
        </table>
        <div style="text-align:right;padding:8px 0;border-top:2px solid #4F46E5;">
          <strong>Total: {{currency}} {{total}}</strong>
        </div>
        <a href="{{orderUrl}}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:6px;margin:16px 0;">View Order</a>
      </div>
      <div style="text-align:center;padding:16px;color:#6b7280;font-size:12px;">
        <p>&copy; {{year}} E-Store. All rights reserved.</p>
      </div>
    </div>
  `,

  orderStatusUpdate: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="text-align:center;padding:20px 0;background:#4F46E5;border-radius:8px 8px 0 0;">
        <h1 style="color:#fff;margin:0;">🛒 E-Store</h1>
      </div>
      <div style="padding:30px;background:#f9fafb;border:1px solid #e5e7eb;">
        <h2>Order Update</h2>
        <p>Hi {{name}}, your order <strong>#{{orderId}}</strong> status has been updated to:</p>
        <div style="text-align:center;padding:16px;margin:16px 0;background:#eef2ff;border-radius:8px;">
          <h3 style="color:#4F46E5;margin:0;text-transform:uppercase;">{{status}}</h3>
        </div>
        {{#if trackingNumber}}
        <p><strong>Tracking Number:</strong> {{trackingNumber}}</p>
        <p><strong>Carrier:</strong> {{carrier}}</p>
        {{/if}}
        <a href="{{orderUrl}}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:6px;margin:16px 0;">Track Order</a>
      </div>
      <div style="text-align:center;padding:16px;color:#6b7280;font-size:12px;">
        <p>&copy; {{year}} E-Store. All rights reserved.</p>
      </div>
    </div>
  `,

  passwordReset: `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;">
      <div style="text-align:center;padding:20px 0;background:#4F46E5;border-radius:8px 8px 0 0;">
        <h1 style="color:#fff;margin:0;">🛒 E-Store</h1>
      </div>
      <div style="padding:30px;background:#f9fafb;border:1px solid #e5e7eb;">
        <h2>Password Reset</h2>
        <p>You requested a password reset. Click the button below:</p>
        <a href="{{resetUrl}}" style="display:inline-block;padding:12px 24px;background:#4F46E5;color:#fff;text-decoration:none;border-radius:6px;margin:16px 0;">Reset Password</a>
        <p style="color:#6b7280;font-size:14px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      </div>
      <div style="text-align:center;padding:16px;color:#6b7280;font-size:12px;">
        <p>&copy; {{year}} E-Store. All rights reserved.</p>
      </div>
    </div>
  `,
};

/**
 * Send a templated email.
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} templateName - Template key from templates object
 * @param {Object} data - Data to inject into template
 */
const sendTemplatedEmail = async (to, subject, templateName, data = {}) => {
  const templateSource = templates[templateName];
  if (!templateSource) {
    throw new Error(`Email template '${templateName}' not found`);
  }

  const template = handlebars.compile(templateSource);
  const html = template({ ...data, year: new Date().getFullYear() });

  await sendEmail({ to, subject, html });
};

module.exports = { sendTemplatedEmail, templates };
