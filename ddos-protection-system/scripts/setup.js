const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupDatabase() {
  console.log('🚀 Setting up DDoS Protection System Database...');
  
  try {
    // Connect to MySQL server (without database)
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || ''
    });

    // Create database if not exists
    const dbName = process.env.DB_NAME || 'ddos_protection';
    await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
    console.log(`✅ Database '${dbName}' created/verified`);

    // Switch to the database
    await connection.execute(`USE ${dbName}`);

    // Create tables
    const tables = [
      {
        name: 'attack_logs',
        sql: `CREATE TABLE IF NOT EXISTS attack_logs (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          ip_address VARCHAR(45) NOT NULL,
          attack_type VARCHAR(50) NOT NULL,
          severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
          details JSON,
          user_agent TEXT,
          endpoint VARCHAR(255),
          method VARCHAR(10),
          country_code VARCHAR(2),
          reputation_score FLOAT DEFAULT 0,
          blocked BOOLEAN DEFAULT FALSE,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_ip_timestamp (ip_address, timestamp),
          INDEX idx_attack_type (attack_type),
          INDEX idx_timestamp (timestamp),
          INDEX idx_severity (severity)
        ) ENGINE=InnoDB`
      },
      {
        name: 'ip_blacklist',
        sql: `CREATE TABLE IF NOT EXISTS ip_blacklist (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          ip_address VARCHAR(45) NOT NULL UNIQUE,
          reason VARCHAR(255) NOT NULL,
          severity ENUM('TEMPORARY', 'PERMANENT') DEFAULT 'TEMPORARY',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          expires_at TIMESTAMP NULL,
          created_by VARCHAR(100) DEFAULT 'SYSTEM',
          is_active BOOLEAN DEFAULT TRUE,
          INDEX idx_ip_active (ip_address, is_active),
          INDEX idx_expires_at (expires_at)
        ) ENGINE=InnoDB`
      },
      {
        name: 'admin_users',
        sql: `CREATE TABLE IF NOT EXISTS admin_users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(50) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          email VARCHAR(100),
          role ENUM('ADMIN', 'OPERATOR', 'VIEWER') DEFAULT 'VIEWER',
          is_active BOOLEAN DEFAULT TRUE,
          last_login TIMESTAMP NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB`
      },
      {
        name: 'system_events',
        sql: `CREATE TABLE IF NOT EXISTS system_events (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          event_type VARCHAR(50) NOT NULL,
          description TEXT,
          severity ENUM('INFO', 'WARNING', 'ERROR', 'CRITICAL') NOT NULL,
          metadata JSON,
          timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          INDEX idx_event_type (event_type),
          INDEX idx_timestamp (timestamp),
          INDEX idx_severity (severity)
        ) ENGINE=InnoDB`
      }
    ];

    for (const table of tables) {
      await connection.execute(table.sql);
      console.log(`✅ Table '${table.name}' created/verified`);
    }

    // Create default admin user
    const adminPassword = await bcrypt.hash('admin123', 12);
    await connection.execute(
      `INSERT IGNORE INTO admin_users (username, password_hash, email, role) 
       VALUES (?, ?, ?, ?)`,
      ['admin', adminPassword, 'admin@localhost', 'ADMIN']
    );
    console.log('✅ Default admin user created (username: admin, password: admin123)');

    // Insert sample data for testing
    await insertSampleData(connection);

    await connection.end();
    console.log('🎉 Database setup completed successfully!');
    
    console.log('\n📋 Next Steps:');
    console.log('1. Start Redis: redis-server');
    console.log('2. Start the application: npm start');
    console.log('3. Open dashboard: http://localhost:3000/dashboard');
    console.log('4. Login with: admin / admin123');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    process.exit(1);
  }
}

async function insertSampleData(connection) {
  // Insert sample attack logs for demonstration
  const sampleAttacks = [
    ['192.168.1.100', 'VOLUMETRIC', 'HIGH', '{"requests_per_second": 500}', 'curl/7.68.0', '/api/test', 'GET', 'US', 25.5, true],
    ['10.0.0.50', 'BRUTE_FORCE', 'CRITICAL', '{"login_attempts": 50}', 'python-requests/2.25.1', '/api/admin/login', 'POST', 'CN', 45.0, true],
    ['203.0.113.10', 'DISTRIBUTED', 'MEDIUM', '{"coordinated_ips": 25}', 'Mozilla/5.0', '/api/data', 'GET', 'RU', 15.2, false]
  ];

  for (const attack of sampleAttacks) {
    try {
      await connection.execute(
        `INSERT INTO attack_logs 
         (ip_address, attack_type, severity, details, user_agent, endpoint, method, country_code, reputation_score, blocked) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        attack
      );
    } catch (error) {
      // Ignore duplicate entries
    }
  }

  // Insert sample blacklist entries
  const sampleBlacklist = [
    ['192.168.1.100', 'Repeated volumetric attacks', 'TEMPORARY', new Date(Date.now() + 3600000)],
    ['10.0.0.50', 'Brute force login attempts', 'TEMPORARY', new Date(Date.now() + 7200000)]
  ];

  for (const entry of sampleBlacklist) {
    try {
      await connection.execute(
        `INSERT INTO ip_blacklist (ip_address, reason, severity, expires_at) 
         VALUES (?, ?, ?, ?)`,
        entry
      );
    } catch (error) {
      // Ignore duplicate entries
    }
  }

  console.log('✅ Sample data inserted for demonstration');
}

// Run setup if called directly
if (require.main === module) {
  setupDatabase();
}

module.exports = { setupDatabase };