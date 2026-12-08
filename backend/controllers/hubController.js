const Hub = require('../models/Hub');
const { hubCache, HUBS_CACHE_KEY } = require('../cache/hubCache');

/**
 * GET /api/v1/hubs
 * Lists all hubs using in-memory node-cache (60s TTL) with X-Cache HIT/MISS header.
 */
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        hubs: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      hubs,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only endpoint to toggle hub operational status and invalidate the hub cache.
 */
const toggleHubOperational = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getHubs,
  toggleHubOperational,
};
