const { cache } = require("../config/cache");

function cacheResponse(keyBuilder, ttlSeconds) {
  return function cacheMiddleware(req, res, next) {
    const key = typeof keyBuilder === "function" ? keyBuilder(req) : keyBuilder;

    if (!key) {
      return next();
    }

    const cachedBody = cache.get(key);

    if (cachedBody !== undefined) {
      res.set("X-Cache", "HIT");
      return res.json(cachedBody);
    }

    res.set("X-Cache", "MISS");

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
