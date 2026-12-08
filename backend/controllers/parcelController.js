const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
};

const generateTrackingId = () => {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
};

/**
 * POST /api/v1/parcels
 * Books a parcel, validates origin hub, calculates charge server-side,
 * and emits parcel-booked asynchronously without delaying the 201 response.
 */
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required.',
      });
    }

    const originHub = await Hub.findById(originHubId);
    if (!originHub || !originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is currently not operational.',
      });
    }

    const resolvedServiceType = serviceType || 'standard';
    const charge = calculateCharge(weightKg, resolvedServiceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType: resolvedServiceType,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/v1/parcels/my
 * Lists the logged-in customer's parcels sorted newest first, populating originHubId.
 */
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancels a parcel if owned by req.user and currently in 'booked' status.
 */
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcel.',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels in booked status can be cancelled.',
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent-only endpoint moving a parcel strictly one step forward in STATUS_FLOW.
 */
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.',
      });
    }

    const currentIndex = STATUS_FLOW.indexOf(parcel.status);
    const nextIndex = STATUS_FLOW.indexOf(status);

    if (currentIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${status}'. Allowed flow: ${STATUS_FLOW.join(' -> ')}.`,
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      success: true,
      parcel,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
