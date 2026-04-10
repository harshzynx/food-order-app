const mongoose = require('mongoose');

const PaymentSettingsSchema = new mongoose.Schema(
  {
    // Razorpay
    razorpayId: {
      type: String,
      default: '',
    },
    razorpaySecret: {
      type: String,
      default: '',
    },
    enableRazorpay: {
      type: Boolean,
      default: true,
    },

    // Stripe
    stripePublishable: {
      type: String,
      default: '',
    },
    stripeSecret: {
      type: String,
      default: '',
    },
    enableStripe: {
      type: Boolean,
      default: false,
    },

    // UPI
    enableUPI: {
      type: Boolean,
      default: true,
    },
    upiId: {
      type: String,
      default: '',
    },
    upiMerchantName: {
      type: String,
      default: '',
    },

    // Cards (Visa/MasterCard)
    enableCards: {
      type: Boolean,
      default: true,
    },
    cardProcessor: {
      type: String,
      enum: ['razorpay', 'stripe'],
      default: 'razorpay',
    },
    acceptedCards: {
      visa: { type: Boolean, default: true },
      mastercard: { type: Boolean, default: true },
      amex: { type: Boolean, default: false },
    },

    // Cash on Delivery (COD)
    enableCOD: {
      type: Boolean,
      default: true,
    },
    codMaxAmount: {
      type: Number,
      default: 5000,
    },
    codMinAmount: {
      type: Number,
      default: 50,
    },
    codRequireVerification: {
      type: Boolean,
      default: true,
    },

    // Payment Settings
    paymentTimeout: {
      type: Number, // in minutes
      default: 10,
    },
    recurringPayment: {
      type: Boolean,
      default: false,
    },
    saveCardOption: {
      type: Boolean,
      default: true,
    },

    // Metadata
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('PaymentSettings', PaymentSettingsSchema);
