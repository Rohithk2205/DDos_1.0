const { redis, publisher } = require('../services/redis');
const { DISTRIBUTED_ATTACK } = require('../config/constants');

module.exports = async (req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.ip;
  const now = Date.now();
  const currentMinute = Math.floor(now / 60000); // 1-minute buckets
  const windowStart = currentMinute - 4; // 5-minute sliding window

  try {
    // Track unique IPs per minute bucket
    const minuteKey = `unique:ips:${currentMinute}`;
    await redis.sadd(minuteKey, ip);
    await redis.expire(minuteKey, 300); // 5-minute TTL

    // Track request count per IP
    const reqKey = `ip:count:${ip}:${currentMinute}`;
    const reqCount = await redis.incr(reqKey);
    await redis.expire(reqKey, 300);

    // Calculate unique IP spike detection
    const pipeline = redis.pipeline();
    for (let i = 0; i < 5; i++) {
      pipeline.scard(`unique:ips:${currentMinute - i}`);
    }
    const results = await pipeline.exec();
    
    const uniqueIPCounts = results.map(([err, count]) => count || 0);
    const currentUniqueIPs = uniqueIPCounts[0];
    const avgPreviousMinutes = uniqueIPCounts.slice(1).reduce((a, b) => a + b, 0) / 4;
    
    // Spike detection: current > 3x average + minimum threshold
    const spikeThreshold = Math.max(DISTRIBUTED_ATTACK.UNIQUE_IP_THRESHOLD, avgPreviousMinutes * 3);
    const isSpike = currentUniqueIPs > spikeThreshold;

    // Calculate average requests per IP
    const totalRequests = await redis.get(`total:requests:${currentMinute}`) || 0;
    await redis.incr(`total:requests:${currentMinute}`);
    await redis.expire(`total:requests:${currentMinute}`, 300);
    
    const avgReqPerIP = currentUniqueIPs > 0 ? totalRequests / currentUniqueIPs : 0;

    // Publish metrics
    await publisher.publish('ddos:metrics', JSON.stringify({
      type: 'DISTRIBUTED_ATTACK_UPDATE',
      payload: {
        uniqueIPCount: currentUniqueIPs,
        avgReqPerIP: parseFloat(avgReqPerIP.toFixed(2)),
        spikeDetected: isSpike,
        threshold: spikeThreshold,
        timestamp: now
      }
    }));

    // Distributed attack detection
    if (isSpike && avgReqPerIP < DISTRIBUTED_ATTACK.LOW_RATE_THRESHOLD) {
      // Activate emergency mode for distributed attacks
      await redis.set('emergency:mode', '1', 'EX', 600);
      
      await publisher.publish('ddos:attacks', JSON.stringify({
        type: 'DISTRIBUTED_ATTACK_DETECTED',
        payload: {
          uniqueIPCount: currentUniqueIPs,
          avgReqPerIP,
          spikeMultiplier: (currentUniqueIPs / Math.max(avgPreviousMinutes, 1)).toFixed(2),
          pattern: 'LOW_RATE_DISTRIBUTED_SPIKE',
          emergencyActivated: true,
          timestamp: now
        }
      }));

      console.log(`🚨 DISTRIBUTED ATTACK: ${currentUniqueIPs} unique IPs (${(currentUniqueIPs / Math.max(avgPreviousMinutes, 1)).toFixed(2)}x spike)`);
    }

    next();
  } catch (error) {
    console.error('Distributed attack detection error:', error);
    next();
  }
};