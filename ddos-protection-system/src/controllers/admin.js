const express = require('express');
const router = express.Router();
const redis = require('../services/redis');
const db = require('../services/database');
const ddos = require('../middleware/ddos-protection');

// Get dashboard stats
router.get('/stats', async (req, res) => {
  const stats = await redis.client.hGetAll('anomaly:baseline');
  const emergencyMode = await redis.client.get('emergency:mode');
  const blockedCount = await redis.client.sCard('blacklist:ip');
  
  res.json({
    emergencyMode: emergencyMode === '1',
    blockedIPs: blockedCount,
    baseline: stats
  });
});

// Get recent attacks
router.get('/attacks/recent', async (req, res) => {
  const attacks = await db.query(
    'SELECT * FROM attack_logs ORDER BY timestamp DESC LIMIT 100'
  );
  res.json(attacks);
});

// Get blocked IPs
router.get('/blocked-ips', async (req, res) => {
  const ips = await db.query(
    'SELECT * FROM blocked_ips WHERE is_active = TRUE ORDER BY blocked_at DESC'
  );
  res.json(ips);
});

// Activate emergency mode
router.post('/emergency/activate', async (req, res) => {
  await ddos.activateEmergencyMode('manual_activation');
  res.json({ success: true });
});

// Deactivate emergency mode
router.post('/emergency/deactivate', async (req, res) => {
  await ddos.deactivateEmergencyMode();
  res.json({ success: true });
});

// Block IP manually
router.post('/block-ip', async (req, res) => {
  const { ip, reason, duration } = req.body;
  await ddos.blockIP(ip, reason, duration || 3600);
  res.json({ success: true });
});

// Unblock IP
router.post('/unblock-ip', async (req, res) => {
  const { ip } = req.body;
  await redis.client.sRem('blacklist:ip', ip);
  await redis.client.del(`blacklist:temp:${ip}`);
  await db.query('UPDATE blocked_ips SET is_active = FALSE WHERE ip_address = ?', [ip]);
  res.json({ success: true });
});

module.exports = router;
