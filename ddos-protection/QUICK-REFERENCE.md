# ⚡ ULTIMATE QUICK REFERENCE

## 🎯 THE ANSWER TO YOUR QUESTION

### You asked: "I can't find the dashboard panels on http://localhost:3000"

**THE ANSWER:**

```
The dashboard is NOT on port 3000!

❌ http://localhost:3000  = Backend API (no visual dashboard)
✅ http://localhost:5173  = Frontend Dashboard (ALL 7 PANELS)
```

---

## 🚀 3-STEP SETUP

### 1. Install
```bash
INSTALL.bat
```

### 2. Start
```bash
START.bat
```

### 3. Open
```
http://localhost:5173
```

**Done! All 7 panels visible.**

---

## 📊 THE 7 PANELS YOU'LL SEE

1. 🔄 **Sliding Window** - Line chart + table
2. 🪣 **Token Bucket** - Area chart + table
3. ⭐ **Reputation** - Bar chart + table
4. 📊 **Global RPS** - Multi-line chart
5. 🌐 **Distributed** - Line chart + criteria
6. 🔐 **Brute Force** - Bar chart + table
7. 🚨 **Emergency** - Status + controls

---

## 🧪 TEST IT

```bash
cd attack-simulation
npm run distributed
```

Watch dashboard update in real-time!

---

## 📁 KEY FILES

| File | Purpose |
|------|---------|
| `WHERE-IS-DASHBOARD.md` | **READ THIS** - Shows port 5173 |
| `VISUAL-GUIDE.md` | Shows what dashboard looks like |
| `CHECKLIST.md` | Verification steps |
| `TESTING-GUIDE.md` | All test scenarios |
| `START.bat` | Auto-start everything |

---

## 🔧 PORTS

| Port | What It Is | URL |
|------|------------|-----|
| 3000 | Backend API | http://localhost:3000 |
| 5173 | **Dashboard** | **http://localhost:5173** |
| 6379 | Redis | - |
| 3306 | MySQL | - |

---

## ✅ VERIFICATION

Dashboard working if you see:

- ✅ 4 metric cards at top
- ✅ 7 panels with charts
- ✅ Tables in each panel
- ✅ Dark theme UI
- ✅ Real-time updates

---

## 🆘 TROUBLESHOOTING

### Dashboard not loading?
```bash
cd frontend
npm run dev
```

### No data in charts?
```bash
cd attack-simulation
npm run distributed
```

### Backend not working?
```bash
cd backend
npm start
```

---

## 📞 QUICK FIXES

### Restart Everything:
```bash
# Stop all (Ctrl+C in each terminal)
# Then run:
START.bat
```

### Check Services:
```bash
redis-cli ping  # Should return PONG
```

---

## 🎯 REMEMBER

```
Dashboard = http://localhost:5173
NOT port 3000!
```

---

## 📚 DOCUMENTATION ORDER

Read in this order:

1. **WHERE-IS-DASHBOARD.md** ← Start here
2. **VISUAL-GUIDE.md** ← See what to expect
3. **CHECKLIST.md** ← Verify setup
4. **TESTING-GUIDE.md** ← Run tests
5. **FINAL-SUMMARY.md** ← Complete overview

---

## 🎉 SUCCESS

When you see all 7 panels with charts and tables updating in real-time on **http://localhost:5173**, you're done!

---

**Dashboard URL: http://localhost:5173**
**NOT http://localhost:3000**
