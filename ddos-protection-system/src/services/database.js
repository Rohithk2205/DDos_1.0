const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

class DatabaseService {
  constructor() {
    this.pool = null;
  }

  async connect() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'ddos_protection',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    logger.info('MySQL connected');
  }

  async query(sql, params) {
    const [rows] = await this.pool.execute(sql, params);
    return rows;
  }
}

module.exports = new DatabaseService();
