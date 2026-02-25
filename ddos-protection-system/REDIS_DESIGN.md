# REDIS KEY DESIGN FOR LIVE DASHBOARD

## Key Naming Convention
Format: `{module}:{identifier}:{metric}`

## 1. Sliding Window Rate Limiter

```
Key: ratelimit:sliding:{ip}
Type: Sorted Set (ZSET)
Value: timestamp → request_id
TTL: 60 seconds
Purpose: Track requests in time window

Example:
ZADD ratelimit:sliding:192.168.1.100 1704067200000 "req_abc123"
ZCOUNT ratelimit:sliding:192.168.1.100 -inf +inf
```

## 2. Token Bucket Rate Limiter

```
Key: ratelimit:bucket:{ip}
Type: Hash
Fields:
  - tokens: current token count
  - lastRefill: timestamp of last refill
TTL: 300 seconds
Purpose: Token bucket algorithm state

Example:
HSET ratelimit:bucket:192.168.1.100 tokens 50 lastRefill 1704067200
HINCRBY ratelimit:bucket:192.168.1.100 tokens -1
```

## 3. IP Reputation Scoring

```
Key: reputation:score:{ip}
Type: Hash
Fields:
  - score: current reputation score (0-100)
  - violations: count of violations
  - lastViolation: timestamp
  - category: good/suspicious/malicious
TTL: 86400 seconds (24 hours)

Example:
HSET reputation:score:192.168.1.100 score 75 violations 2 category "suspicious"
HINCRBY reputation:score:192.168.1.100 violations 1
```

```
Key: reputation:top
Type: Sorted Set
Value: ip → score
Purpose: Leaderboard of worst IPs

Example:
ZADD reputation:top 25 "192.168.1.100"
ZRANGE reputation:top 0 9 WITHSCORES
```

## 4. Global RPS Tracking

```
Key: metrics:rps:global
Type: Sorted Set
Value: timestamp → request_count
TTL: 300 seconds
Purpose: Track global requests per second

Example:
ZADD metrics:rps:global 1704067200 1234
ZRANGE metrics:rps:global -60 -1 WITHSCORES
```

```
Key: metrics:rps:current
Type: String
Value: current RPS count
TTL: 2 seconds
Purpose: Real-time RPS counter

Example:
INCR metrics:rps:current
GET metrics:rps:current
```

## 5. Unique IP Tracking

```
Key: metrics:active_ips
Type: Set
Value: IP addresses
TTL: 60 seconds
Purpose: Track unique active IPs

Example:
SADD metrics:active_ips "192.168.1.100"
SCARD metrics:active_ips
```

```
Key: metrics:ip_requests:{ip}
Type: String
Value: request count
TTL: 60 seconds
Purpose: Per-IP request counter

Example:
INCR metrics:ip_requests:192.168.1.100
GET metrics:ip_requests:192.168.1.100
```

## 6. Distributed Attack Detection

```
Key: distributed:ips
Type: Sorted Set
Value: ip → request_count
TTL: 60 seconds
Purpose: Track many IPs with low traffic

Example:
ZINCRBY distributed:ips 1 "192.168.1.100"
ZCARD distributed:ips
ZRANGE distributed:ips 0 -1 WITHSCORES
```

```
Key: distributed:alert
Type: String
Value: 1 (active) or 0 (inactive)
TTL: 300 seconds
Purpose: Distributed attack flag

Example:
SET distributed:alert 1 EX 300
GET distributed:alert
```

## 7. Login Brute Force Detection

```
Key: bruteforce:login:{ip}
Type: Sorted Set
Value: timestamp → attempt_id
TTL: 900 seconds (15 minutes)
Purpose: Track failed login attempts

Example:
ZADD bruteforce:login:192.168.1.100 1704067200000 "attempt_1"
ZCOUNT bruteforce:login:192.168.1.100 -inf +inf
```

```
Key: bruteforce:username:{username}
Type: Sorted Set
Value: timestamp → ip
TTL: 900 seconds
Purpose: Track attempts per username

Example:
ZADD bruteforce:username:admin 1704067200000 "192.168.1.100"
```

## 8. Blacklist/Whitelist

```
Key: blacklist:ip
Type: Set
Value: IP addresses
TTL: None (persistent)
Purpose: Permanently blocked IPs

Example:
SADD blacklist:ip "192.168.1.100"
SISMEMBER blacklist:ip "192.168.1.100"
```

```
Key: blacklist:temp:{ip}
Type: String
Value: reason
TTL: 3600 seconds (1 hour)
Purpose: Temporary blocks

Example:
SET blacklist:temp:192.168.1.100 "rate_limit_exceeded" EX 3600
```

```
Key: whitelist:ip
Type: Set
Value: IP addresses
TTL: None
Purpose: Trusted IPs (bypass all checks)

Example:
SADD whitelist:ip "10.0.0.1"
```

## 9. Emergency Mode

```
Key: emergency:mode
Type: String
Value: 1 (active) or 0 (inactive)
TTL: 1800 seconds (30 minutes)
Purpose: Emergency mode flag

Example:
SET emergency:mode 1 EX 1800
GET emergency:mode
```

```
Key: emergency:activated_at
Type: String
Value: timestamp
TTL: 1800 seconds
Purpose: Track when emergency mode started

Example:
SET emergency:activated_at 1704067200 EX 1800
```

## 10. Anomaly Detection

```
Key: anomaly:baseline
Type: Hash
Fields:
  - mean: average RPS
  - stddev: standard deviation
  - threshold: anomaly threshold
TTL: None (updated periodically)

Example:
HSET anomaly:baseline mean 500 stddev 50 threshold 3.0
```

```
Key: anomaly:detected
Type: String
Value: 1 (anomaly) or 0 (normal)
TTL: 60 seconds
Purpose: Current anomaly status

Example:
SET anomaly:detected 1 EX 60
```

## 11. Pub/Sub Channels

```
Channel: ddos:events
Purpose: Broadcast all DDoS events
Message Format: JSON

Channel: ddos:blocks
Purpose: IP block notifications

Channel: ddos:emergency
Purpose: Emergency mode changes

Channel: ddos:metrics
Purpose: Real-time metrics updates
```

## Redis Commands Summary

| Operation | Command | Use Case |
|-----------|---------|----------|
| Rate limit check | ZCOUNT | Count requests in window |
| Token bucket | HINCRBY | Decrement tokens |
| Reputation update | ZADD | Update score leaderboard |
| RPS tracking | INCR | Increment counter |
| Active IPs | SADD, SCARD | Track unique IPs |
| Blacklist check | SISMEMBER | Check if IP blocked |
| Pub/Sub | PUBLISH | Broadcast events |
| TTL management | EXPIRE | Auto-cleanup |

## Performance Considerations

- Use pipelining for batch operations
- Use SCAN instead of KEYS for production
- Set appropriate TTLs to prevent memory bloat
- Use Redis Cluster for horizontal scaling
- Monitor memory usage with INFO command
