# COMPLETE IMPLEMENTATION GUIDE

## MODULE UI SPECIFICATIONS

### A) Sliding Window Rate Limiter Panel

**Metrics to Display:**
- Active IPs being tracked
- Requests blocked in last minute
- Current window size
- Average requests per IP

**Graph:** Line chart showing blocked requests over time

**Table:** Top 10 IPs by request count

**Red Alert Trigger:** When block rate > 50 requests/minute

**UI Data Format:**
```json
{
  "activeIPs": 456,
  "blockedRequests": 23,
  "windowSize": 60,
  "avgRequestsPerIP": 2.5,
  "topIPs": [
    {"ip": "192.168.1.100", "count": 150, "blocked": true}
  ]
}
```

### B) Token Bucket Monitor Panel

**Metrics to Display:**
- Total tokens consumed
- Active buckets
- Refill rate
- Depleted buckets count

**Graph:** Bar chart of token consumption by IP

**Table:** IPs with lowest token counts

**Red Alert Trigger:** When >80% of buckets depleted

**UI Data Format:**
```json
{
  "tokensConsumed": 45000,
  "activeBuckets": 450,
  "refillRate": 10,
  "depletedBuckets": 5
}
```

### C) IP Reputation Scoring Panel

**Metrics to Display:**
- Good IPs (score 70-100)
- Suspicious IPs (score 30-69)
- Malicious IPs (score 0-29)
- Average reputation score

**Graph:** Pie chart of IP categories

**Table:** Top 20 worst reputation IPs with scores

**Red Alert Trigger:** When malicious IPs > 10

**UI Data Format:**
```json
{
  "good": 400,
  "suspicious": 50,
  "malicious": 6,
  "avgScore": 75,
  "worstIPs": [
    {"ip": "192.168.1.100", "score": 25, "violations": 5}
  ]
}
```

### D) Global RPS Anomaly Detection Panel

**Metrics to Display:**
- Current RPS
- Baseline RPS (mean)
- Standard deviation
- Z-score
- Anomaly status

**Graph:** Real-time line chart with baseline overlay

**Table:** Recent anomaly events

**Red Alert Trigger:** When Z-score > 3.0

**UI Data Format:**
```json
{
  "currentRPS": 1500,
  "baseline": 500,
  "stdDev": 50,
  "zScore": 20.0,
  "anomalyDetected": true
}
```

### E) Distributed Attack Detection Panel

**Metrics to Display:**
- Unique IPs in last minute
- Total requests
- Average requests per IP
- Geographic distribution
- Alert status

**Graph:** World heatmap showing attack sources

**Table:** Countries with most attacking IPs

**Red Alert Trigger:** When unique IPs > 200 AND avg requests/IP < 10

**UI Data Format:**
```json
{
  "uniqueIPs": 500,
  "totalRequests": 2000,
  "avgPerIP": 4,
  "topCountries": [
    {"code": "CN", "count": 200},
    {"code": "RU", "count": 150}
  ],
  "alertActive": true
}
```

### F) Login Brute Force Detection Panel

**Metrics to Display:**
- Active brute force attempts
- Blocked IPs from brute force
- Most targeted usernames
- Success rate

**Graph:** Timeline of failed login attempts

**Table:** Recent brute force attempts with IP, username, count

**Red Alert Trigger:** When attempts > 5 from single IP in 5 minutes

**UI Data Format:**
```json
{
  "activeAttempts": 5,
  "blockedIPs": 2,
  "targetedUsernames": ["admin", "root"],
  "recentAttempts": [
    {"ip": "192.168.1.100", "username": "admin", "count": 10, "blocked": true}
  ]
}
```

### G) Emergency Mode Panel

**Metrics to Display:**
- Status (ON/OFF)
- Activated by (system/admin)
- Duration remaining
- Requests blocked during emergency
- Activation reason

**Controls:**
- Manual activate button
- Manual deactivate button
- Auto-deactivate timer

**Red Alert Trigger:** Always red when active

**UI Data Format:**
```json
{
  "active": true,
  "activatedBy": "system",
  "activatedAt": 1704067200000,
  "duration": 1800,
  "remaining": 1200,
  "requestsBlocked": 5000,
  "reason": "global_rps_exceeded"
}
```

