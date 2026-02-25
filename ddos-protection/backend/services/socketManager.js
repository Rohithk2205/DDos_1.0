const { subscriber } = require('./redis');

let io;
let isInitialized = false;

const initSocket = (socketIO) => {
  if (isInitialized) return;
  
  io = socketIO;
  
  // Connection handling
  io.on('connection', (socket) => {
    console.log(`✓ Dashboard connected: ${socket.id}`);
    socket.join('admin-room');
    
    // Send current state immediately on connection
    sendCurrentState(socket);
    
    // Heartbeat
    const heartbeat = setInterval(() => {
      socket.emit('heartbeat', { timestamp: Date.now() });
    }, 30000);
    
    socket.on('disconnect', (reason) => {
      console.log(`✗ Dashboard disconnected: ${socket.id} (${reason})`);
      clearInterval(heartbeat);
    });
    
    socket.on('error', (error) => {
      console.error(`Socket error: ${socket.id}`, error);
    });
  });

  // Redis Pub/Sub with error handling
  subscriber.subscribe('ddos:events', 'ddos:metrics', 'ddos:emergency', 'ddos:attacks');
  
  subscriber.on('message', (channel, message) => {
    try {
      const data = JSON.parse(message);
      
      // Emit to all connected clients
      io.to('admin-room').emit(data.type, data.payload);
      
      // Store last known state for new connections
      updateLastKnownState(data.type, data.payload);
      
    } catch (err) {
      console.error('Socket message parse error:', err);
    }
  });

  subscriber.on('error', (err) => {
    console.error('Redis subscriber error:', err);
  });

  isInitialized = true;
};

// Store last known state for immediate delivery to new connections
const lastKnownState = {
  metrics: { rps: 0, activeIPs: 0, blockedIPs: 0, emergencyMode: false },
  slidingWindow: { violations: [], chartData: [] },
  tokenBucket: { depleted: [], chartData: [] },
  reputation: { lowRepIPs: [], avgScore: 100 },
  globalRPS: { chartData: [] },
  distributed: { uniqueIPs: 0, avgReqPerIP: 0, chartData: [] },
  bruteForce: { attempts: [] },
  emergency: { active: false, activatedAt: null }
};

