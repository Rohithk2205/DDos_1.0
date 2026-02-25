# 🛡️ DDoS Detection & Protection System
## Production-Level Real-Time Security Dashboard

**Complete implementation with 7 detection mechanisms, all visible in real-time dashboard**

---

## ⚡ QUICK START (3 Commands)

```bash
# 1. Install (run once)
INSTALL.bat

# 2. Start system
START.bat

# 3. Open browser
http://localhost:5173
```

**That's it! Dashboard with all 7 panels will open.**

---

## 🎯 IMPORTANT: Dashboard Location

```
❌ NOT HERE: http://localhost:3000  (Backend API)
✅ GO HERE:   http://localhost:5173  (Dashboard with all panels)
```

**The visual dashboard is on port 5173, not 3000!**

---

## 📊 What You'll See

### Dashboard includes ALL 7 detection panels:

1. **🔄 Sliding Window Rate Limiter** - Line chart + violations table
2. **🪣 Token Bucket Rate Limiter** - Area chart + depleted IPs table
3. **⭐ IP Reputation Scoring** - Bar chart + low reputation IPs table
4. **📊 Global RPS Anomaly Detection** - Multi-line chart + status display
5. **🌐 Distributed Attack Detection** - Line chart + detection criteria
6. **🔐 Login Brute Force Detection** - Bar chart + attempts table
7. **🚨 Emergency Mode Control** - Status display + manual controls

**Plus:**
- 4 metric cards (RPS, Active IPs, Blocked IPs, Emergency Mode)
- Real-time updates every 1 second
- Alert banner for critical events
- Professional dark theme UI

---

## 🚀 Manual Setup

### Prerequisites
- Node.js 18+
- Redis (port 6379)
- MySQL (port 3306)

### Step 1: Start Services

**Redis:**
```bash
docker run -d -p 6379:6379 redis:latest
```

**MySQL:**
```bash
docker run -d -p 3306:3306 -e MYSQL_ROOT_PASSWORD=password mysql:8.0
```

### Step 2: Start Backend (Terminal 1)
```bash
cd backend
npm install
npm start
```
✓ Backend running on http://localhost:3000

### Step 3: Start Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
✓ Dashboard running on http://localhost:5173

### Step 4: Open Dashboard
```
http://localhost:5173
```

### Step 5: Run Attack Simulation (Terminal 3)
```bash
cd attack-simulation
npm install

# Choose one:
npm run distributed    # 1000 IPs attack
npm run brute-force    # Login attack
npm run burst          # Token bucket test
npm run high-rps       # Emergency mode trigger
```

---

## 🧪 Test It

1. **Open dashboard**: http://localhost:5173
2. **Run attack**: `npm run distributed`
3. **Watch live updates**:
   - Charts populate with data
   - Tables show blocked IPs
   - Alerts appear in banner
   - Metrics update every second

---

## 📁 Project Structure

```
ddos-protection/
├── backend/              # Express API + Detection Logic
│   ├── server.js
│   ├── middleware/       # 7 detection mechanisms
│   ├── services/         # Redis, MySQL, Socket.io
│   └── config/
├── frontend/             # React Dashboard
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/   # 7 detection panels
│   └── package.json
├── attack-simulation/    # 4 attack scripts
│   ├── distributed-attack.js
│   ├── brute-force.js
│   ├── burst-attack.js
│   └── high-rps-attack.js
├── database/
│   └── schema.sql
├── INSTALL.bat           # Auto-install dependencies
├── START.bat             # Auto-start system
└── README.md             # This file
```

---

## 📚 Documentation

| File | Description |
|------|-------------|
| **WHERE-IS-DASHBOARD.md** | Visual guide to finding dashboard |
| **FINAL-SUMMARY.md** | Complete system overview |
| **TESTING-GUIDE.md** | All test scenarios |
| **QUICKSTART.md** | 5-minute setup |
| **ARCHITECTURE.md** | System design details |
| **DASHBOARD-LOCATION.md** | Port clarification |

---

## 🎯 Key Features

### Multi-Layered Detection
- Sliding window rate limiting
- Token bucket algorithm
- IP reputation scoring
- Global RPS monitoring
- Distributed attack detection
- Brute force protection
- Emergency mode

### Real-Time Visualization
- Live charts (Line, Area, Bar)
- Data tables with blocked IPs
- WebSocket updates (1 second)
- Alert notifications
- Status indicators

### Production-Ready
- Redis for hot storage
- MySQL for cold storage
- Socket.io for real-time
- Scalable architecture
- Complete error handling

---

## 🆚 vs Basic Rate Limiter

| Feature | Basic | This System |
|---------|-------|-------------|
| Detection Methods | 1 | 7 |
| Visualization | None | Full dashboard |
| Real-time Updates | No | Yes (1s) |
| Attack Types | Single IP | Multi-vector |
| Charts | None | 7 live charts |
| Tables | None | 6 data tables |
| Emergency Mode | No | Yes |

---

## ✅ Verification

After starting, verify:

1. **Backend**: Terminal shows "🛡️ DDoS Protection System Started"
2. **Frontend**: Terminal shows "Local: http://localhost:5173"
3. **Dashboard**: Browser shows all 7 panels
4. **Redis**: `redis-cli ping` returns PONG
5. **Attack**: Simulation generates traffic
6. **Updates**: Charts populate with data

---

## 🎓 For Final Year Project

This system demonstrates:

✅ Production-level architecture
✅ Multi-layered security
✅ Real-time monitoring
✅ Complete visualization
✅ Attack simulation
✅ Professional UI/UX
✅ Scalable design
✅ Comprehensive documentation

---

## 📞 Troubleshooting

### Dashboard not loading?
```bash
# Check if frontend is running
cd frontend
npm run dev
```

### No data in charts?
```bash
# Run attack simulation
cd attack-simulation
npm run distributed
```

### Backend not connecting?
```bash
# Check Redis
redis-cli ping

# Check backend
cd backend
npm start
```

---

## 🎉 Success!

When everything is running, you'll see:

- ✅ Backend on port 3000 (API)
- ✅ Frontend on port 5173 (Dashboard)
- ✅ All 7 panels visible
- ✅ Charts updating in real-time
- ✅ Tables showing blocked IPs
- ✅ Alerts appearing on attacks

**Dashboard URL: http://localhost:5173**

---

## 📸 Screenshot

```
┌─────────────────────────────────────────────────────┐
│ 🛡️ DDoS Protection Dashboard      [✓ ACTIVE]       │
├─────────────────────────────────────────────────────┤
│ [RPS: 1247] [IPs: 342] [Blocked: 18] [Emergency: OFF]│
├─────────────────────────────────────────────────────┤
│ ┌──────────────┐  ┌──────────────┐                 │
│ │ Sliding      │  │ Token Bucket │  ← All panels   │
│ │ Window       │  │              │     have live   │
│ │ [Chart]      │  │ [Chart]      │     charts &    │
│ │ [Table]      │  │ [Table]      │     tables      │
│ └──────────────┘  └──────────────┘                 │
│ ... (5 more panels below) ...                       │
└─────────────────────────────────────────────────────┘
```

---

**Built with Node.js, Express, React, Redis, MySQL, Socket.io, Recharts**

**License:** MIT
**Author:** DDoS Protection Team
**Version:** 1.0.0