---

## ATTACK SIMULATION MODE

### Using Artillery (Distributed Load)

```bash
# Install
npm install -g artillery

# Create scenario
cat > attack-scenario.yml << EOF
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 100
      name: "Sustained attack"
scenarios:
  - flow:
    - get:
        url: "/api/test"
EOF

# Run attack
artillery run attack-scenario.yml
```

### Using k6 (High RPS)

```javascript
// attack.js
import http from 'k6/http';
import { sleep } from 'k6';

export let options = {
  vus: 500,
  duration: '60s',
};

export default function() {
  http.get('http://localhost:3000/api/test');
  sleep(0.1);
}

// Run: k6 run attack.js
```

### Using Apache Bench (Simple)

```bash
# 10000 requests, 100 concurrent
ab -n 10000 -c 100 http://localhost:3000/api/test
```

### Distributed Attack Simulation (Multiple IPs)

```python
# distributed_attack.py
import requests
import threading
import random

def attack_from_ip(proxy):
    for _ in range(10):
        try:
            requests.get('http://localhost:3000/api/test', 
                        proxies={'http': proxy}, timeout=1)
        except:
            pass

# Use proxy list to simulate different IPs
proxies = ['proxy1:8080', 'proxy2:8080', ...]
threads = [threading.Thread(target=attack_from_ip, args=(p,)) for p in proxies]
for t in threads: t.start()
```

### Dashboard Reactions During Attack

1. **RPS Chart**: Spikes dramatically
2. **Active IPs Card**: Increases rapidly
3. **Blocked IPs Card**: Increments as IPs get blocked
4. **Alert Banner**: Appears with "Distributed attack detected"
5. **Distributed Panel**: Turns red, shows high unique IP count
6. **Anomaly Panel**: Triggers with high Z-score
7. **Emergency Mode**: Auto-activates if threshold exceeded
8. **Real-time Table**: Populates with blocked IPs

---

## DIFFERENCE FROM SIMPLE RATE LIMITER

| Feature | Simple Rate Limiter | Full DDoS Protection System |
|---------|-------------------|---------------------------|
| **Detection** | Single IP rate only | 7 detection mechanisms |
| **Visibility** | None | Real-time dashboard |
| **Intelligence** | None | IP reputation scoring |
| **Adaptability** | Fixed limits | Emergency mode, anomaly detection |
| **Attack Types** | Basic flooding | Distributed, brute force, anomaly |
| **Response** | Block IP | Multi-layer defense, graduated response |
| **Monitoring** | Logs only | Live WebSocket updates, charts |
| **Data Storage** | None | Redis + MySQL for analytics |
| **Geographic** | No | Geo-blocking support |
| **Coordination** | Single server | Distributed via Redis Pub/Sub |
| **Recovery** | Manual | Auto-expiry, reputation decay |
| **Reporting** | None | Historical attack logs, metrics |

### Key Architectural Differences

**Simple Rate Limiter:**
```
Request → Check counter → Block/Allow
```

**Full DDoS Protection:**
```
Request → Whitelist → Geo-Block → Emergency Check → 
Sliding Window → Token Bucket → Reputation → 
Anomaly Detection → Distributed Detection → 
Brute Force Check → Allow → 
Real-time Metrics → Dashboard Update
```

### Production-Level Features

1. **Multi-Layer Defense**: 9 sequential checks
2. **Real-time Monitoring**: 1-second update intervals
3. **Intelligent Scoring**: Reputation system with decay
4. **Adaptive Response**: Emergency mode auto-activation
5. **Distributed Coordination**: Redis Pub/Sub for multi-server
6. **Historical Analysis**: MySQL for attack forensics
7. **Visual Intelligence**: Live charts, heatmaps, alerts
8. **Manual Controls**: Admin can block/unblock, toggle emergency
9. **Attack Attribution**: Geo-location, user-agent tracking
10. **Graduated Response**: Temporary blocks, reputation penalties

This is a **production-grade security system**, not just rate limiting.
