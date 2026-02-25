const express = require('express');
const router = express.Router();
const db = require('../services/database');

router.get('/summary', async (req, res) => {
  const summary = await db.query(`
    SELECT 
      COUNT(*) as total_attacks,
      COUNT(DISTINCT source_ip) as unique_ips,
      SUM(CASE WHEN blocked = TRUE THEN 1 ELSE 0 END) as blocked_count
    FROM attack_logs
    WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
  `);
  
  res.json(summary[0]);
});

router.get('/by-type', async (req, res) => {
  const byType = await db.query(`
    SELECT attack_type, COUNT(*) as count
    FROM attack_logs
    WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
    GROUP BY attack_type
  `);
  
  res.json(byType);
});

module.exports = router;
