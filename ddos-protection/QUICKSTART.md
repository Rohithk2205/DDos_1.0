# 🚀 QUICK START GUIDE

## Step-by-Step Setup (5 Minutes)

### 1. Start Redis
```bash
# Windows (Docker)
docker run -d -p 6379:6379 redis:latest

# Linux/Mac
redis-server
```

### 2. Start MySQL
```bash
# Docker
docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=password mysql:8.0

# Then create database
mysql -u root -p
CREATE DATABASE ddos_protection;
```

### 3. Start Backend
```bash
cd backend
npm install
npm start
```
✓ Backend running on http://localhost:3000

### 4. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
✓ Dashboard running on http://localhost:5173

### 5. Open Dashboard
Open browser: **http://localhost:5173**

You should see:
- 4 metric cards (RPS, Active IPs, Blocked IPs, Emergency Mode)
- 7 detection panels with charts
- All showing "0" or "No data" initially

### 6. Run Attack Simulation
```bash
cd attack-simulation
npm install

# Choose one:
npm run distributed    # 1000 IPs attack
npm run brute-force    # Login attack
npm run burst          # Token bucket test
npm run high-rps       # Emergency mode trigger
```

### 7. Watch Dashboard Update in Real-Time!

All panels will update live:
- Charts will populate
- Tables will show blocked IPs
- Alerts will appear
- Metrics will change

---

## Troubleshooting

**Redis not connecting?**
```bash
redis-cli ping
# Should return: PONG
```

**MySQL not connecting?**
```bash
mysql -u root -p
# Check if database exists
SHOW DATABASES;
```

**Backend not starting?**
- Check if Redis is running
- Check if MySQL is running
- Check if port 3000 is free

**Frontend not showing data?**
- Check if backend is running
- Open browser console (F12) for errors
- Check WebSocket connection

---

## Test Single Request

```bash
curl http://localhost:3000/api/data
```

Should return:
```json
{
  "message": "Protected data",
  "timestamp": 1234567890,
  "ip": "::1"
}
```

---

## View All Detection Panels

Dashboard shows 7 panels:

1. 🔄 **Sliding Window Rate Limiter** - Top left
2. 🪣 **Token Bucket Rate Limiter** - Top right
3. ⭐ **IP Reputation Scoring** - Middle left
4. 📊 **Global RPS Anomaly Detection** - Middle right
5. 🌐 **Distributed Attack Detection** - Bottom left
6. 🔐 **Login Brute Force Detection** - Bottom right
7. 🚨 **Emergency Mode Control** - Full width bottom

Each panel has:
- Status indicator (green/yellow/red dot)
- Live chart
- Data table
- Real-time metrics

---

## Success Indicators

✓ Backend console shows: "🛡️ DDoS Protection System Started"
✓ Frontend shows: Dashboard with all panels
✓ Redis shows: Connected message
✓ MySQL shows: Connected message
✓ Attack simulation shows: Progress logs
✓ Dashboard shows: Real-time updates

---

**Ready to demo!** 🎉
