const { cache } = require("../config/cache");

function cacheResponse(keyBuilder, ttlSeconds) {
  return function cacheMiddleware(req, res, next) {
    const key = typeof keyBuilder === "function" ? keyBuilder(req) : keyBuilder;

    if (!key) {
      return next();
    }

    const cachedBody = cache.get(key);

    if (cachedBody !== undefined) {
      return res.json(cachedBody);
    }

    const originalJson = res.json.bind(res);

    res.json = function sendAndCache(body) {
      if (res.statusCode < 400) {
        cache.set(key, body, ttlSeconds);
      }

      return originalJson(body);
    };

    next();
  };
}

module.exports = cacheResponse;
