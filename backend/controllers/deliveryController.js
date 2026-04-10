const DeliverySettings = require('../models/DeliverySettings');
const Restaurant = require('../models/Restaurant');

const getDefaultSettings = () => ({
  baseFee: 30,
  perKmFee: 6,
  deliveryRadius: 15,
  minimumOrderValue: 100,
  minDeliveryTime: 15,
  maxDeliveryTime: 60,
  liveTrackingEnabled: true,
  deliveryPartnerAppEnabled: true,
});

const formatAddress = (address) => {
  if (!address) return '';
  return `${address.street || ''}, ${address.city || ''}, ${address.state || ''}, ${address.pincode || ''}`
    .replace(/\s+,\s+/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
};

const fallbackDistanceKm = (origin, destination) => {
  const originZip = parseInt((origin.pincode || '').slice(0, 3), 10) || 0;
  const destZip = parseInt((destination.pincode || '').slice(0, 3), 10) || 0;
  const diff = Math.abs(originZip - destZip);
  return Math.max(1, Math.min(25, Math.round((diff / 5) + 2)));
};

const getGoogleDistanceKm = async (origin, destination) => {
  if (!process.env.GOOGLE_MAPS_API_KEY || typeof global.fetch !== 'function') {
    return null;
  }

  const originText = encodeURIComponent(formatAddress(origin));
  const destinationText = encodeURIComponent(formatAddress(destination));
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${originText}&destinations=${destinationText}&key=${process.env.GOOGLE_MAPS_API_KEY}`;

  const response = await fetch(url);
  const data = await response.json();

  if (!data.rows?.length || !data.rows[0].elements?.length) {
    return null;
  }

  const element = data.rows[0].elements[0];
  if (element.status !== 'OK' || !element.distance?.value) {
    return null;
  }

  return Math.round((element.distance.value / 1000) * 10) / 10;
};

const calculateDistanceKm = async (origin, destination) => {
  try {
    const googleDistance = await getGoogleDistanceKm(origin, destination);
    if (googleDistance && googleDistance > 0) {
      return googleDistance;
    }
  } catch (error) {
    console.warn('Google Maps distance lookup failed, falling back to heuristic', error.message || error);
  }

  return fallbackDistanceKm(origin, destination);
};

const calculateEta = (distanceKm, settings) => {
  const extraTime = Math.ceil(distanceKm * 2);
  const min = Math.max(settings.minDeliveryTime, settings.minDeliveryTime + extraTime);
  const max = Math.max(settings.maxDeliveryTime, settings.maxDeliveryTime + extraTime);
  return `${min}-${max} min`;
};

const getRouteUrl = (origin, destination) => {
  const originText = encodeURIComponent(formatAddress(origin));
  const destinationText = encodeURIComponent(formatAddress(destination));
  return `https://www.google.com/maps/dir/?api=1&origin=${originText}&destination=${destinationText}&travelmode=driving`;
};

exports.getDeliverySettings = async (req, res) => {
  try {
    let settings = await DeliverySettings.findOne();
    if (!settings) {
      settings = await DeliverySettings.create({ ...getDefaultSettings(), updatedBy: req.user?._id });
    }

    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    console.error('Get delivery settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch delivery settings' });
  }
};

exports.updateDeliverySettings = async (req, res) => {
  try {
    const { body } = req;
    const userId = req.user?._id;

    let settings = await DeliverySettings.findOne();
    if (!settings) {
      settings = await DeliverySettings.create({ ...body, updatedBy: userId });
    } else {
      Object.assign(settings, body);
      settings.updatedBy = userId;
      await settings.save();
    }

    res.status(200).json({ success: true, message: 'Delivery settings updated successfully', data: settings });
  } catch (error) {
    console.error('Update delivery settings error:', error);
    res.status(500).json({ success: false, message: 'Failed to update delivery settings' });
  }
};

exports.estimateDelivery = async (req, res) => {
  try {
    const { restaurantId, deliveryAddress } = req.body;
    if (!restaurantId || !deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Restaurant and delivery address are required' });
    }

    const restaurant = await Restaurant.findById(restaurantId).select('address deliveryFee minimumOrder deliveryTime');
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const settings = await DeliverySettings.findOne() || getDefaultSettings();
    const distanceKm = await calculateDistanceKm(restaurant.address, deliveryAddress);
    if (distanceKm > settings.deliveryRadius) {
      return res.status(400).json({
        success: false,
        message: `Delivery address is outside the supported radius of ${settings.deliveryRadius} km`,
      });
    }

    const fee = Math.round(settings.baseFee + distanceKm * settings.perKmFee);
    const eta = calculateEta(distanceKm, settings);
    const trackingUrl = getRouteUrl(restaurant.address, deliveryAddress);

    res.status(200).json({
      success: true,
      data: {
        distanceKm,
        fee,
        eta,
        trackingUrl,
      },
    });
  } catch (error) {
    console.error('Estimate delivery error:', error);
    res.status(500).json({ success: false, message: 'Failed to estimate delivery' });
  }
};

exports.calculateDeliveryMetrics = async (restaurant, deliveryAddress) => {
  const settings = await DeliverySettings.findOne() || getDefaultSettings();
  const distanceKm = await calculateDistanceKm(restaurant.address, deliveryAddress);
  const fee = Math.round(settings.baseFee + distanceKm * settings.perKmFee);
  const eta = calculateEta(distanceKm, settings);
  const trackingUrl = getRouteUrl(restaurant.address, deliveryAddress);

  return { settings, distanceKm, fee, eta, trackingUrl };
};
