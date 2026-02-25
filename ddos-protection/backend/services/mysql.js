const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'password',
  database: 'ddos_protection',
  waitForConnections: true,
  connectionLimit: 10
});

pool.getConnection()
  .then(() => console.log('✓ MySQL connected'))
  .catch(err => console.error('MySQL error:', err));

module.exports = pool;
