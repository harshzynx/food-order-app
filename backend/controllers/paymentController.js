const PaymentSettings = require('../models/PaymentSettings');

// Get all payment settings
exports.getPaymentSettings = async (req, res) => {
  try {
    let settings = await PaymentSettings.findOne();

    // If no settings exist, create default ones
    if (!settings) {
      settings = await PaymentSettings.create({
        enableRazorpay: true,
        enableStripe: false,
        enableUPI: true,
        enableCards: true,
        enableCOD: true,
      });
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error('Get payment settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment settings',
    });
  }
};

// Update payment settings
exports.updatePaymentSettings = async (req, res) => {
  try {
    const { body } = req;
    const userId = req.user?.id;

    let settings = await PaymentSettings.findOne();

    if (!settings) {
      settings = await PaymentSettings.create({
        ...body,
        updatedBy: userId,
      });
    } else {
      // Update existing settings
      Object.assign(settings, body);
      settings.updatedBy = userId;
      await settings.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment settings updated successfully',
      data: settings,
    });
  } catch (error) {
    console.error('Update payment settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update payment settings',
    });
  }
};

// Get specific payment gateway config (for payment processing)
exports.getGatewayConfig = async (req, res) => {
  try {
    const { gateway } = req.params;
    const settings = await PaymentSettings.findOne();

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Payment settings not configured',
      });
    }

    let config = {};

    switch (gateway) {
      case 'razorpay':
        if (!settings.enableRazorpay) {
          return res.status(400).json({
            success: false,
            message: 'Razorpay is not enabled',
          });
        }
        config = {
          id: settings.razorpayId,
          // Never return secret in API response
          enabled: settings.enableRazorpay,
        };
        break;

      case 'stripe':
        if (!settings.enableStripe) {
          return res.status(400).json({
            success: false,
            message: 'Stripe is not enabled',
          });
        }
        config = {
          publishable: settings.stripePublishable,
          enabled: settings.enableStripe,
        };
        break;

      case 'upi':
        if (!settings.enableUPI) {
          return res.status(400).json({
            success: false,
            message: 'UPI is not enabled',
          });
        }
        config = {
          upiId: settings.upiId,
          merchantName: settings.upiMerchantName,
          enabled: settings.enableUPI,
        };
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid gateway',
        });
    }

    res.status(200).json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Get gateway config error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch gateway configuration',
    });
  }
};

// Get enabled payment methods
exports.getEnabledMethods = async (req, res) => {
  try {
    const settings = await PaymentSettings.findOne();

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Payment settings not configured',
      });
    }

    const methods = [];

    if (settings.enableRazorpay) methods.push('razorpay');
    if (settings.enableStripe) methods.push('stripe');
    if (settings.enableUPI) methods.push('upi');
    if (settings.enableCards) methods.push('cards');
    if (settings.enableCOD) methods.push('cod');

    res.status(200).json({
      success: true,
      data: {
        methods,
        cod: {
          enabled: settings.enableCOD,
          minAmount: settings.codMinAmount,
          maxAmount: settings.codMaxAmount,
          requireVerification: settings.codRequireVerification,
        },
        cardProcessor: settings.cardProcessor,
        acceptedCards: settings.acceptedCards,
      },
    });
  } catch (error) {
    console.error('Get enabled methods error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment methods',
    });
  }
};

// Verify payment timeout
exports.verifyPaymentTimeout = async (req, res) => {
  try {
    const settings = await PaymentSettings.findOne();

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Payment settings not configured',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        timeout: settings.paymentTimeout * 60 * 1000, // Convert to milliseconds
      },
    });
  } catch (error) {
    console.error('Verify payment timeout error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch payment timeout',
    });
  }
};

// Check if a specific payment method is enabled for order
exports.validatePaymentMethod = async (req, res) => {
  try {
    const { method, amount } = req.body;
    const settings = await PaymentSettings.findOne();

    if (!settings) {
      return res.status(404).json({
        success: false,
        message: 'Payment settings not configured',
      });
    }

    let isValid = false;
    let reason = '';

    switch (method) {
      case 'cod':
        if (!settings.enableCOD) {
          reason = 'Cash on Delivery is not enabled';
        } else if (amount < settings.codMinAmount) {
          reason = `Order amount must be at least ₹${settings.codMinAmount}`;
        } else if (amount > settings.codMaxAmount) {
          reason = `Order amount cannot exceed ₹${settings.codMaxAmount}`;
        } else {
          isValid = true;
        }
        break;

      case 'upi':
        isValid = settings.enableUPI;
        if (!isValid) reason = 'UPI is not enabled';
        break;

      case 'cards':
        isValid = settings.enableCards;
        if (!isValid) reason = 'Card payments are not enabled';
        break;

      case 'razorpay':
        isValid = settings.enableRazorpay;
        if (!isValid) reason = 'Razorpay is not enabled';
        break;

      case 'stripe':
        isValid = settings.enableStripe;
        if (!isValid) reason = 'Stripe is not enabled';
        break;

      default:
        reason = 'Invalid payment method';
    }

    res.status(200).json({
      success: true,
      data: {
        isValid,
        method,
        reason,
      },
    });
  } catch (error) {
    console.error('Validate payment method error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate payment method',
    });
  }
};
