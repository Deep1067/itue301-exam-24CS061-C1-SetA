const NodeCache = require('node-cache');

const HUBS_CACHE_KEY = 'hubs:all';
const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

module.exports = {
  hubCache,
  HUBS_CACHE_KEY,
};
