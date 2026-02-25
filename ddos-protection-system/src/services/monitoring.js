const redis = require('./redis');
const db = require('./database');
const logger = require('../utils/logger');

class MonitoringService {
  constructor() {
    this.io = null;
    this.metricsInterval = null;
    this.subscriber = null;
  }

  initialize(io) {
    this.io = io;
    this.setupWebSocket();
    this.subscribeToRedis();
    this.startMetricsCollection();
  }

  setupWebSocket() {
    this.io.on('connection', (socket) => {
      logger.info(`Dashboard connected: ${socket.id}`);
      
      socket.on('authenticate', async (data) => {
        // JWT validation here
        socket.authenticated = true;
        socket.emit('authenticated', { success: true });
      });

      socket.on('disconnect', () => {
        logger.info(`Dashboard disconnected: ${socket.id}`);
      });
    });
  }

  async subscribeToRedis() {
    this.subscriber = redis.client.duplicate();
    await this.subscriber.connect();
    
    await this.subscriber.subscribe('ddos:events', (message) => {
      const event = JSON.parse(message);
      this.handleEvent(event);
    });
  }

  handleEvent(event) {
    switch(event.type) {
      case 'ip_blocked':
        this.io.emit('ip:block', {
          timestamp: Date.now(),
          data: event
        });
        break;
      
      case 'emergency_activated':
        this.io.emit('emergency:on', {
          timestamp: Date.now(),
          data: event
        });
        break;
      
      case 'emergency_deactivated':
        this.io.emit('emergency:off', {
          timestamp: Date.now(),
          data: event
        });
        break;
      
      case 'brute_force_detected':
        this.io.emit('brute:detected', {
          timestamp: Date.now(),
          data: event
        });
        break;
      
      case 'distributed_attack':
        this.io.emit('distributed:attack', {
          timestamp: Date.now(),
          data: event
        });
        break;
      
      case 'anomaly_detected':
        this.io.emit('anomaly:detected', {
          timestamp: Date.now(),
          data: event
        });
        break;
    }
  }

  startMetricsCollection() {
    this.metricsInterval = setInterval(async () => {
      const metrics = await this.collectMetrics();
      this.io.emit('metrics:realtime', {
        timestamp: Date.now(),
        data: metrics
      });
      
      this.io.emit('traffic:update', {
        timestamp: Date.now(),
        data: {
          currentRPS: metrics.rps.current,
          activeIPs: metrics.activeIPs,
          blockedIPs: metrics.blockedIPs
        }
      });
    }, 1000); // Every 1 second
  }

  async collectMetrics() {
    const [
      currentRPS,
      activeIPs,
      blockedIPs,
      emergencyMode,
      distributedAlert,
      anomalyDetected
    ] = await Promise.all([
      redis.client.get('metrics:rps:current'),
      redis.client.sCard('metrics:active_ips'),
      redis.client.sCard('blacklist:ip'),
      redis.client.get('emergency:mode'),
      redis.client.get('distributed:alert'),
      redis.client.get('anomaly:detected')
    ]);

    const rpsHistory = await redis.client.zRange('metrics:rps:global', -60, -1, {
      WITHSCORES: true
    });

    const topIPs = await redis.client.zRange('distributed:ips', 0, 9, {
      REV: true,
      WITHSCORES: true
    });

    const topReputation = await redis.client.zRange('reputation:top', 0, 9, {
      WITHSCORES: true
    });

    await redis.client.set('metrics:rps:current', 0, { EX: 2 });
    await redis.client.zAdd('metrics:rps:global', {
      score: Date.now(),
      value: currentRPS || 0
    });

    return {
      rps: {
        current: parseInt(currentRPS || 0),
        history: rpsHistory
      },
      activeIPs: parseInt(activeIPs || 0),
      blockedIPs: parseInt(blockedIPs || 0),
      emergencyMode: emergencyMode === '1',
      distributedAlert: distributedAlert === '1',
      anomalyDetected: anomalyDetected === '1',
      topAttackers: topIPs,
      topReputation: topReputation
    };
  }

  stop() {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
    }
    if (this.subscriber) {
      this.subscriber.quit();
    }
  }
}

module.exports = new MonitoringService();
