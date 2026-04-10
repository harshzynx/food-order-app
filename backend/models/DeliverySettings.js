const mongoose = require('mongoose');

const DeliverySettingsSchema = new mongoose.Schema(
  {
    baseFee: {
      type: Number,
      default: 30,
    },
    perKmFee: {
      type: Number,
      default: 6,
    },
    deliveryRadius: {
      type: Number,
      default: 15,
    },
    minimumOrderValue: {
      type: Number,
      default: 100,
    },
    minDeliveryTime: {
      type: Number,
      default: 15,
    },
    maxDeliveryTime: {
      type: Number,
      default: 60,
    },
    liveTrackingEnabled: {
      type: Boolean,
      default: true,
    },
    deliveryPartnerAppEnabled: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('DeliverySettings', DeliverySettingsSchema);
