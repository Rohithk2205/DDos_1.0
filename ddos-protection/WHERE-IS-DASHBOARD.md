# 🎯 SYSTEM OVERVIEW - WHERE IS EVERYTHING?

```
╔═══════════════════════════════════════════════════════════════════╗
║                    YOUR COMPUTER                                  ║
╠═══════════════════════════════════════════════════════════════════╣
║                                                                   ║
║  ┌─────────────────────────────────────────────────────────┐    ║
║  │  TERMINAL 1: Backend                                     │    ║
║  │  Location: ddos-protection/backend/                      │    ║
║  │  Command:  npm start                                     │    ║
║  │  Port:     3000                                          │    ║
║  │  Purpose:  API + Detection Logic + WebSocket Server     │    ║
║  │  URL:      http://localhost:3000                        │    ║
║  │  Shows:    JSON responses (NO visual dashboard)         │    ║
║  └─────────────────────────────────────────────────────────┘    ║
║                            ↓                                      ║
║                    (Sends data via WebSocket)                     ║
║                            ↓                                      ║
║  ┌─────────────────────────────────────────────────────────┐    ║
║  │  TERMINAL 2: Frontend                                    │    ║
║  │  Location: ddos-protection/frontend/                     │    ║
║  │  Command:  npm run dev                                   │    ║
║  │  Port:     5173                                          │    ║
║  │  Purpose:  Visual Dashboard with Charts & Tables        │    ║
║  │  URL:      http://localhost:5173  ← OPEN THIS!         │    ║
║  │  Shows:    ALL 7 DETECTION PANELS                       │    ║
║  └─────────────────────────────────────────────────────────┘    ║
║                            ↑                                      ║
║                    (You open in browser)                          ║
║                            ↑                                      ║
║  ┌─────────────────────────────────────────────────────────┐    ║
║  │  BROWSER                                                 │    ║
║  │  Open: http://localhost:5173                            │    ║
║  │                                                          │    ║
║  │  ┌────────────────────────────────────────────────┐    │    ║
║  │  │ 🛡️ DDoS Protection Dashboard    [✓ ACTIVE]    │    │    ║
║  │  ├────────────────────────────────────────────────┤    │    ║
║  │  │ [RPS] [Active IPs] [Blocked] [Emergency]      │    │    ║
║  │  ├────────────────────────────────────────────────┤    │    ║
║  │  │ ┌──────────┐ ┌──────────┐                     │    │    ║
║  │  │ │ Sliding  │ │ Token    │  ← ALL 7 PANELS    │    │    ║
║  │  │ │ Window   │ │ Bucket   │     WITH CHARTS    │    │    ║
║  │  │ │ [Chart]  │ │ [Chart]  │     AND TABLES     │    │    ║
║  │  │ └──────────┘ └──────────┘                     │    │    ║
║  │  │ ┌──────────┐ ┌──────────┐                     │    │    ║
║  │  │ │ Reputa-  │ │ Global   │                     │    │    ║
║  │  │ │ tion     │ │ RPS      │                     │    │    ║
║  │  │ └──────────┘ └──────────┘                     │    │    ║
║  │  │ ┌──────────┐ ┌──────────┐                     │    │    ║
║  │  │ │ Distrib- │ │ Brute    │                     │    │    ║
║  │  │ │ uted     │ │ Force    │                     │    │    ║
║  │  │ └──────────┘ └──────────┘                     │    │    ║
║  │  │ ┌────────────────────────┐                     │    │    ║
║  │  │ │ Emergency Mode         │                     │    │    ║
║  │  │ └────────────────────────┘                     │    │    ║
║  │  └────────────────────────────────────────────────┘    │    ║
║  └─────────────────────────────────────────────────────────┘    ║
║                                                                   ║
║  ┌─────────────────────────────────────────────────────────┐    ║
║  │  TERMINAL 3: Attack Simulation (Optional)               │    ║
║  │  Location: ddos-protection/attack-simulation/           │    ║
║  │  Command:  npm run distributed                          │    ║
║  │  Purpose:  Generate attack traffic to test system       │    ║
║  └─────────────────────────────────────────────────────────┘    ║
║                                                                   ║
║  ┌─────────────────────────────────────────────────────────┐    ║
║  │  SERVICES (Must be running)                             │    ║
║  │  • Redis (Port 6379)                                    │    ║
║  │  • MySQL (Port 3306)                                    │    ║
║  └─────────────────────────────────────────────────────────┘    ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## 🎯 QUICK ANSWER TO YOUR QUESTION

### You asked: "I can't find the dashboard on http://localhost:3000"

**Answer:** The dashboard is NOT on port 3000!

```
❌ WRONG:  http://localhost:3000          (Backend API - No visual dashboard)
✅ CORRECT: http://localhost:5173         (Frontend - All 7 panels visible)
```

---

## 🚀 STEP-BY-STEP TO SEE DASHBOARD

### Step 1: Start Backend (Terminal 1)
```bash
cd ddos-protection/backend
npm install
npm start
```
**Output:** "🛡️ DDoS Protection System Started"
**Port:** 3000 (API only)

### Step 2: Start Frontend (Terminal 2)
```bash
cd ddos-protection/frontend
npm install
npm run dev
```
**Output:** "Local: http://localhost:5173"
**Port:** 5173 (Dashboard with all panels)

### Step 3: Open Browser
```
http://localhost:5173
```

### Step 4: You Should See:
- ✅ 4 metric cards at top
- ✅ 7 detection panels with charts
- ✅ All panels showing "No data" initially
- ✅ Professional dark theme UI

### Step 5: Generate Data (Terminal 3)
```bash
cd ddos-protection/attack-simulation
npm install
npm run distributed
```

### Step 6: Watch Dashboard Update!
- Charts populate with data
- Tables show blocked IPs
- Alerts appear
- Real-time updates every second

---

## 📊 WHAT EACH PORT SHOWS

### Port 3000 (Backend)
```
http://localhost:3000
```
**Shows:**
- Info page with instructions
- Links to dashboard

**API Endpoints:**
- `/api/data` - Protected endpoint (JSON)
- `/admin/metrics` - System metrics (JSON)
- `/admin/blocked-ips` - Blocked IPs list (JSON)

**NOT a visual dashboard!**

### Port 5173 (Frontend)
```
http://localhost:5173
```
**Shows:**
- Complete visual dashboard
- All 7 detection panels
- Live charts (Line, Area, Bar)
- Data tables
- Metric cards
- Alert banner
- Emergency controls

**THIS IS THE DASHBOARD YOU WANT!**

---

## 🔍 TROUBLESHOOTING

### "I only see a blank page on 5173"
```bash
# Check if frontend is running
# Look for: "Local: http://localhost:5173"
```

### "Frontend won't start"
```bash
cd frontend
npm install
npm run dev
```

### "I see 'Cannot connect to backend'"
```bash
# Make sure backend is running on port 3000
cd backend
npm start
```

### "No data in charts"
```bash
# Run attack simulation
cd attack-simulation
npm run distributed
```

---

## ✅ SUCCESS CHECKLIST

- [ ] Backend running (Terminal 1 shows "System Started")
- [ ] Frontend running (Terminal 2 shows "Local: http://localhost:5173")
- [ ] Browser open to http://localhost:5173
- [ ] Dashboard visible with 7 panels
- [ ] Attack simulation running (Terminal 3)
- [ ] Charts updating with data
- [ ] Tables showing blocked IPs

---

## 🎯 FINAL ANSWER

**The dashboard with all 7 detection panels is at:**

```
http://localhost:5173
```

**NOT at http://localhost:3000**

Port 3000 = Backend API (no visual dashboard)
Port 5173 = Frontend Dashboard (all panels visible)

---

**Open http://localhost:5173 in your browser to see all detection panels!**
