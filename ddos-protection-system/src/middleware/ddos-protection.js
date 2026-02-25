const redis = require('../services/redis');
const db = require('../services/database');
const logger = require('../utils/logger');
const geoip = require('geoip-lite');

class DDoSProtection {
  
  // 1. IP Whitelist Check
  async ipWhitelist(req, res, next) {
    const ip = req.ip || req.connection.remoteAddress;
    const isWhitelisted = await redis.client.sIsMember('whitelist:ip', ip);
    
    if (isWhitelisted) {
      req.whitelisted = true;
      return next();
    }
    next();
  }

  // 2. Geo-Blocking
  async geoBlocking(req, res, next) {
    if (req.whitelisted) return next();
    
    const ip = req.ip || req.connection.remoteAddress;
    const geo = geoip.lookup(ip);
    
    if (geo && process.env.BLOCKED_COUNTRIES) {
      const blockedCountries = process.env.BLOCKED_COUNTRIES.split(',');
      if (blockedCountries.includes(geo.country)) {
        await redis.publish('ddos:events', {
          type: 'geo_blocked',
          ip,
          country: geo.country
        });
        return res.status(403).json({ error: 'Access denied from your region' });
      }
    }
    next();
  }

  // 3. Emergency Mode Check
  async emergencyMode(req, res, next) {
    if (req.whitelisted) return next();
    
    const isEmergency = await redis.client.get('emergency:mode');
    
    if (isEmergency === '1') {
      const ip = req.ip || req.connection.remoteAddress;
      await redis.publish('ddos:events', {
        type: 'emergency_block',
        ip
      });
      return res.status(503).json({ error: 'Service temporarily unavailable' });
    }
    next();
  }

  // 4. IP Reputation Filter
  async reputationFilter(req, res, next) {
    if (req.whitelisted) return next();
    
    const ip = req.ip || req.connection.remoteAddress;
    const reputation = await redis.client.hGetAll(`reputation:score:${ip}`);
    
    if (reputation && reputation.score) {
      const score = parseInt(reputation.score);
      
      if (score < 30) {
        await this.blockIP(ip, 'low_reputation', 3600);
        return res.status(403).json({ error: 'IP blocked due to low reputation' });
      }
      
      if (score < 50) {
        req.suspiciousIP = true;
      }
    }
    next();
  }

  // 5. Global RPS Anomaly Detection
  async anomalyDetection(req, res, next) {
    if (req.whitelisted) return next();
    
    await redis.client.incr('metrics:rps:current');
    const currentRPS = await redis.client.get('metrics:rps:current');
    
    const baseline = await redis.client.hGetAll('anomaly:baseline');
    
    if (baseline && baseline.mean && baseline.stddev) {
      const mean = parseFloat(baseline.mean);
      const stddev = parseFloat(baseline.stddev);
      const threshold = parseFloat(baseline.threshold || 3.0);
      const zScore = (currentRPS - mean) / stddev;
      
      if (zScore > threshold) {
        await redis.client.set('anomaly:detected', '1', { EX: 60 });
        await redis.publish('ddos:events', {
          type: 'anomaly_detected',
          currentRPS,
          zScore,
          severity: 'critical'
        });
        
        if (currentRPS > parseInt(process.env.EMERGENCY_THRESHOLD || 1000)) {
          await this.activateEmergencyMode('anomaly_detected');
        }
      }
    }
    
    next();
  }

  // 6. Distributed Attack Detection
  async distributedAttackDetection(req, res, next) {
    if (req.whitelisted) return next();
    
    const ip = req.ip || req.connection.remoteAddress;
    
    await redis.client.zIncrBy('distributed:ips', 1, ip);
    await redis.client.sAdd('metrics:active_ips', ip);
    
    const uniqueIPs = await redis.client.zCard('distributed:ips');
    const totalRequests = await redis.client.get('metrics:rps:current') || 0;
    
    if (uniqueIPs > 100) {
      const avgPerIP = totalRequests / uniqueIPs;
      
      if (avgPerIP < 10 && uniqueIPs > 200) {
        await redis.client.set('distributed:alert', '1', { EX: 300 });
        await redis.publish('ddos:events', {
          type: 'distributed_attack',
          uniqueIPs,
          totalRequests,
          avgPerIP,
          severity: 'critical'
        });
      }
    }
    
    next();
  }

  // 7. Login Brute Force Detection
  async bruteForceDetection(req, res, next) {
    if (req.path === '/api/auth/login' && req.method === 'POST') {
      const ip = req.ip || req.connection.remoteAddress;
      const username = req.body.username;
      
      const attempts = await redis.client.zCount(
        `bruteforce:login:${ip}`,
        Date.now() - 900000,
        Date.now()
      );
      
      if (attempts >= 5) {
        await this.blockIP(ip, 'brute_force_login', 3600);
        await redis.publish('ddos:events', {
          type: 'brute_force_detected',
          ip,
          username,
          attempts
        });
        return res.status(429).json({ error: 'Too many login attempts' });
      }
      
      await redis.client.zAdd(`bruteforce:login:${ip}`, {
        score: Date.now(),
        value: `attempt_${Date.now()}`
      });
      await redis.client.expire(`bruteforce:login:${ip}`, 900);
    }
    next();
  }

  // Helper: Block IP
  async blockIP(ip, reason, duration) {
    await redis.client.set(`blacklist:temp:${ip}`, reason, { EX: duration });
    await redis.client.sAdd('blacklist:ip', ip);
    
    await db.query(
      'INSERT INTO blocked_ips (ip_address, block_reason, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? SECOND))',
      [ip, reason, duration]
    );
    
    await redis.publish('ddos:events', {
      type: 'ip_blocked',
      ip,
      reason,
      duration
    });
  }

  // Helper: Activate Emergency Mode
  async activateEmergencyMode(reason) {
    const duration = parseInt(process.env.EMERGENCY_MODE_DURATION_MINUTES || 30) * 60;
    await redis.client.set('emergency:mode', '1', { EX: duration });
    await redis.client.set('emergency:activated_at', Date.now(), { EX: duration });
    
    await redis.publish('ddos:events', {
      type: 'emergency_activated',
      reason,
      duration
    });
    
    logger.warn(`Emergency mode activated: ${reason}`);
  }

  // Helper: Deactivate Emergency Mode
  async deactivateEmergencyMode() {
    await redis.client.del('emergency:mode');
    await redis.client.del('emergency:activated_at');
    
    await redis.publish('ddos:events', {
      type: 'emergency_deactivated'
    });
    
    logger.info('Emergency mode deactivated');
  }
}

module.exports = new DDoSProtection();
