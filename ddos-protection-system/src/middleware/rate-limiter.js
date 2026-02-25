const redis = require('../services/redis');

class RateLimiter {
  
  // Sliding Window Rate Limiter
  async slidingWindow(req, res, next) {
    if (req.whitelisted) return next();
    
    const ip = req.ip || req.connection.remoteAddress;
    const key = `ratelimit:sliding:${ip}`;
    const limit = parseInt(process.env.DEFAULT_RATE_LIMIT || 100);
    const window = parseInt(process.env.DEFAULT_WINDOW_MS || 60000);
    const now = Date.now();
    const windowStart = now - window;
    
    await redis.client.zRemRangeByScore(key, 0, windowStart);
    
    const count = await redis.client.zCard(key);
    
    if (count >= limit) {
      await redis.publish('ddos:events', {
        type: 'rate_limit_exceeded',
        ip,
        limiterType: 'sliding_window',
        limit,
        actual: count
      });
      
      res.setHeader('X-RateLimit-Limit', limit);
      res.setHeader('X-RateLimit-Remaining', 0);
      res.setHeader('Retry-After', Math.ceil(window / 1000));
      
      return res.status(429).json({ 
        error: 'Too many requests',
        retryAfter: Math.ceil(window / 1000)
      });
    }
    
    await redis.client.zAdd(key, {
      score: now,
      value: `${now}_${Math.random()}`
    });
    await redis.client.expire(key, Math.ceil(window / 1000));
    
    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', limit - count - 1);
    
    next();
  }

  // Token Bucket Rate Limiter
  async tokenBucket(req, res, next) {
    if (req.whitelisted) return next();
    
    const ip = req.ip || req.connection.remoteAddress;
    const key = `ratelimit:bucket:${ip}`;
    const capacity = parseInt(process.env.DEFAULT_RATE_LIMIT || 100);
    const refillRate = 10; // tokens per second
    const now = Date.now();
    
    let bucket = await redis.client.hGetAll(key);
    
    if (!bucket || !bucket.tokens) {
      bucket = {
        tokens: capacity,
        lastRefill: now
      };
      await redis.client.hSet(key, bucket);
      await redis.client.expire(key, 300);
    } else {
      const elapsed = (now - parseInt(bucket.lastRefill)) / 1000;
      const tokensToAdd = Math.floor(elapsed * refillRate);
      bucket.tokens = Math.min(capacity, parseInt(bucket.tokens) + tokensToAdd);
      bucket.lastRefill = now;
    }
    
    if (bucket.tokens < 1) {
      return res.status(429).json({ 
        error: 'Rate limit exceeded',
        retryAfter: Math.ceil((1 - bucket.tokens) / refillRate)
      });
    }
    
    bucket.tokens -= 1;
    await redis.client.hSet(key, bucket);
    
    next();
  }
}

module.exports = new RateLimiter();
