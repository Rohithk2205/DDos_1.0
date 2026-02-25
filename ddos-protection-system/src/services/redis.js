const redis = require('redis');
const logger = require('../utils/logger');

class RedisService {
  constructor() {
    this.client = null;
  }

  async connect() {
    this.client = redis.createClient({
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      database: process.env.REDIS_DB || 0
    });

    this.client.on('error', (err) => logger.error('Redis error:', err));
    this.client.on('connect', () => logger.info('Redis connected'));

    await this.client.connect();
  }

  async publish(channel, data) {
    await this.client.publish(channel, JSON.stringify(data));
  }
}

module.exports = new RedisService();
