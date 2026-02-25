# 🧪 COMPLETE TESTING GUIDE

## All Attack Scenarios with Expected Dashboard Behavior

---

## Prerequisites

✅ Backend running on http://localhost:3000
✅ Frontend running on http://localhost:5173
✅ Redis running on port 6379
✅ Dashboard open in browser

---

## Test 1: Sliding Window Rate Limiter

### Attack Command:
```bash
cd attack-simulation
npm run distributed
```

### What Happens:
- 1000 unique IPs send requests
- Some IPs exceed 100 requests in 60 seconds
- Those IPs get blocked

### Dashboard Changes:
- **Sliding Window Panel**: Line chart shows spike
- **Violations Table**: Shows blocked IPs with request counts
- **Blocked IPs Card**: Number increases
- **Alert Banner**: "⚠️ Rate Limit: 192.168.x.x (156 req)"

### Expected Values:
- Violations: 20-50 IPs
- Chart: Spikes above red threshold line (100)
- Table: Top 5 violating IPs listed

---

## Test 2: Token Bucket Depletion

### Attack Command:
```bash
cd attack-simulation
npm run burst
```

### What Happens:
- 4 IPs send rapid-fire requests
- Token buckets deplete quickly
- IPs blocked when tokens = 0

### Dashboard Changes:
- **Token Bucket Panel**: Area chart drops to zero
- **Depleted Table**: Shows IPs with 0 tokens
- **Alert Banner**: "⚠️ Token Depleted: 203.0.113.5"

### Expected Values:
- Depleted IPs: 4
- Chart: Area drops from 200 to 0
- Table: Shows "0 / 200" tokens

---

## Test 3: IP Reputation Scoring

### Attack Command:
```bash
# Run multiple attacks from same IPs
npm run burst
# Wait 5 seconds
npm run burst
```

### What Happens:
- IPs accumulate violations
- Reputation scores decrease
- Auto-block when score < 20

### Dashboard Changes:
- **Reputation Panel**: Bar chart shows low scores
- **Low Rep Table**: Lists IPs with scores
- **Alert Banner**: "🚫 Low Reputation: 45.142.212.61 (score: 12)"

### Expected Values:
- Low Rep IPs: 5-10
- Scores: 0-30 (red zone)
- Auto-blocked: Yes

---

## Test 4: Global RPS Anomaly

### Attack Command:
```bash
cd attack-simulation
npm run high-rps
```

### What Happens:
- 3000 requests sent simultaneously
- RPS spikes above threshold (1500)
- May trigger emergency mode (2000+)

### Dashboard Changes:
- **Global RPS Panel**: Multi-line chart spikes
- **Current RPS**: Shows high value (1500-2500)
- **Status**: "🚨 CRITICAL - Above threshold"
- **Emergency Mode Card**: May turn ON

### Expected Values:
- Current RPS: 1500-2500
- Deviation: +50% to +150%
- Chart: Blue line crosses red threshold

---

## Test 5: Distributed Attack Detection

### Attack Command:
```bash
cd attack-simulation
npm run distributed
```

### What Happens:
- 1000 unique IPs detected
- Average 3-5 requests per IP (low-rate)
- Pattern matches distributed attack

### Dashboard Changes:
- **Distributed Panel**: Line chart shows IP spike
- **Unique IPs**: 500-1000
- **Avg Req/IP**: 2-5
- **Alert Banner**: "🚨 DISTRIBUTED ATTACK: 547 IPs"
- **Detection Criteria**: Shows "DISTRIBUTED ATTACK PATTERN DETECTED"

### Expected Values:
- Unique IPs: 500-1000
- Avg Req/IP: 2-5 (below threshold)
- Pattern: LOW_RATE_DISTRIBUTED

---

## Test 6: Login Brute Force

### Attack Command:
```bash
cd attack-simulation
npm run brute-force
```

### What Happens:
- 5 IPs attempt login 100 times each
- Failed login attempts logged
- IPs blocked after 10 attempts

### Dashboard Changes:
- **Brute Force Panel**: Bar chart shows attempts
- **Attempts Table**: Lists attacking IPs
- **Alert Banner**: "🚨 BRUTE FORCE: 103.45.12.8 (23 attempts)"

### Expected Values:
- Failed Attempts: 50-100
- Attacking IPs: 5
- Status: BLOCKED (red badge)

---

## Test 7: Emergency Mode Activation

### Attack Command:
```bash
cd attack-simulation
npm run high-rps
```

### What Happens:
- RPS exceeds 2000
- Emergency mode auto-activates
- All restrictions applied

