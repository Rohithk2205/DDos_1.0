# ✅ VERIFICATION CHECKLIST

## Before You Start

- [ ] Node.js installed (check: `node --version`)
- [ ] Redis installed or Docker available
- [ ] MySQL installed or Docker available

---

## Installation Steps

- [ ] Ran `INSTALL.bat` (or `npm install` in each folder)
- [ ] No errors during installation
- [ ] All dependencies installed successfully

---

## Services Running

- [ ] Redis running on port 6379
  - Test: `redis-cli ping` should return `PONG`
  
- [ ] MySQL running on port 3306
  - Test: `mysql -u root -p` should connect

---

## Backend Running

- [ ] Opened Terminal 1
- [ ] Navigated to `backend/` folder
- [ ] Ran `npm start`
- [ ] Saw message: "🛡️ DDoS Protection System Started"
- [ ] No errors in terminal
- [ ] Backend running on http://localhost:3000

---

## Frontend Running

- [ ] Opened Terminal 2
- [ ] Navigated to `frontend/` folder
- [ ] Ran `npm run dev`
- [ ] Saw message: "Local: http://localhost:5173"
- [ ] No errors in terminal
- [ ] Frontend running on http://localhost:5173

---

## Dashboard Visible

- [ ] Opened browser
- [ ] Navigated to http://localhost:5173
- [ ] Dashboard loaded successfully
- [ ] Saw header: "🛡️ DDoS Protection Dashboard"
- [ ] Saw status badge: "[✓ ACTIVE]"

---

## All 7 Panels Visible

- [ ] 🔄 Sliding Window Rate Limiter panel visible
- [ ] 🪣 Token Bucket Rate Limiter panel visible
- [ ] ⭐ IP Reputation Scoring panel visible
- [ ] 📊 Global RPS Anomaly Detection panel visible
- [ ] 🌐 Distributed Attack Detection panel visible
- [ ] 🔐 Login Brute Force Detection panel visible
- [ ] 🚨 Emergency Mode Control panel visible

---

## Metric Cards Visible

- [ ] RPS card showing "0"
- [ ] Active IPs card showing "0"
- [ ] Blocked IPs card showing "0"
- [ ] Emergency Mode card showing "OFF"

---

## Charts Visible

- [ ] Each panel has a chart area (may be empty)
- [ ] Charts are properly sized
- [ ] No "undefined" or error messages
- [ ] Chart axes visible

---

## Tables Visible

- [ ] Each panel has a table
- [ ] Tables show "No data" or "No violations detected"
- [ ] Table headers visible
- [ ] No errors in tables

---

## Real-Time Connection

- [ ] Open browser console (F12)
- [ ] Check Console tab
- [ ] Should see: "✓ Connected to backend"
- [ ] No WebSocket errors
- [ ] No connection errors

---

## Attack Simulation

- [ ] Opened Terminal 3
- [ ] Navigated to `attack-simulation/` folder
- [ ] Ran `npm install`
- [ ] Ran `npm run distributed`
- [ ] Saw progress messages
- [ ] Attack completed successfully

---

## Dashboard Updates

After running attack simulation:

- [ ] Charts populated with data
- [ ] Lines/bars appeared in charts
- [ ] Tables show blocked IPs
- [ ] Metric cards updated (numbers changed)
- [ ] Alert banner appeared at top
- [ ] Updates happening in real-time

---

## Specific Panel Checks

### Sliding Window Panel:
- [ ] Line chart shows data
- [ ] Red threshold line visible
- [ ] Table shows violating IPs
- [ ] Status indicator shows color

### Token Bucket Panel:
- [ ] Area chart shows data
- [ ] Filled area visible
- [ ] Table shows depleted IPs (if any)
- [ ] Status indicator shows color

### Reputation Panel:
- [ ] Bar chart shows data
- [ ] Bars have different heights
- [ ] Table shows low reputation IPs
- [ ] Scores displayed correctly

### Global RPS Panel:
- [ ] Multi-line chart visible
- [ ] Multiple lines (RPS, baseline, threshold)
- [ ] Current RPS displayed
- [ ] Deviation percentage shown

### Distributed Panel:
- [ ] Line chart shows unique IPs
- [ ] Detection criteria displayed
- [ ] Unique IP count shown
- [ ] Avg req/IP calculated

### Brute Force Panel:
- [ ] Bar chart shows attempts
- [ ] Table shows attacking IPs
- [ ] BLOCKED badges visible (if blocked)
- [ ] Attempt counts shown

### Emergency Panel:
- [ ] Status display visible
- [ ] Shows "INACTIVE" or "ACTIVE"
- [ ] Manual control buttons visible
- [ ] Restrictions info displayed

---

## Functionality Tests

- [ ] Ran `npm run distributed` - Distributed panel updated
- [ ] Ran `npm run brute-force` - Brute Force panel updated
- [ ] Ran `npm run burst` - Token Bucket panel updated
- [ ] Ran `npm run high-rps` - Global RPS panel spiked

---

## Emergency Mode Test

- [ ] Scrolled to Emergency Mode panel
- [ ] Clicked "ACTIVATE EMERGENCY MODE" button
- [ ] Status changed to "ACTIVE"
- [ ] Header badge turned red
- [ ] All panels showed red status
- [ ] Clicked "DEACTIVATE" button
- [ ] Status returned to normal

---

## Performance Check

- [ ] Dashboard responsive (no lag)
- [ ] Charts animate smoothly
- [ ] Updates happen every ~1 second
- [ ] No browser freezing
- [ ] No memory leaks (check Task Manager)

---

## Final Verification

- [ ] All 7 panels working
- [ ] All charts displaying data
- [ ] All tables showing entries
- [ ] Real-time updates working
- [ ] Attack simulations working
- [ ] No errors in any terminal
- [ ] No errors in browser console

---

## 🎉 SUCCESS CRITERIA

If you checked ALL boxes above, your system is:

✅ Fully installed
✅ Properly configured
✅ Running correctly
✅ Displaying all panels
✅ Updating in real-time
✅ Ready for demonstration

---

## ❌ If Something Failed

### Charts not showing?
- Check browser console for errors
- Verify WebSocket connection
- Restart backend and frontend

### No data in panels?
- Run attack simulation
- Check if backend is processing requests
- Verify Redis connection

### Dashboard not loading?
- Confirm frontend is on port 5173
- Check for port conflicts
- Clear browser cache

### WebSocket not connecting?
- Verify backend is running
- Check firewall settings
- Try different browser

---

## 📞 Quick Fixes

### Restart Everything:
```bash
# Stop all terminals (Ctrl+C)
# Then run:
START.bat
```

### Clear Redis:
```bash
redis-cli FLUSHALL
```

### Reinstall Dependencies:
```bash
INSTALL.bat
```

---

**If all boxes are checked, you're ready to demo! 🎉**
