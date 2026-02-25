# ⚠️ IMPORTANT: Dashboard Location

## The Dashboard is NOT on Port 3000!

```
❌ http://localhost:3000          → Backend API (No visual dashboard)
✅ http://localhost:5173          → Frontend Dashboard (All 7 panels with charts)
```

---

## 🎯 Correct Setup

### You Need TWO Servers Running:

#### 1️⃣ Backend (Port 3000)
```bash
cd backend
npm install
npm start
```
**Purpose:** API endpoints, detection logic, WebSocket server

#### 2️⃣ Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
**Purpose:** Visual dashboard with all charts and tables

---

## 🚀 Quick Start

### Option 1: Use Startup Script (Windows)
```bash
# Double-click this file:
START.bat
```

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Attack Simulation:**
```bash
cd attack-simulation
npm run distributed
```

---

## 📊 What You'll See on http://localhost:5173

### Top Section:
- 4 Metric Cards (RPS, Active IPs, Blocked IPs, Emergency Mode)

### Main Panels (7 Total):

1. **🔄 Sliding Window Rate Limiter**
   - Line chart showing requests over time
   - Table of violating IPs

2. **🪣 Token Bucket Rate Limiter**
   - Area chart showing token levels
   - Table of depleted IPs

3. **⭐ IP Reputation Scoring**
   - Bar chart of reputation scores
   - Table of low reputation IPs

4. **📊 Global RPS Anomaly Detection**
   - Multi-line chart (RPS, baseline, threshold)
   - Status display

5. **🌐 Distributed Attack Detection**
   - Line chart of unique IPs
   - Detection criteria display

6. **🔐 Login Brute Force Detection**
   - Bar chart of failed attempts
   - Table of attacking IPs

7. **🚨 Emergency Mode Control**
   - Status display
   - Manual activate/deactivate buttons

---

## 🧪 Test It

1. **Start both servers** (backend + frontend)
2. **Open http://localhost:5173** in browser
3. **Run attack simulation:**
   ```bash
   cd attack-simulation
   npm install
   npm run distributed
   ```
4. **Watch dashboard update in real-time!**

---

## ❓ Troubleshooting

### "I don't see any charts"
- Make sure BOTH backend AND frontend are running
- Check browser console (F12) for errors
- Verify WebSocket connection in Network tab

### "Connection refused"
- Backend must be running on port 3000
- Frontend must be running on port 5173
- Check if Redis is running: `redis-cli ping`

### "No data in panels"
- Run an attack simulation to generate data
- Or make manual requests: `curl http://localhost:3000/api/data`

---

## 📸 Expected Result

When you open **http://localhost:5173**, you should see:

```
┌─────────────────────────────────────────────────┐
│  🛡️ DDoS Protection Dashboard    [✓ ACTIVE]    │
├─────────────────────────────────────────────────┤
│  [RPS: 0] [Active IPs: 0] [Blocked: 0] [OFF]   │
├─────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐            │
│  │ Sliding      │  │ Token Bucket │            │
│  │ Window       │  │              │            │
│  │ [Chart]      │  │ [Chart]      │            │
│  └──────────────┘  └──────────────┘            │
│  ┌──────────────┐  ┌──────────────┐            │
│  │ Reputation   │  │ Global RPS   │            │
│  │ [Chart]      │  │ [Chart]      │            │
│  └──────────────┘  └──────────────┘            │
│  ┌──────────────┐  ┌──────────────┐            │
│  │ Distributed  │  │ Brute Force  │            │
│  │ [Chart]      │  │ [Chart]      │            │
│  └──────────────┘  └──────────────┘            │
│  ┌─────────────────────────────────┐            │
│  │ Emergency Mode Control          │            │
│  └─────────────────────────────────┘            │
└─────────────────────────────────────────────────┘
```

All panels will be empty initially. Run attack simulation to see them populate!

---

**Remember: Dashboard = http://localhost:5173 (Frontend)**
