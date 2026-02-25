# SETUP AND RUN GUIDE

## Prerequisites

1. **Node.js** (v16+)
2. **Redis** (v6+)
3. **MySQL** (v8+)
4. **npm** or **yarn**

## Installation Steps

### 1. Install Dependencies

```bash
cd ddos-protection-system
npm install

cd dashboard
npm install
```

### 2. Setup Redis

**Windows:**
```bash
# Download Redis from https://github.com/microsoftarchive/redis/releases
# Or use WSL
wsl
sudo apt-get install redis-server
redis-server
```

**Verify Redis:**
```bash
redis-cli ping
# Should return: PONG
```

### 3. Setup MySQL

```bash
# Login to MySQL
mysql -u root -p

# Run schema
source database/schema.sql

# Verify
USE ddos_protection;
SHOW TABLES;
```

### 4. Configure Environment

Edit `.env` file:
```env
PORT=3000
REDIS_HOST=localhost
REDIS_PORT=6379
DB_HOST=localhost
DB_PORT=3306
DB_NAME=ddos_protection
DB_USER=root
DB_PASSWORD=your_password
JWT_SECRET=your-secret-key
```

## Running the System

### Terminal 1: Start Backend

```bash
cd ddos-protection-system
npm start
```

Expected output:
```
Redis connected
MySQL connected
DDoS Protection System running on port 3000
```

### Terminal 2: Start Dashboard

```bash
cd ddos-protection-system/dashboard
npm start
```

Dashboard opens at: `http://localhost:3000` (React dev server uses 3001 if 3000 is taken)

### Terminal 3: Monitor Redis (Optional)

```bash
redis-cli monitor
```

## Admin Login

Navigate to `http://localhost:3001` (or whatever port React uses)

**Default Credentials:**
- Username: `admin`
- Password: `admin123`

## Testing the System

### 1. Normal Request

```bash
curl http://localhost:3000/api/test
```

### 2. Trigger Rate Limit

```bash
for i in {1..150}; do curl http://localhost:3000/api/test; done
```

Watch dashboard:
- RPS increases
- Blocked IPs increments
- Alert appears

### 3. Simulate Distributed Attack

```bash
# Install Artillery
npm install -g artillery

# Create attack scenario
cat > attack.yml << EOF
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 200
scenarios:
  - flow:
    - get:
        url: "/api/test"
EOF

# Run attack
artillery run attack.yml
```

Watch dashboard:
- Distributed attack panel turns red
- Emergency mode may auto-activate
- Multiple panels show alerts

### 4. Test Brute Force Detection

```bash
for i in {1..10}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"wrong"}'
done
```

Watch dashboard:
- Brute force panel shows attempts
- IP gets blocked after 5 attempts

## Dashboard Features to Verify

✅ **Top Metrics Cards** update every second
✅ **RPS Chart** shows live graph
✅ **Detection Panels** show real-time status
✅ **Alert Banner** appears on attacks
✅ **Emergency Mode** can be toggled
✅ **Attack Table** populates with events
✅ **WebSocket** connection indicator

## Troubleshooting

### Redis Connection Failed
```bash
# Check if Redis is running
redis-cli ping

# Start Redis
redis-server
```

### MySQL Connection Failed
```bash
# Check MySQL status
mysql -u root -p -e "SELECT 1"

# Verify database exists
mysql -u root -p -e "SHOW DATABASES LIKE 'ddos_protection'"
```

### Dashboard Not Updating
- Check browser console for WebSocket errors
- Verify backend is running on port 3000
- Check CORS settings

### Port Already in Use
```bash
# Find process using port 3000
netstat -ano | findstr :3000

# Kill process (Windows)
taskkill /PID <PID> /F
```

## Production Deployment

### 1. Build Dashboard

```bash
cd dashboard
npm run build
```

### 2. Serve Static Files

Update `src/app.js`:
```javascript
app.use(express.static('dashboard/build'));
```

### 3. Use PM2 for Process Management

```bash
npm install -g pm2
pm2 start src/app.js --name ddos-protection
pm2 startup
pm2 save
```

### 4. Setup Nginx Reverse Proxy

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### 5. Enable SSL

```bash
certbot --nginx -d your-domain.com
```

## Performance Tuning

### Redis Optimization

```bash
# Edit redis.conf
maxmemory 2gb
maxmemory-policy allkeys-lru
```

### MySQL Optimization

```sql
SET GLOBAL max_connections = 500;
SET GLOBAL innodb_buffer_pool_size = 2G;
```

### Node.js Clustering

```javascript
// cluster.js
const cluster = require('cluster');
const os = require('os');

if (cluster.isMaster) {
  for (let i = 0; i < os.cpus().length; i++) {
    cluster.fork();
  }
} else {
  require('./src/app.js');
}
```

## Monitoring

### Check System Health

```bash
curl http://localhost:3000/health
```

### View Logs

```bash
tail -f logs/app.log
```

### Redis Stats

```bash
redis-cli info stats
```

### MySQL Stats

```sql
SHOW GLOBAL STATUS LIKE 'Threads_connected';
SELECT * FROM attack_logs ORDER BY timestamp DESC LIMIT 10;
```

## Next Steps

1. Configure rate limits in `.env`
2. Add trusted IPs to whitelist
3. Configure geo-blocking countries
4. Set up monitoring alerts
5. Schedule database backups
6. Review attack logs regularly
7. Tune detection thresholds based on traffic patterns

## Support

For issues, check:
- Backend logs: `logs/app.log`
- Redis logs: `redis-cli monitor`
- MySQL logs: `/var/log/mysql/error.log`
- Browser console for frontend errors
