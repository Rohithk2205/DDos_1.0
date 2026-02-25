const { redis, publisher } = require('../services/redis');
const { GLOBAL_RPS } = require('../config/constants');

module.exports = async (req, res, next) => {
  const now = Date.now();
  const second = Math.floor(now / 1000);
  const key = `global:rps:${second}`;

  try {
    const rps = await redis.incr(key);
    await redis.expire(key, 60);

    const keys = [];
    for (let i = 0; i < 10; i++) {
      keys.push(`global:rps:${second - i}`);
    }
    const values = await redis.mget(keys);
    const validValues = values.filter(v => v).map(v => parseInt(v));
    const avgRPS = validValues.length > 0 ? validValues.reduce((sum, v) => sum + v, 0) / validValues.length : 0;

    await publisher.publish('ddos:metrics', JSON.stringify({
      type: 'GLOBAL_RPS_UPDATE',
      payload: { 
        rps, 
        avgRPS, 
        baseline: GLOBAL_RPS.BASELINE, 
        threshold: GLOBAL_RPS.THRESHOLD,
        timestamp: now 
      }
    }));

    if (rps > GLOBAL_RPS.EMERGENCY_THRESHOLD) {
      const emergencyActive = await redis.get('emergency:mode');
      if (!emergencyActive) {
        await redis.set('emergency:mode', '1', 'EX', 600);
        
        await publisher.publish('ddos:emergency', JSON.stringify({
          type: 'EMERGENCY_ACTIVATED',
          payload: { rps, threshold: GLOBAL_RPS.EMERGENCY_THRESHOLD, timestamp: now }
        }));
      }
    }

    next();
  } catch (error) {
    console.error('Global RPS error:', error);
    next();
  }
};
