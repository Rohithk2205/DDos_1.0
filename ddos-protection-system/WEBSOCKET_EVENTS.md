# WEBSOCKET EVENT DESIGN

## Event Architecture

All events follow this structure:
```javascript
{
  event: "event_name",
  timestamp: 1704067200000,
  data: { /* event-specific payload */ }
}
```

## Client → Server Events

### 1. authenticate
```javascript
{
  event: "authenticate",
  data: {
    token: "jwt_token_here"
  }
}
```

### 2. subscribe
```javascript
{
  event: "subscribe",
  data: {
    channels: ["metrics", "attacks", "blocks"]
  }
}
```

## Server → Client Events

### 1. traffic:update (Every 1 second)
```javascript
{
  event: "traffic:update",
  timestamp: 1704067200000,
  data: {
    currentRPS: 1234,
    activeIPs: 456,
    blockedIPs: 23,
    totalRequests: 567890,
    avgResponseTime: 45
  }
}
```

### 2. ip:block
```javascript
{
  event: "ip:block",
  timestamp: 1704067200000,
  data: {
    ip: "192.168.1.100",
    reason: "rate_limit_exceeded",
    blockType: "temporary",
    duration: 3600,
    requestCount: 150,
    severity: "high"
  }
}
```

### 3. ip:unblock
```javascript
{
  event: "ip:unblock",
  timestamp: 1704067200000,
  data: {
    ip: "192.168.1.100",
    blockedDuration: 3600
  }
}
```

### 4. emergency:on
```javascript
{
  event: "emergency:on",
  timestamp: 1704067200000,
  data: {
    reason: "global_rps_exceeded",
    threshold: 1000,
    currentRPS: 1500,
    activatedBy: "system",
    duration: 1800
  }
}
```

### 5. emergency:off
```javascript
{
  event: "emergency:off",
  timestamp: 1704067200000,
  data: {
    duration: 1800,
    requestsBlocked: 5000,
    deactivatedBy: "admin"
  }
}
```

### 6. brute:detected
```javascript
{
  event: "brute:detected",
  timestamp: 1704067200000,
  data: {
    ip: "192.168.1.100",
    username: "admin",
    attemptCount: 10,
    timeWindow: 300,
    action: "blocked"
  }
}
```

### 7. distributed:attack
```javascript
{
  event: "distributed:attack",
  timestamp: 1704067200000,
  data: {
    uniqueIPs: 500,
    totalRequests: 2000,
    avgRequestsPerIP: 4,
    topCountries: ["CN", "RU", "US"],
    severity: "critical"
  }
}
```

### 8. anomaly:detected
```javascript
{
  event: "anomaly:detected",
  timestamp: 1704067200000,
  data: {
    metric: "global_rps",
    currentValue: 1500,
    baseline: 500,
    stdDev: 50,
    zScore: 20.0,
    severity: "critical"
  }
}
```

### 9. reputation:update
```javascript
{
  event: "reputation:update",
  timestamp: 1704067200000,
  data: {
    ip: "192.168.1.100",
    oldScore: 75,
    newScore: 50,
    violations: 3,
    category: "suspicious"
  }
}
```

### 10. ratelimit:exceeded
```javascript
{
  event: "ratelimit:exceeded",
  timestamp: 1704067200000,
  data: {
    ip: "192.168.1.100",
    limiterType: "sliding_window",
    limit: 100,
    actual: 150,
    endpoint: "/api/data"
  }
}
```

### 11. metrics:realtime (Every 1 second)
```javascript
{
  event: "metrics:realtime",
  timestamp: 1704067200000,
  data: {
    rps: {
      current: 1234,
      history: [1200, 1210, 1220, 1234] // Last 60 seconds
    },
    slidingWindow: {
      activeIPs: 456,
      blockedRequests: 23
    },
    tokenBucket: {
      activeIPs: 450,
      tokensConsumed: 45000
    },
    reputation: {
      goodIPs: 400,
      suspiciousIPs: 50,
      maliciousIPs: 6
    },
    distributed: {
      uniqueIPs: 456,
      lowRateIPs: 200
    },
    bruteForce: {
      activeAttempts: 5,
      blockedIPs: 2
    }
  }
}
```

### 12. attack:summary
```javascript
{
  event: "attack:summary",
  timestamp: 1704067200000,
  data: {
    totalAttacks: 150,
    attacksByType: {
      rate_limit: 100,
      distributed: 30,
      brute_force: 15,
      anomaly: 5
    },
    topAttackers: [
      { ip: "192.168.1.100", count: 50 },
      { ip: "192.168.1.101", count: 30 }
    ],
    timeRange: "last_hour"
  }
}
```

### 13. system:alert
```javascript
{
  event: "system:alert",
  timestamp: 1704067200000,
  data: {
    level: "critical",
    title: "High Traffic Detected",
    message: "Global RPS exceeded threshold",
    action: "emergency_mode_activated"
  }
}
```

### 14. config:update
```javascript
{
  event: "config:update",
  timestamp: 1704067200000,
  data: {
    setting: "rate_limit_default",
    oldValue: 100,
    newValue: 150,
    updatedBy: "admin"
  }
}
```

## Event Emission Flow

```
Detection Middleware
        ↓
Redis PUBLISH (ddos:events)
        ↓
Monitoring Service (Redis SUBSCRIBE)
        ↓
Aggregate & Process
        ↓
Socket.io EMIT
        ↓
React Dashboard (Socket.io client)
        ↓
Update UI Components
```

## Update Frequencies

| Event Type | Frequency | Priority |
|------------|-----------|----------|
| traffic:update | 1 second | High |
| metrics:realtime | 1 second | High |
| ip:block | Immediate | Critical |
| emergency:on/off | Immediate | Critical |
| brute:detected | Immediate | High |
| distributed:attack | 5 seconds | High |
| anomaly:detected | Immediate | Critical |
| reputation:update | 10 seconds | Medium |
| attack:summary | 60 seconds | Low |

## Error Events

### error:auth
```javascript
{
  event: "error:auth",
  timestamp: 1704067200000,
  data: {
    message: "Authentication failed",
    code: "INVALID_TOKEN"
  }
}
```

### error:connection
```javascript
{
  event: "error:connection",
  timestamp: 1704067200000,
  data: {
    message: "Connection lost",
    reconnectIn: 5000
  }
}
```
