const { redis, publisher } = require('../services/redis');
const { SLIDING_WINDOW } = require('../config/constants');

module.exports = async (req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.ip;
  const now = Date.now();
  const windowStart = now - (SLIDING_WINDOW.WINDOW_SIZE * 1000);
  const key = `sliding:${ip}`;

  try {
    await redis.zadd(key, now, `${now}-${Math.random()}`);
    await redis.zremrangebyscore(key, 0, windowStart);
    const count = await redis.zcard(key);
    await redis.expire(key, SLIDING_WINDOW.WINDOW_SIZE);

    await publisher.publish('ddos:metrics', JSON.stringify({
      type: 'SLIDING_WINDOW_UPDATE',
      payload: { ip, count, threshold: SLIDING_WINDOW.MAX_REQUESTS, timestamp: now }
    }));

    if (count > SLIDING_WINDOW.MAX_REQUESTS) {
      await redis.sadd('blacklist', ip);
      await redis.incr(`violations:${ip}`);
      
      await publisher.publish('ddos:events', JSON.stringify({
        type: 'RATE_LIMIT_VIOLATION',
        payload: { ip, count, threshold: SLIDING_WINDOW.MAX_REQUESTS, timestamp: now }
      }));

      return res.status(429).json({ error: 'Rate limit exceeded', ip, count });
    }

    next();
  } catch (error) {
    console.error('Sliding window error:', error);
    next();
  }
};
