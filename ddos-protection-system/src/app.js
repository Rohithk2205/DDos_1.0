const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const logger = require('./utils/logger');
const { connectRedis } = require('./services/redis');
const { connectDB } = require('./services/database');
const ddosMiddleware = require('./middleware/ddos-protection');
const rateLimitMiddleware = require('./middleware/rate-limiter');
const monitoringService = require('./services/monitoring');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// DDoS Protection Pipeline
app.use(ddosMiddleware.ipWhitelist);
app.use(ddosMiddleware.geoBlocking);
app.use(ddosMiddleware.emergencyMode);
app.use(rateLimitMiddleware.slidingWindow);
app.use(ddosMiddleware.reputationFilter);
app.use(ddosMiddleware.anomalyDetection);
app.use(ddosMiddleware.distributedAttackDetection);

// Routes
app.use('/api/auth', require('./controllers/auth'));
app.use('/api/admin', require('./controllers/admin'));
app.use('/api/analytics', require('./controllers/analytics'));
app.use('/api/test', require('./controllers/test'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Real-time monitoring
monitoringService.initialize(io);

// Error handling
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

async function startServer() {
  try {
    await connectRedis();
    await connectDB();
    
    const PORT = process.env.PORT || 3000;
    server.listen(PORT, () => {
      logger.info(`DDoS Protection System running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();