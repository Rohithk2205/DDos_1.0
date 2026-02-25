# COMPLETE SYSTEM ARCHITECTURE

## ASCII System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT REQUESTS                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      NGINX (Reverse Proxy)                       │
│  • SSL Termination  • Basic Rate Limiting  • Load Balancing     │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXPRESS.JS APPLICATION                        │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              DDoS PROTECTION PIPELINE                     │  │
│  │  1. IP Whitelist Check                                    │  │
│  │  2. Geo-Blocking                                          │  │
│  │  3. Emergency Mode Check                                  │  │
│  │  4. Sliding Window Rate Limiter                           │  │
│  │  5. Token Bucket Rate Limiter                             │  │
│  │  6. IP Reputation Filter                                  │  │
│  │  7. Global RPS Anomaly Detection                          │  │
│  │  8. Distributed Attack Detection                          │  │
│  │  9. Login Brute Force Detection                           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                     │
│                             ▼                                     │
│                    ┌─────────────────┐                           │
│                    │  API ENDPOINTS  │                           │
│                    └─────────────────┘                           │
└────────────┬───────────────────────────────────┬────────────────┘
             │                                   │
             ▼                                   ▼
┌─────────────────────────┐      ┌──────────────────────────────┐
│      REDIS CLUSTER      │      │      MySQL DATABASE          │
│                         │      │                              │
│ • Rate Limit Counters   │      │ • Attack Logs                │
│ • Token Buckets         │      │ • Blocked IP History         │
│ • IP Reputation Scores  │      │ • Login Attempts             │
│ • Global RPS Tracking   │      │ • Detection Events           │
│ • Blacklist/Whitelist   │      │ • Admin Users                │
│ • Pub/Sub Events        │      │ • System Configuration       │
└────────────┬────────────┘      └──────────────────────────────┘
             │
             │ Redis Pub/Sub
             │
             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   MONITORING SERVICE                             │
│  • Subscribes to Redis events                                   │
│  • Aggregates metrics every 1 second                            │
│  • Emits WebSocket events                                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Socket.io
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    REACT ADMIN DASHBOARD                         │
│  • Real-time metrics display                                    │
│  • Live charts and graphs                                       │
│  • Attack alerts                                                │
│  • Manual controls (Emergency Mode, IP blocking)                │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Explanation

### Request Processing Flow
1. **Client Request** → Nginx → Express App
2. **DDoS Pipeline** processes request through 9 detection layers
3. Each layer can:
   - Allow request (continue to next layer)
   - Block request (return 429/403)
   - Update metrics in Redis
4. **Allowed requests** reach API endpoints
5. **Blocked requests** logged to MySQL

### Real-time Monitoring Flow
1. **Detection Event** occurs (e.g., IP blocked)
2. Middleware publishes event to **Redis Pub/Sub** channel
3. **Monitoring Service** subscribes to Redis channels
4. Service aggregates data and emits **Socket.io** events
5. **React Dashboard** receives updates and refreshes UI

### Redis, MySQL, and WebSocket Interaction

**Redis (In-Memory, Real-time)**
- Stores ephemeral data (counters, scores)
- Pub/Sub for event broadcasting
- TTL-based automatic cleanup
- Sub-millisecond read/write

**MySQL (Persistent, Historical)**
- Stores attack logs for analysis
- Historical data for reporting
- Admin authentication
- Configuration persistence

**WebSocket (Socket.io)**
- Pushes real-time updates to dashboard
- Bidirectional communication
- Event-based architecture
- Auto-reconnection
