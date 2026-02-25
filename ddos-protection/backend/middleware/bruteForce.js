const { redis, publisher } = require('../services/redis');
const { BRUTE_FORCE } = require('../config/constants');

module.exports = async (req, res, next) => {
  if (!req.path.includes('/login') && !req.path.includes('/auth')) {
    return next();
  }

  const ip = req.headers['x-forwarded-for'] || req.ip;
  const now = Date.now();
  const key = `brute:${ip}`;

  try {
    const attempts = await redis.incr(key);
    await redis.expire(key, BRUTE_FORCE.TIME_WINDOW);

    await publisher.publish('ddos:metrics', JSON.stringify({
      type: 'BRUTE_FORCE_UPDATE',
      payload: { ip, attempts, threshold: BRUTE_FORCE.MAX_ATTEMPTS, timestamp: now }
    }));

    if (attempts > BRUTE_FORCE.MAX_ATTEMPTS) {
      await redis.sadd('blacklist', ip);
      await redis.set(`lockout:${ip}`, '1', 'EX', BRUTE_FORCE.LOCKOUT_DURATION);
      await redis.incr(`failed_logins:${ip}`);

      await publisher.publish('ddos:attacks', JSON.stringify({
        type: 'BRUTE_FORCE_DETECTED',
        payload: { ip, attempts, timestamp: now }
      }));

      return res.status(403).json({ error: 'Too many login attempts', ip, attempts });
    }

    next();
  } catch (error) {
    console.error('Brute force detection error:', error);
    next();
  }
};