### Dashboard Changes:
- **Emergency Panel**: Status turns "🚨 ACTIVE"
- **Emergency Mode Card**: Turns RED with pulse animation
- **Header Badge**: "🚨 EMERGENCY MODE"
- **All Panels**: Status indicators turn red
- **Alert Banner**: "🚨 EMERGENCY MODE ACTIVATED - RPS: 2145"

### Expected Values:
- Status: ACTIVE
- Activated timestamp shown
- Manual deactivate button enabled

---

## Test 8: Manual Emergency Mode

### Steps:
1. Open dashboard: http://localhost:5173
2. Scroll to Emergency Mode Panel (bottom)
3. Click "🚨 ACTIVATE EMERGENCY MODE" button

### Dashboard Changes:
- Emergency mode activates immediately
- All panels show red status
- Restrictions info displayed

### To Deactivate:
- Click "✓ DEACTIVATE EMERGENCY MODE" button

---

## Test 9: Real-time Updates

### Steps:
1. Open dashboard in browser
2. Open browser console (F12)
3. Run any attack simulation
4. Watch console for WebSocket events

### Expected Console Output:
```
✓ Connected to backend
RATE_LIMIT_VIOLATION {ip: "192.168.1.1", count: 156}
TOKEN_DEPLETED {ip: "203.0.113.5", tokens: 0}
metrics:update {rps: 1247, activeIPs: 342, blockedIPs: 18}
```

### Dashboard Behavior:
- Updates every 1 second
- Charts animate smoothly
- Tables update in real-time
- No page refresh needed

---

## Test 10: Multiple Simultaneous Attacks

### Attack Commands (Run in separate terminals):
```bash
# Terminal 1
npm run distributed

# Terminal 2 (wait 5 seconds)
npm run brute-force

# Terminal 3 (wait 5 seconds)
npm run burst
```

### Dashboard Changes:
- **All panels active simultaneously**
- Multiple alerts in banner
- All charts showing activity
- Blocked IPs increasing rapidly

### Expected Values:
- RPS: 1000-2000
- Active IPs: 500-1000
- Blocked IPs: 50-100
- Multiple detection mechanisms triggered

---

## Verification Checklist

After running tests, verify:

✅ **Sliding Window Panel**
- [ ] Line chart populated
- [ ] Violations table has entries
- [ ] Red threshold line visible

✅ **Token Bucket Panel**
- [ ] Area chart shows token levels
- [ ] Depleted IPs listed in table
- [ ] Chart drops to zero during burst

✅ **Reputation Panel**
- [ ] Bar chart shows IP scores
- [ ] Low reputation IPs listed
- [ ] Scores below 20 marked red

✅ **Global RPS Panel**
- [ ] Multi-line chart with 4 lines
- [ ] Current RPS displayed
- [ ] Deviation percentage shown
- [ ] Status indicator correct

✅ **Distributed Panel**
- [ ] Unique IP count displayed
- [ ] Avg req/IP calculated
- [ ] Detection criteria shown
- [ ] Alert triggers at 500+ IPs

✅ **Brute Force Panel**
- [ ] Bar chart shows attempts
- [ ] Attacking IPs in table
- [ ] BLOCKED status badges

✅ **Emergency Panel**
- [ ] Status display working
- [ ] Manual buttons functional
- [ ] Restrictions info visible

✅ **Top Metrics Cards**
- [ ] RPS updates every second
- [ ] Active IPs count correct
- [ ] Blocked IPs count correct
- [ ] Emergency mode badge correct

✅ **Alert Banner**
- [ ] Appears on attacks
- [ ] Shows latest alert
- [ ] Auto-updates

---

## Performance Benchmarks

### Expected Response Times:
- Detection latency: < 5ms
- WebSocket update: 50-100ms
- Dashboard render: < 100ms
- Chart animation: 60 FPS

### Expected Throughput:
- Backend: 1000+ RPS
- Redis: 10,000+ ops/sec
- WebSocket: 100+ concurrent connections

---

## Troubleshooting Tests

### No data in charts?
```bash
# Check backend logs
cd backend
npm start
# Look for "✓ Redis connected"
```

### WebSocket not connecting?
```bash
# Check browser console (F12)
# Should see: "✓ Connected to backend"
```

### Attack simulation not working?
```bash
# Check if backend is responding
curl http://localhost:3000/api/data
# Should return JSON
```

### Charts not updating?
```bash
# Refresh page
# Check Network tab for WebSocket connection
# Should see "ws://localhost:3000" connected
```

---

## Success Criteria

✅ All 7 panels visible
✅ All charts rendering
✅ Real-time updates working
✅ Attack simulations trigger alerts
✅ Tables populate with data
✅ Emergency mode activates
✅ No console errors

---

**Test all scenarios to demonstrate complete system functionality!**
