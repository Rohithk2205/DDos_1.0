# 🎨 VISUAL DASHBOARD GUIDE

## What You'll See on http://localhost:5173

---

## 📸 Complete Dashboard Layout

```
╔═══════════════════════════════════════════════════════════════════╗
║  🛡️ DDoS Protection Dashboard                    [✓ ACTIVE]      ║
╠═══════════════════════════════════════════════════════════════════╣
║  ⚠️ DISTRIBUTED ATTACK: 342 unique IPs detected                   ║ ← Alert Banner
╠═══════════════════════════════════════════════════════════════════╣
║  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐         ║
║  │   RPS    │  │ Active   │  │ Blocked  │  │Emergency │         ║
║  │  1,247   │  │ IPs: 342 │  │ IPs: 18  │  │Mode: OFF │         ║
║  │  ▲ 12%   │  │  ▼ 5%    │  │ ▲ 200%   │  │ ✓ Normal │         ║
║  └──────────┘  └──────────┘  └──────────┘  └──────────┘         ║
╠═══════════════════════════════════════════════════════════════════╣
║  ┌─────────────────────────────┐  ┌─────────────────────────────┐║
║  │ 🔄 SLIDING WINDOW           │  │ 🪣 TOKEN BUCKET             │║
║  │ Window: 60s | Threshold: 100│  │ Capacity: 200 | Refill: 10/s│║
║  │ Violations: 23              │  │ Depleted: 15                │║
║  │                             │  │                             │║
║  │ ┌─────────────────────────┐ │  │ ┌─────────────────────────┐│║
║  │ │     Line Chart          │ │  │ │     Area Chart          ││║
║  │ │  ╱╲    ╱╲               │ │  │ │  ╱╲╲                    ││║
║  │ │ ╱  ╲  ╱  ╲──────────────│ │  │ │ ╱  ╲╲___                ││║
║  │ │╱    ╲╱    ╲             │ │  │ │╱    ╲╲╲╲╲___            ││║
║  │ │      Threshold Line ─ ─ │ │  │ │      Capacity Line ─ ─  ││║
║  │ └─────────────────────────┘ │  │ └─────────────────────────┘│║
║  │                             │  │                             │║
║  │ IP Address    | Requests    │  │ IP Address    | Tokens      │║
║  │ 192.168.1.45  | 156        │  │ 203.0.113.5   | 0 / 200    │║
║  │ 10.0.0.23     | 134        │  │ 198.51.100.8  | 12 / 200   │║
║  │ 172.16.0.8    | 112        │  │ 192.0.2.15    | 45 / 200   │║
║  └─────────────────────────────┘  └─────────────────────────────┘║
╠═══════════════════════════════════════════════════════════════════╣
║  ┌─────────────────────────────┐  ┌─────────────────────────────┐║
║  │ ⭐ IP REPUTATION             │  │ 📊 GLOBAL RPS ANOMALY       │║
║  │ Avg: 72/100 | Low Rep: 34   │  │ Current: 1,247 | Base: 980  │║
║  │ Blacklisted: 18             │  │ Deviation: +27.2%           │║
║  │                             │  │                             │║
║  │ ┌─────────────────────────┐ │  │ ┌─────────────────────────┐│║
║  │ │     Bar Chart           │ │  │ │   Multi-Line Chart      ││║
║  │ │  ▓▓                     │ │  │ │      ╱╲  ╱╲             ││║
║  │ │  ▓▓ ▓▓                  │ │  │ │     ╱  ╲╱  ╲            ││║
║  │ │  ▓▓ ▓▓ ▓▓               │ │  │ │    ╱        ╲           ││║
║  │ │  ▓▓ ▓▓ ▓▓ ▓▓            │ │  │ │   ╱          ╲          ││║
║  │ │  ▓▓ ▓▓ ▓▓ ▓▓ ▓▓         │ │  │ │  Threshold ─ ─ ─ ─ ─    ││║
║  │ │  IP1 IP2 IP3 IP4 IP5    │ │  │ │  Baseline ─ ─ ─ ─ ─     ││║
║  │ └─────────────────────────┘ │  │ └─────────────────────────┘│║
║  │                             │  │                             │║
║  │ IP Address    | Score       │  │ Status: ⚠️ WARNING          │║
║  │ 45.142.212.61 | 12         │  │ RPS above baseline          │║
║  │ 185.220.101.5 | 28         │  │                             │║
║  └─────────────────────────────┘  └─────────────────────────────┘║
╠═══════════════════════════════════════════════════════════════════╣
║  ┌─────────────────────────────┐  ┌─────────────────────────────┐║
║  │ 🌐 DISTRIBUTED ATTACK       │  │ 🔐 LOGIN BRUTE FORCE        │║
║  │ Unique IPs: 342 | Avg: 3.6  │  │ Failed Attempts: 47         │║
║  │ Threshold: 500 IPs          │  │ Blocked Accounts: 5         │║
║  │                             │  │                             │║
║  │ ┌─────────────────────────┐ │  │ ┌─────────────────────────┐│║
║  │ │     Line Chart          │ │  │ │     Bar Chart           ││║
║  │ │              ╱          │ │  │ │  ▓▓▓▓                   ││║
║  │ │            ╱╱           │ │  │ │  ▓▓▓▓ ▓▓▓                ││║
║  │ │          ╱╱             │ │  │ │  ▓▓▓▓ ▓▓▓ ▓▓             ││║
║  │ │        ╱╱               │ │  │ │  ▓▓▓▓ ▓▓▓ ▓▓             ││║
║  │ │  ─────╱                 │ │  │ │  IP1  IP2  IP3           ││║
║  │ └─────────────────────────┘ │  │ └─────────────────────────┘│║
║  │                             │  │                             │║
║  │ Detection Criteria:         │  │ IP Address    | Attempts    │║
║  │ ✓ Unique IPs > 500          │  │ 103.45.12.8   | 23 [BLOCKED]│║
║  │ ✓ Avg req/IP < 5            │  │ 185.220.5.9   | 15 [BLOCKED]│║
║  │ ✓ Geographic diversity      │  │ 91.203.5.14   | 9  [WARNING]│║
║  └─────────────────────────────┘  └─────────────────────────────┘║
╠═══════════════════════════════════════════════════════════════════╣
║  ┌───────────────────────────────────────────────────────────────┐║
║  │ 🚨 EMERGENCY MODE CONTROL                    [INACTIVE ✓]    │║
║  │                                                               │║
║  │ ┌──────────────────────┐  ┌──────────────────────────────┐  │║
║  │ │ Current Status       │  │ Auto-Trigger Threshold       │  │║
║  │ │                      │  │                              │  │║
║  │ │   ✓ INACTIVE         │  │   2,000 RPS                  │  │║
║  │ │                      │  │   Current: 1,247 RPS         │  │║
║  │ └──────────────────────┘  └──────────────────────────────┘  │║
║  │                                                               │║
║  │ Emergency Mode Restrictions:                                 │║
║  │ ✓ Rate limit reduced to 10 req/min                          │║
║  │ ✓ Token bucket capacity reduced to 50                       │║
║  │ ✓ Only whitelisted IPs allowed                              │║
║  │ ✓ All new IPs auto-blocked                                  │║
║  │                                                               │║
║  │ [🚨 ACTIVATE EMERGENCY MODE]  [✓ DEACTIVATE EMERGENCY MODE] │║
║  └───────────────────────────────────────────────────────────────┘║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## 🎨 Color Scheme

### Status Indicators:
- 🟢 **Green** = Normal, Active, Safe
- 🟡 **Yellow** = Warning, Elevated
- 🔴 **Red** = Critical, Blocked, Emergency

### Chart Colors:
- **Blue (#60a5fa)** = Primary data (requests, RPS, tokens)
- **Red (#ef4444)** = Thresholds, violations, blocks
- **Green (#10b981)** = Baselines, capacity, normal
- **Orange (#f59e0b)** = Warnings, averages

### Background:
- **Dark theme** (#0f172a, #1e293b, #334155)
- **Professional gradient** backgrounds
- **Glassmorphism** effects

---

## 📊 Chart Types by Panel

| Panel | Chart Type | X-Axis | Y-Axis | Lines/Bars |
|-------|------------|--------|--------|------------|
| Sliding Window | Line | Time | Requests | 1 line + threshold |
| Token Bucket | Area | Time | Tokens | Filled area |
| Reputation | Bar | IP Address | Score | Multiple bars |
| Global RPS | Multi-line | Time | RPS | 4 lines |
| Distributed | Line | Time | Unique IPs | 1 line |
| Brute Force | Bar | IP Address | Attempts | Multiple bars |

---

## 📋 Table Structures

### Sliding Window Table:
```
┌──────────────┬──────────┬──────────┐
│ IP Address   │ Requests │ Time     │
├──────────────┼──────────┼──────────┤
│ 192.168.1.45 │ 156      │ 14:23:45 │
│ 10.0.0.23    │ 134      │ 14:23:42 │
│ 172.16.0.8   │ 112      │ 14:23:40 │
└──────────────┴──────────┴──────────┘
```

### Token Bucket Table:
```
┌──────────────┬──────────┬──────────┐
│ IP Address   │ Tokens   │ Time     │
├──────────────┼──────────┼──────────┤
│ 203.0.113.5  │ 0 / 200  │ 14:23:45 │
│ 198.51.100.8 │ 12 / 200 │ 14:23:42 │
└──────────────┴──────────┴──────────┘
```

### Reputation Table:
```
┌──────────────┬───────┬────────────┬──────────────┐
│ IP Address   │ Score │ Violations │ Failed Logins│
├──────────────┼───────┼────────────┼──────────────┤
│ 45.142.212.61│ 12    │ 8          │ 2            │
│ 185.220.101.5│ 28    │ 5          │ 1            │
└──────────────┴───────┴────────────┴──────────────┘
```

### Brute Force Table:
```
┌──────────────┬──────────┬──────────┬──────────┐
│ IP Address   │ Attempts │ Time     │ Status   │
├──────────────┼──────────┼──────────┼──────────┤
│ 103.45.12.8  │ 23       │ 14:23:45 │ BLOCKED  │
│ 185.220.5.9  │ 15       │ 14:23:42 │ BLOCKED  │
│ 91.203.5.14  │ 9        │ 14:23:40 │ WARNING  │
└──────────────┴──────────┴──────────┴──────────┘
```

---

## 🎭 Animation Effects

### Real-time Updates:
- **Charts**: Smooth line/bar animations
- **Numbers**: Count-up animations
- **Tables**: Fade-in for new entries
- **Alerts**: Slide-down from top
- **Status**: Pulse effect when critical

### Hover Effects:
- **Cards**: Lift up slightly
- **Buttons**: Scale up + color change
- **Table rows**: Background highlight
- **Chart points**: Tooltip appears

---

## 🚨 Alert Banner States

### Normal (No alerts):
```
(No banner visible)
```

### Warning:
```
┌─────────────────────────────────────────────────┐
│ ⚠️ Rate Limit: 192.168.1.45 (156 requests)     │
└─────────────────────────────────────────────────┘
```

### Critical:
```
┌─────────────────────────────────────────────────┐
│ 🚨 DISTRIBUTED ATTACK: 547 unique IPs detected  │
└─────────────────────────────────────────────────┘
```

### Emergency:
```
┌─────────────────────────────────────────────────┐
│ 🚨 EMERGENCY MODE ACTIVATED - RPS: 2,145        │
└─────────────────────────────────────────────────┘
```

---

## 📱 Responsive Layout

### Desktop (1920x1080):
- 2 columns of panels
- Full-width emergency panel
- Large charts

### Laptop (1366x768):
- 2 columns (slightly narrower)
- Scrollable content
- Medium charts

### Tablet (768x1024):
- 1 column layout
- Stacked panels
- Smaller charts

---

## 🎯 Interactive Elements

### Clickable:
- ✅ Emergency mode buttons
- ✅ Unblock IP buttons (in tables)
- ✅ Chart tooltips (hover)
- ✅ Metric cards (hover effects)

### Real-time:
- ✅ All charts update every 1-2 seconds
- ✅ Tables refresh on new data
- ✅ Metrics count up/down
- ✅ Status indicators change color

---

## 🔍 What to Look For

### When Dashboard Loads:
1. ✅ Header with title and status badge
2. ✅ 4 metric cards showing "0" initially
3. ✅ 7 panels visible (may need to scroll)
4. ✅ Each panel has a chart area
5. ✅ Each panel has a table
6. ✅ Tables show "No data" messages
7. ✅ No error messages

### After Running Attack:
1. ✅ Alert banner appears at top
2. ✅ Metric cards update with numbers
3. ✅ Charts populate with lines/bars
4. ✅ Tables fill with IP addresses
5. ✅ Status indicators change color
6. ✅ Numbers animate/count up
7. ✅ Updates happen every second

---

## ✅ Visual Verification

### Check Each Panel Has:
- [ ] Title with emoji icon
- [ ] Status indicator (colored dot)
- [ ] Key metrics displayed
- [ ] Chart with axes and labels
- [ ] Data table with headers
- [ ] Proper spacing and alignment
- [ ] No overlapping elements
- [ ] Readable text

### Check Overall Dashboard:
- [ ] Professional dark theme
- [ ] Consistent spacing
- [ ] Aligned panels
- [ ] Smooth animations
- [ ] No visual glitches
- [ ] Responsive to window size
- [ ] No console errors (F12)

---

## 🎉 Success Indicators

You'll know it's working when you see:

✅ **All 7 panels visible** on one page
✅ **Charts with actual data** (not empty)
✅ **Tables with IP addresses** listed
✅ **Numbers updating** in real-time
✅ **Alert banner** appearing on attacks
✅ **Status indicators** changing colors
✅ **Smooth animations** throughout

---

**This is what you should see on http://localhost:5173!**