const updateLastKnownState = (type, payload) => {
  switch (type) {
    case 'metrics:update':
      lastKnownState.metrics = { ...lastKnownState.metrics, ...payload };
      break;
    // Sliding Window
    case 'SLIDING_WINDOW_UPDATE':
      lastKnownState.slidingWindow.chartData = [...lastKnownState.slidingWindow.chartData, {
        time: new Date(payload.timestamp).toLocaleTimeString(),
        count: payload.count,
        threshold: payload.threshold
      }].slice(-60);
      break;

    // Token Bucket
    case 'TOKEN_BUCKET_UPDATE':
      lastKnownState.tokenBucket.chartData = [...lastKnownState.tokenBucket.chartData, {
        time: new Date(payload.timestamp).toLocaleTimeString(),
        tokens: payload.tokens,
        capacity: payload.capacity
      }].slice(-60);
      break;

    case 'TOKEN_DEPLETED':
      lastKnownState.tokenBucket.depleted.unshift(payload);
      lastKnownState.tokenBucket.depleted = lastKnownState.tokenBucket.depleted.slice(0, 20);
      break;

    // IP Reputation
    case 'REPUTATION_UPDATE':
      // Update or add IP in lowRepIPs list if score is low
      const existingIndex = lastKnownState.reputation.lowRepIPs.findIndex(item => item.ip === payload.ip);
      if (payload.score < 80) { // Assuming < 80 is "low" enough to show, or just track all updates
        if (existingIndex >= 0) {
           lastKnownState.reputation.lowRepIPs[existingIndex] = payload;
        } else {
           lastKnownState.reputation.lowRepIPs.unshift(payload);
        }
      } else if (existingIndex >= 0) {
        // Remove if score improved (optional, but good for cleanup)
        lastKnownState.reputation.lowRepIPs.splice(existingIndex, 1);
      }
      // Sort by score ascending (lowest first)
      lastKnownState.reputation.lowRepIPs.sort((a, b) => a.score - b.score);
      lastKnownState.reputation.lowRepIPs = lastKnownState.reputation.lowRepIPs.slice(0, 20);
      break;

    case 'LOW_REPUTATION_BLOCK':
       // Ensure blocked IP is in the list
       const blockedIndex = lastKnownState.reputation.lowRepIPs.findIndex(item => item.ip === payload.ip);
       if (blockedIndex === -1) {
          lastKnownState.reputation.lowRepIPs.unshift(payload);
       }
       break;

    // Global RPS
    case 'GLOBAL_RPS_UPDATE':
      lastKnownState.globalRPS.chartData = [...lastKnownState.globalRPS.chartData, {
        time: new Date(payload.timestamp).toLocaleTimeString(),
        rps: payload.rps,
        avgRPS: payload.avgRPS
      }].slice(-60);
      break;

    // Distributed Attack
    case 'DISTRIBUTED_ATTACK_UPDATE':
      lastKnownState.distributed = {
        uniqueIPs: payload.uniqueIPCount,
        avgReqPerIP: payload.avgReqPerIP,
        chartData: [...lastKnownState.distributed.chartData, {
          time: new Date(payload.timestamp).toLocaleTimeString(),
          uniqueIPs: payload.uniqueIPCount,
          threshold: payload.threshold,
          spike: payload.spikeDetected // Ensure spike is passed
        }].slice(-60)
      };
      break;

    case 'DISTRIBUTED_ATTACK_DETECTED':
        // Ensure spike information is emphatic
         lastKnownState.distributed.spikeDetected = true;
         // You might want to persist this state for a bit?
         break;

    // Brute Force
    case 'BRUTE_FORCE_UPDATE':
       // We only track attempts in the list for now
       // Maybe we should have a chart too if needed, but the current UI implies a list of "Failed Attempts"
       // The UI panel has a chart `data.attempts`, so we should probably populate that.
       // But wait, BruteForcePanel uses `data.attempts` for BOTH chart and table.
       const bfIndex = lastKnownState.bruteForce.attempts.findIndex(a => a.ip === payload.ip);
       if (bfIndex >= 0) {
         lastKnownState.bruteForce.attempts[bfIndex] = payload;
       } else {
         lastKnownState.bruteForce.attempts.unshift(payload);
       }
       // Sort by attempts descending
       lastKnownState.bruteForce.attempts.sort((a, b) => b.attempts - a.attempts);
       lastKnownState.bruteForce.attempts = lastKnownState.bruteForce.attempts.slice(0, 20);
       break;

    case 'BRUTE_FORCE_DETECTED':
        // Same as update essentially
        const bfDetIndex = lastKnownState.bruteForce.attempts.findIndex(a => a.ip === payload.ip);
        if (bfDetIndex >= 0) {
            lastKnownState.bruteForce.attempts[bfDetIndex] = payload;
        } else {
            lastKnownState.bruteForce.attempts.unshift(payload);
        }
        break;

    // Emergency
    case 'EMERGENCY_ACTIVATED':
      lastKnownState.emergency = { active: true, activatedAt: payload.timestamp };
      lastKnownState.metrics.emergencyMode = true;
      break;
    
    case 'EMERGENCY_DEACTIVATED':
       lastKnownState.emergency = { active: false, activatedAt: null };
       lastKnownState.metrics.emergencyMode = false;
       break;
  }
};

const sendCurrentState = (socket) => {
  // Send accumulated state to new connection
  socket.emit('metrics:update', lastKnownState.metrics);
  socket.emit('state:restore', lastKnownState);
};

const emitEvent = (type, payload) => {
  if (io) {
    io.to('admin-room').emit(type, payload);
    updateLastKnownState(type, payload);
  }
};

// Graceful shutdown
const shutdown = () => {
  if (subscriber) {
    subscriber.unsubscribe();
    subscriber.quit();
  }
  if (io) {
    io.close();
  }
  isInitialized = false;
};

module.exports = { initSocket, emitEvent, shutdown };