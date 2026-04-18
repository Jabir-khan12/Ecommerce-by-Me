const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Coupon code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: [true, 'Coupon type is required'],
    },
    value: {
      type: Number,
      required: [true, 'Coupon value is required'],
      min: [0, 'Value cannot be negative'],
    },
    minPurchase: {
      type: Number,
      default: 0,
    },
    maxDiscount: {
      type: Number,
      default: null, // null = no cap
    },
    validFrom: {
      type: Date,
      default: () => new Date(),
    },
    validUntil: {
      type: Date,
      default: null,
    },
    usageLimit: {
      type: Number,
      default: null, // null = unlimited
    },
    usedCount: {
      type: Number,
      default: 0,
    },
    usedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
    applicableCategories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
  },
  {
    timestamps: true,
  }
);

// code index auto-created by unique: true

// Check if coupon is valid
couponSchema.methods.isValid = function (userId, cartTotal) {
  const now = new Date();

  if (!this.isActive) return { valid: false, message: 'Coupon is inactive' };
  if (this.validFrom && now < this.validFrom) return { valid: false, message: 'Coupon is not yet valid' };
  if (this.validUntil && now > this.validUntil) return { valid: false, message: 'Coupon has expired' };
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return { valid: false, message: 'Coupon usage limit reached' };
  }
  if (this.usedBy.includes(userId)) {
    return { valid: false, message: 'You have already used this coupon' };
  }
  if (cartTotal < this.minPurchase) {
    return { valid: false, message: `Minimum purchase of ${this.minPurchase} required` };
  }

  return { valid: true };
};

// Calculate discount amount
couponSchema.methods.calculateDiscount = function (cartTotal) {
  let discount = 0;

  if (this.type === 'percentage') {
    discount = (cartTotal * this.value) / 100;
    if (this.maxDiscount && discount > this.maxDiscount) {
      discount = this.maxDiscount;
    }
  } else {
    discount = this.value;
  }

  // Discount cannot exceed cart total
  return Math.min(discount, cartTotal);
};

const Coupon = mongoose.model('Coupon', couponSchema);

module.exports = Coupon;
