const { redis, publisher } = require('../services/redis');
const { IP_REPUTATION } = require('../config/constants');

module.exports = async (req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.ip;
  const key = `reputation:${ip}`;

  try {
    let score = await redis.get(key);
    
    if (!score) {
      score = IP_REPUTATION.BASE_SCORE;
      await redis.set(key, score, 'EX', 3600);
    } else {
      score = parseFloat(score);
    }

    const violations = parseInt(await redis.get(`violations:${ip}`) || 0);
    const failedLogins = parseInt(await redis.get(`failed_logins:${ip}`) || 0);
    const tokenDepletions = parseInt(await redis.get(`token_depletions:${ip}`) || 0);

    const newScore = Math.max(0, 
      IP_REPUTATION.BASE_SCORE - 
      (violations * IP_REPUTATION.VIOLATION_PENALTY) -
      (failedLogins * IP_REPUTATION.FAILED_LOGIN_PENALTY) -
      (tokenDepletions * IP_REPUTATION.TOKEN_DEPLETION_PENALTY)
    );

    await redis.set(key, newScore, 'EX', 3600);

    await publisher.publish('ddos:metrics', JSON.stringify({
      type: 'REPUTATION_UPDATE',
      payload: { ip, score: newScore, violations, failedLogins, tokenDepletions, timestamp: Date.now() }
    }));

    if (newScore < IP_REPUTATION.AUTO_BLOCK_THRESHOLD) {
      await redis.sadd('blacklist', ip);
      
      await publisher.publish('ddos:events', JSON.stringify({
        type: 'LOW_REPUTATION_BLOCK',
        payload: { ip, score: newScore, timestamp: Date.now() }
      }));

      return res.status(403).json({ error: 'IP blocked - low reputation', ip, score: newScore });
    }

    next();
  } catch (error) {
    console.error('Reputation error:', error);
    next();
  }
};
