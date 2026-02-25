# Production-Level DDoS Detection and Protection System

## 🎯 System Overview

A complete real-time DDoS detection and protection system with live admin dashboard featuring 7 detection mechanisms, WebSocket-based monitoring, and multi-layer defense architecture.

## 🏗️ Architecture Components

### Backend Stack
- **Node.js + Express**: API server and middleware pipeline
- **Redis**: Real-time metrics, rate limiting, Pub/Sub
- **MySQL**: Persistent storage for logs and analytics
- **Socket.io**: Real-time WebSocket communication

### Frontend Stack
- **React**: Admin dashboard UI
- **Chart.js**: Real-time graphs and visualizations
- **Socket.io-client**: Live data updates

### Detection Mechanisms
1. **Sliding Window Rate Limiter** - Time-based request tracking
2. **Token Bucket Rate Limiter** - Burst traffic control
3. **IP Reputation Scoring** - Behavioral analysis (0-100 score)
4. **Global RPS Anomaly Detection** - Statistical anomaly detection (Z-score)
5. **Distributed Attack Detection** - Many IPs, low traffic per IP
6. **Login Brute Force Detection** - Failed login attempt tracking
7. **Emergency Mode** - Auto-activation on threshold breach

## 📊 Dashboard Features

### Real-Time Metrics (1-second updates)
- Current RPS (Requests Per Second)
- Active unique IPs
- Blocked IPs count
- Emergency mode status

### Live Visualizations
- RPS line chart (60-second window)
- Detection panel status indicators
- Attack severity badges
- Geographic distribution (planned)

### Admin Controls
- Manual emergency mode toggle
- IP block/unblock
- Real-time attack log table
- System configuration

### Alert System
- Banner alerts for attacks
- Panel color changes (red = alert)
- WebSocket event notifications

## 🔄 Data Flow

```
Client Request
    ↓
Nginx (Optional)
    ↓
Express Middleware Pipeline:
  1. IP Whitelist Check
  2. Geo-Blocking
  3. Emergency Mode Check
  4. Sliding Window Rate Limiter
  5. Token Bucket Rate Limiter
  6. IP Reputation Filter
  7. Global RPS Anomaly Detection
  8. Distributed Attack Detection
  9. Brute Force Detection (login endpoints)
    ↓
API Endpoint (if allowed)
    ↓
Redis: Update metrics, Publish events
    ↓
Monitoring Service: Subscribe to events
    ↓
Socket.io: Emit to dashboard
    ↓
React Dashboard: Update UI
```

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
cd dashboard && npm install
```

### 2. Setup Services
```bash
# Start Redis
redis-server

# Setup MySQL
mysql -u root -p < database/schema.sql
```

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env with your settings
```

### 4. Run System
```bash
# Terminal 1: Backend
npm start

# Terminal 2: Dashboard
cd dashboard && npm start
```

### 5. Access Dashboard
- URL: `http://localhost:3001`
- Username: `admin`
- Password: `admin123`

## 🧪 Testing Attacks

### Rate Limit Test
```bash
for i in {1..150}; do curl http://localhost:3000/api/test; done
```

### Distributed Attack Simulation
```bash
artillery quick --count 500 --num 100 http://localhost:3000/api/test
```

### Brute Force Test
```bash
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"wrong"}'
done
```

## 📁 Project Structure

```
ddos-protection-system/
├── src/
│   ├── middleware/
│   │   ├── ddos-protection.js    # 7 detection mechanisms
│   │   └── rate-limiter.js       # Sliding window + Token bucket
│   ├── services/
│   │   ├── redis.js              # Redis connection & Pub/Sub
│   │   ├── database.js           # MySQL connection
│   │   └── monitoring.js         # WebSocket event handler
│   ├── controllers/
│   │   ├── auth.js               # Admin authentication
│   │   ├── admin.js              # Dashboard API
│   │   ├── analytics.js          # Attack analytics
│   │   └── test.js               # Test endpoints
│   ├── utils/
│   │   └── logger.js             # Winston logger
│   └── app.js                    # Main application
├── dashboard/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx     # Main dashboard
│   │   │   └── Login.jsx         # Admin login
│   │   ├── components/
│   │   │   ├── MetricsCards.jsx  # Top metrics
│   │   │   ├── RPSChart.jsx      # Real-time chart
│   │   │   ├── DetectionPanels.jsx # Detection modules
│   │   │   ├── EmergencyControl.jsx # Emergency toggle
│   │   │   └── AttackTable.jsx   # Attack logs
│   │   └── App.jsx
│   └── package.json
├── database/
│   └── schema.sql                # MySQL schema
├── .env                          # Configuration
└── package.json

Documentation Files:
├── ARCHITECTURE.md               # System architecture
├── DASHBOARD_DESIGN.md           # UI/UX design
├── REDIS_DESIGN.md               # Redis key structure
├── WEBSOCKET_EVENTS.md           # Event specifications
├── IMPLEMENTATION_GUIDE.md       # Module specifications
└── SETUP_AND_RUN.md              # Setup instructions
```

