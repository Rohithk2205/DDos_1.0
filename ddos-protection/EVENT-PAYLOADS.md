// PRODUCTION EVENT PAYLOAD SPECIFICATIONS

// 1. TRAFFIC UPDATE (Every 1 second)
{
  "type": "metrics:update",
  "payload": {
    "rps": 1247,
    "activeIPs": 342,
    "blockedIPs": 18,
    "emergencyMode": false,
    "timestamp": 1771435601229,
    "uptime": 3600000
  }
}

// 2. DISTRIBUTED ATTACK DETECTED
{
  "type": "DISTRIBUTED_ATTACK_DETECTED",
  "payload": {
    "uniqueIPCount": 847,
    "avgReqPerIP": 3.2,
    "spikeMultiplier": "4.2",
    "pattern": "LOW_RATE_DISTRIBUTED_SPIKE",
    "emergencyActivated": true,
    "severity": "HIGH",
    "timestamp": 1771435601229,
    "duration": 60000,
    "geoDistribution": {
      "countries": 15,
      "topCountries": ["CN", "RU", "US"]
    }
  }
}

// 3. IP BLOCKED
{
  "type": "IP_BLOCKED",
  "payload": {
    "ip": "192.168.1.100",
    "reason": "RATE_LIMIT_VIOLATION",
    "violationType": "SLIDING_WINDOW",
    "requestCount": 156,
    "threshold": 100,
    "reputationScore": 45,
    "timestamp": 1771435601229,
    "blockDuration": 3600000,
    "previousViolations": 3
  }
}

// 4. BRUTE FORCE DETECTED
{
  "type": "BRUTE_FORCE_DETECTED",
  "payload": {
    "ip": "103.45.12.8",
    "attempts": 23,
    "threshold": 10,
    "usernames": ["admin", "root", "user"],
    "timeWindow": 300000,
    "lockoutDuration": 900000,
    "timestamp": 1771435601229,
    "pattern": "CREDENTIAL_STUFFING"
  }
}

// 5. EMERGENCY MODE ACTIVATED
{
  "type": "EMERGENCY_ACTIVATED",
  "payload": {
    "trigger": "HIGH_RPS",
    "rps": 2145,
    "threshold": 2000,
    "restrictions": {
      "rateLimitReduced": true,
      "tokenCapacityReduced": true,
      "whitelistOnly": true,
      "newIPsBlocked": true
    },
    "duration": 600000,
    "timestamp": 1771435601229,
    "autoActivated": true
  }
}

// 6. EMERGENCY MODE DEACTIVATED
{
  "type": "EMERGENCY_DEACTIVATED",
  "payload": {
    "reason": "MANUAL_OVERRIDE",
    "activeDuration": 180000,
    "ipsBlockedDuringEmergency": 247,
    "timestamp": 1771435601229,
    "normalOperationResumed": true
  }
}

// 7. TOKEN BUCKET DEPLETED
{
  "type": "TOKEN_DEPLETED",
  "payload": {
    "ip": "203.0.113.5",
    "tokens": 0,
    "capacity": 200,
    "refillRate": 10,
    "estimatedRefillTime": 20000,
    "burstPattern": true,
    "timestamp": 1771435601229
  }
}

// 8. REPUTATION SCORE UPDATE
{
  "type": "REPUTATION_UPDATE",
  "payload": {
    "ip": "45.142.212.61",
    "score": 12,
    "previousScore": 25,
    "violations": 8,
    "failedLogins": 2,
    "tokenDepletions": 3,
    "autoBlocked": true,
    "timestamp": 1771435601229,
    "factors": {
      "rateLimitViolations": -30,
      "failedLogins": -30,
      "tokenDepletions": -15,
      "timeDecay": +8
    }
  }
}

// 9. GLOBAL RPS ANOMALY
{
  "type": "GLOBAL_RPS_ANOMALY",
  "payload": {
    "currentRPS": 1847,
    "baseline": 980,
    "threshold": 1500,
    "deviation": 88.5,
    "anomalyType": "TRAFFIC_SPIKE",
    "severity": "HIGH",
    "duration": 120000,
    "timestamp": 1771435601229,
    "predictedPeak": 2200
  }
}

// 10. SYSTEM HEALTH UPDATE
{
  "type": "SYSTEM_HEALTH",
  "payload": {
    "redis": {
      "connected": true,
      "latency": 2,
      "memory": "45MB"
    },
    "mysql": {
      "connected": true,
      "queries": 1247,
      "slowQueries": 0
    },
    "websocket": {
      "connections": 3,
      "events": 15420
    },
    "timestamp": 1771435601229
  }
}