const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const { redis } = require('./services/redis');
const { initSocket } = require('./services/socketManager');
const slidingWindow = require('./middleware/slidingWindow');
const tokenBucket = require('./middleware/tokenBucket');
const ipReputation = require('./middleware/ipReputation');
const globalRPS = require('./middleware/globalRPS');
const distributedAttack = require('./middleware/distributedAttack');
const bruteForce = require('./middleware/bruteForce');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, { 
  cors: { origin: '*' } 
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

initSocket(io);

// Blacklist checker
app.use(async (req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.ip;
  const isBlacklisted = await redis.sismember('blacklist', ip);
  if (isBlacklisted) {
    return res.status(403).json({ error: 'IP blocked', ip });
  }
  next();
});

// Detection middleware chain
app.use(globalRPS);
app.use(distributedAttack);
app.use(slidingWindow);
app.use(tokenBucket);
app.use(ipReputation);
app.use(bruteForce);

// Protected routes
app.get('/api/data', (req, res) => {
  res.json({ 
    message: 'Protected data', 
    timestamp: Date.now(),
    ip: req.headers['x-forwarded-for'] || req.ip
  });
});

app.post('/api/login', (req, res) => {
  res.json({ 
    message: 'Login endpoint', 
    timestamp: Date.now(),
    ip: req.headers['x-forwarded-for'] || req.ip
  });
});

// Admin dashboard API
app.get('/admin/metrics', async (req, res) => {
  try {
    const now = Date.now();
    const second = Math.floor(now / 1000);
    
    const metrics = {
      rps: parseInt(await redis.get(`global:rps:${second}`)) || 0,
      activeIPs: await redis.zcard('unique:ips') || 0,
      blockedIPs: await redis.scard('blacklist') || 0,
      emergencyMode: await redis.get('emergency:mode') === '1',
      timestamp: now
    };
    res.json(metrics);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/admin/blocked-ips', async (req, res) => {
  try {
    const blockedIPs = await redis.smembers('blacklist');
    const ipDetails = await Promise.all(blockedIPs.map(async (ip) => {
      const reputation = await redis.get(`reputation:${ip}`) || 0;
      const violations = await redis.get(`violations:${ip}`) || 0;
      return { ip, reputation: parseFloat(reputation), violations: parseInt(violations) };
    }));
    res.json(ipDetails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/admin/unblock/:ip', async (req, res) => {
  try {
    const { ip } = req.params;
    await redis.srem('blacklist', ip);
    res.json({ message: 'IP unblocked', ip });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/admin/emergency/activate', async (req, res) => {
  try {
    await redis.set('emergency:mode', '1', 'EX', 600);
    res.json({ message: 'Emergency mode activated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/admin/emergency/deactivate', async (req, res) => {
  try {
    await redis.del('emergency:mode');
    res.json({ message: 'Emergency mode deactivated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Metrics aggregator (runs every second)
setInterval(async () => {
  try {
    const now = Date.now();
    const second = Math.floor(now / 1000);
    
    const metrics = {
      rps: parseInt(await redis.get(`global:rps:${second}`)) || 0,
      activeIPs: await redis.zcard('unique:ips') || 0,
      blockedIPs: await redis.scard('blacklist') || 0,
      emergencyMode: await redis.get('emergency:mode') === '1',
      timestamp: now
    };

    io.to('admin-room').emit('metrics:update', metrics);
  } catch (error) {
    console.error('Metrics aggregator error:', error);
  }
}, 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`
========================================
🛡️  DDoS Protection System Started
========================================
Backend API: http://localhost:${PORT}
Dashboard: http://localhost:5173
Admin API: http://localhost:${PORT}/admin/metrics
========================================
  `);
});