## 🔑 Redis Key Design

| Key Pattern | Type | Purpose |
|-------------|------|---------|
| `ratelimit:sliding:{ip}` | ZSET | Sliding window requests |
| `ratelimit:bucket:{ip}` | Hash | Token bucket state |
| `reputation:score:{ip}` | Hash | IP reputation data |
| `metrics:rps:current` | String | Current RPS counter |
| `metrics:active_ips` | Set | Unique active IPs |
| `distributed:ips` | ZSET | Distributed attack tracking |
| `bruteforce:login:{ip}` | ZSET | Failed login attempts |
| `blacklist:ip` | Set | Blocked IPs |
| `emergency:mode` | String | Emergency status flag |

## 💾 Database Schema

### Tables
- `admin_users` - Admin authentication
- `attack_logs` - All attack events
- `blocked_ips` - IP block history
- `login_attempts` - Login attempt logs
- `detection_events` - System events

## 🌐 WebSocket Events

### Server → Client
- `traffic:update` - Every 1 second, current metrics
- `metrics:realtime` - Every 1 second, detailed metrics
- `ip:block` - When IP is blocked
- `emergency:on/off` - Emergency mode changes
- `brute:detected` - Brute force attack detected
- `distributed:attack` - Distributed attack detected
- `anomaly:detected` - Anomaly detected

## 🎛️ Configuration

Key environment variables:
```env
DEFAULT_RATE_LIMIT=100          # Requests per window
DEFAULT_WINDOW_MS=60000         # Window size (ms)
EMERGENCY_THRESHOLD=1000        # RPS for emergency mode
ANOMALY_THRESHOLD=3.0           # Z-score threshold
BLACKLIST_DURATION_HOURS=1      # Temporary block duration
```

## 🔒 Security Features

- JWT-based admin authentication
- Bcrypt password hashing
- IP whitelisting
- Geographic blocking
- Helmet.js security headers
- CORS protection
- Rate limiting on all endpoints

## 📈 Performance

- **Redis**: Sub-millisecond operations
- **WebSocket**: 1-second update frequency
- **MySQL**: Indexed queries for fast lookups
- **Node.js**: Async/await for non-blocking I/O

## 🆚 vs Simple Rate Limiter

| Feature | Simple | This System |
|---------|--------|-------------|
| Detection layers | 1 | 9 |
| Real-time dashboard | ❌ | ✅ |
| IP reputation | ❌ | ✅ |
| Anomaly detection | ❌ | ✅ |
| Emergency mode | ❌ | ✅ |
| Attack analytics | ❌ | ✅ |
| WebSocket updates | ❌ | ✅ |
| Geographic blocking | ❌ | ✅ |

## 📚 Documentation

- `ARCHITECTURE.md` - Complete system architecture with ASCII diagrams
- `DASHBOARD_DESIGN.md` - UI layout and component specifications
- `REDIS_DESIGN.md` - Redis key patterns and data structures
- `WEBSOCKET_EVENTS.md` - All WebSocket event payloads
- `IMPLEMENTATION_GUIDE.md` - Module-by-module specifications
- `SETUP_AND_RUN.md` - Detailed setup and deployment guide

## 🎓 Educational Value

This is a **final-year project level** system demonstrating:
- Multi-layer security architecture
- Real-time data processing
- WebSocket communication
- Redis Pub/Sub patterns
- Statistical anomaly detection
- Production-grade logging
- RESTful API design
- React dashboard development

## 🔧 Troubleshooting

See `SETUP_AND_RUN.md` for detailed troubleshooting steps.

## 📄 License

MIT License - Educational/Production Use

## 👨‍💻 Author

Built as a production-level DDoS protection system with real-time monitoring capabilities.
