const { redis, publisher } = require('../services/redis');
const { TOKEN_BUCKET } = require('../config/constants');

// Lua script for atomic token bucket operations
const tokenBucketScript = `
  local tokens_key = KEYS[1]
  local last_refill_key = KEYS[2]
  local capacity = tonumber(ARGV[1])
  local refill_rate = tonumber(ARGV[2])
  local now = tonumber(ARGV[3])
  local requested = 1

  local tokens = tonumber(redis.call('get', tokens_key))
  local last_refill = tonumber(redis.call('get', last_refill_key))

  if not tokens then
    tokens = capacity
    last_refill = now
  end

  if not last_refill then
    last_refill = now
  end

  local elapsed = (now - last_refill) / 1000
  local refill_amount = elapsed * refill_rate
  tokens = math.min(capacity, tokens + refill_amount)

  local allowed = 0
  if tokens >= requested then
    tokens = tokens - requested
    allowed = 1
  end

  redis.call('set', tokens_key, tokens, 'EX', 300)
  redis.call('set', last_refill_key, now, 'EX', 300)

  return {allowed, tokens}
`;

module.exports = async (req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.ip;
  const now = Date.now();
  const key = `tokens:${ip}`;
  const lastKey = `tokens:last:${ip}`;

  try {
    // Atomic execution of token bucket logic
    // eval(script, numKeys, key1, key2, arg1, arg2, arg3)
    const result = await redis.eval(
      tokenBucketScript,
      2,
      key,
      lastKey,
      TOKEN_BUCKET.CAPACITY,
      TOKEN_BUCKET.REFILL_RATE,
      now
    );

    const allowed = result[0] === 1;
    const tokens = parseFloat(result[1]);

    // Publish metrics regardless of outcome
    if (allowed) {
      // Only publish update if allowed (or maybe every time? original code did every time)
      await publisher.publish('ddos:metrics', JSON.stringify({
        type: 'TOKEN_BUCKET_UPDATE',
        payload: { ip, tokens, capacity: TOKEN_BUCKET.CAPACITY, timestamp: now }
      }));
      next();
    } else {
      await redis.incr(`token_depletions:${ip}`);

      await publisher.publish('ddos:events', JSON.stringify({
        type: 'TOKEN_DEPLETED',
        payload: { ip, tokens: 0, capacity: TOKEN_BUCKET.CAPACITY, timestamp: now }
      }));

      return res.status(429).json({ error: 'Token bucket depleted', ip });
    }
  } catch (error) {
    console.error('Token bucket error:', error);
    // Fail open in case of Redis error to avoid blocking legitimate traffic due to infrastructure failure
    next();
  }
};
