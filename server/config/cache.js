const NodeCache = require("node-cache");
const { cacheTtlSeconds } = require("./env");

const cache = new NodeCache({
  stdTTL: cacheTtlSeconds,
  checkperiod: 120,
  useClones: false,
});

function clearCacheByPrefix(prefix) {
  const keys = cache.keys().filter((key) => key.startsWith(prefix));

  if (keys.length > 0) {
    cache.del(keys);
  }

  return keys.length;
}

module.exports = {
  cache,
  clearCacheByPrefix,
};
