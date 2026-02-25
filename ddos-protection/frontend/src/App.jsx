import React, { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import MetricsCards from './components/MetricsCards';
import SlidingWindowPanel from './components/SlidingWindowPanel';
import TokenBucketPanel from './components/TokenBucketPanel';
import ReputationPanel from './components/ReputationPanel';
import GlobalRPSPanel from './components/GlobalRPSPanel';
import DistributedPanel from './components/DistributedPanel';
import BruteForcePanel from './components/BruteForcePanel';
import EmergencyPanel from './components/EmergencyPanel';

// Persistent state outside component to prevent reset on re-render
const persistentState = {
  metrics: { rps: 0, activeIPs: 0, blockedIPs: 0, emergencyMode: false },
  alerts: [],
  slidingWindowData: { violations: [], chartData: [] },
  tokenBucketData: { depleted: [], chartData: [] },
  reputationData: { lowRepIPs: [], avgScore: 100 },
  globalRPSData: { chartData: [] },
  distributedData: { uniqueIPs: 0, avgReqPerIP: 0, chartData: [] },
  bruteForceData: { attempts: [] },
  emergencyData: { active: false, activatedAt: null }
};

function App() {
  // Use persistent state as initial values
  const [metrics, setMetrics] = useState(persistentState.metrics);
  const [alerts, setAlerts] = useState(persistentState.alerts);
  const [slidingWindowData, setSlidingWindowData] = useState(persistentState.slidingWindowData);
  const [tokenBucketData, setTokenBucketData] = useState(persistentState.tokenBucketData);
  const [reputationData, setReputationData] = useState(persistentState.reputationData);
  const [globalRPSData, setGlobalRPSData] = useState(persistentState.globalRPSData);
  const [distributedData, setDistributedData] = useState(persistentState.distributedData);
  const [bruteForceData, setBruteForceData] = useState(persistentState.bruteForceData);
  const [emergencyData, setEmergencyData] = useState(persistentState.emergencyData);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  const socketRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);

  // Memoized state updaters to prevent unnecessary re-renders
  const updateMetrics = useCallback((data) => {
    const newMetrics = { ...persistentState.metrics, ...data };
    persistentState.metrics = newMetrics;
    setMetrics(newMetrics);
  }, []);

  const addAlert = useCallback((message) => {
    const newAlert = { id: Date.now(), message, time: new Date() };
    persistentState.alerts = [newAlert, ...persistentState.alerts].slice(0, 10);
    setAlerts([...persistentState.alerts]);
  }, []);

  const updateSlidingWindow = useCallback((data) => {
    const newData = {
      violations: [data, ...persistentState.slidingWindowData.violations].slice(0, 50),
      chartData: [...persistentState.slidingWindowData.chartData, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        count: data.count,
        threshold: data.threshold
      }].slice(-60)
    };
    persistentState.slidingWindowData = newData;
    setSlidingWindowData({ ...newData });
  }, []);

  const updateDistributed = useCallback((data) => {
    const newData = {
      uniqueIPs: data.uniqueIPCount,
      avgReqPerIP: data.avgReqPerIP,
      spikeDetected: data.spikeDetected,
      chartData: [...persistentState.distributedData.chartData, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        uniqueIPs: data.uniqueIPCount,
        threshold: data.threshold,
        spike: data.spikeDetected
      }].slice(-60)
    };
    persistentState.distributedData = newData;
    setDistributedData({ ...newData });
  }, []);

  const updateSlidingWindowChart = useCallback((data) => {
    const newData = {
      ...persistentState.slidingWindowData,
      chartData: [...persistentState.slidingWindowData.chartData, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        count: data.count,
        threshold: data.threshold
      }].slice(-60)
    };
    persistentState.slidingWindowData = newData;
    setSlidingWindowData({ ...newData });
  }, []);

  const updateTokenBucketChart = useCallback((data) => {
    const newData = {
      ...persistentState.tokenBucketData,
      chartData: [...persistentState.tokenBucketData.chartData, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        tokens: data.tokens,
        capacity: data.capacity
      }].slice(-60)
    };
    persistentState.tokenBucketData = newData;
    setTokenBucketData({ ...newData });
  }, []);

  const updateReputationData = useCallback((data) => {
    // Basic implementation: replace if exists, add if new
    let newLowRepIPs = [...persistentState.reputationData.lowRepIPs];
    const index = newLowRepIPs.findIndex(ip => ip.ip === data.ip);

    if (data.score < 80) {
      if (index >= 0) {
        newLowRepIPs[index] = data;
      } else {
        newLowRepIPs.unshift(data);
      }
    } else if (index >= 0) {
      newLowRepIPs.splice(index, 1);
    }

    newLowRepIPs.sort((a, b) => a.score - b.score);
    newLowRepIPs = newLowRepIPs.slice(0, 20);

    const newData = {
      ...persistentState.reputationData,
      lowRepIPs: newLowRepIPs,
      // Update avgScore if provided, or keep existing
      avgScore: data.avgScore || persistentState.reputationData.avgScore
    };
    persistentState.reputationData = newData;
    setReputationData({ ...newData });
  }, []);

  const updateGlobalRPS = useCallback((data) => {
    const newData = {
      chartData: [...persistentState.globalRPSData.chartData, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        rps: data.rps,
        avgRPS: data.avgRPS
      }].slice(-60)
    };
    persistentState.globalRPSData = newData;
    setGlobalRPSData({ ...newData });
  }, []);

  const updateBruteForce = useCallback((data) => {
    let newAttempts = [...persistentState.bruteForceData.attempts];
    const index = newAttempts.findIndex(a => a.ip === data.ip);

    if (index >= 0) {
      newAttempts[index] = data;
    } else {
      newAttempts.unshift(data);
    }
    newAttempts.sort((a, b) => b.attempts - a.attempts);
    newAttempts = newAttempts.slice(0, 20);

    const newData = { attempts: newAttempts };
    persistentState.bruteForceData = newData;
    setBruteForceData({ ...newData });
  }, []);

  const updateEmergency = useCallback((active, data) => {
    const newData = { active, activatedAt: active ? data.timestamp : null };
    persistentState.emergencyData = newData;
    setEmergencyData({ ...newData });
  }, []);

  // Socket connection management
  const connectSocket = useCallback(() => {
    if (socketRef.current?.connected) return;

    console.log('🔌 Connecting to backend...');
    setConnectionStatus('connecting');

    socketRef.current = io('http://localhost:3000', {
      transports: ['websocket', 'polling'],
      timeout: 5000,
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionAttempts: 5
    });

    const socket = socketRef.current;

    // Connection events
    socket.on('connect', () => {
      console.log('✓ Connected to backend');
      setConnectionStatus('connected');
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    });

    socket.on('disconnect', (reason) => {
      console.log('✗ Disconnected:', reason);
      setConnectionStatus('disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnectionStatus('error');
    });

    // State restoration on reconnect
    socket.on('state:restore', (state) => {
      console.log('🔄 Restoring state');
      if (state.metrics) updateMetrics(state.metrics);

      if (state.slidingWindow) {
        persistentState.slidingWindowData = state.slidingWindow;
        setSlidingWindowData({ ...state.slidingWindow });
      }
      if (state.tokenBucket) {
        persistentState.tokenBucketData = state.tokenBucket;
        setTokenBucketData({ ...state.tokenBucket });
      }
      if (state.reputation) {
        persistentState.reputationData = state.reputation;
        setReputationData({ ...state.reputation });
      }
      if (state.globalRPS) {
        persistentState.globalRPSData = state.globalRPS;
        setGlobalRPSData({ ...state.globalRPS });
      }
      if (state.distributed) {
        persistentState.distributedData = state.distributed;
        setDistributedData({ ...state.distributed });
      }
      if (state.bruteForce) {
        persistentState.bruteForceData = state.bruteForce;
        setBruteForceData({ ...state.bruteForce });
      }
      if (state.emergency) {
        persistentState.emergencyData = state.emergency;
        setEmergencyData({ ...state.emergency });
      }
    });

    // Data event handlers
    socket.on('metrics:update', updateMetrics);

    socket.on('SLIDING_WINDOW_UPDATE', updateSlidingWindowChart);

    socket.on('RATE_LIMIT_VIOLATION', (data) => {
      updateSlidingWindow(data);
      addAlert(`⚠️ Rate Limit: ${data.ip} (${data.count} req)`);
    });

    socket.on('TOKEN_BUCKET_UPDATE', updateTokenBucketChart);

    socket.on('TOKEN_DEPLETED', (data) => {
      const newData = {
        depleted: [data, ...persistentState.tokenBucketData.depleted].slice(0, 20),
        chartData: [...persistentState.tokenBucketData.chartData, {
          time: new Date(data.timestamp).toLocaleTimeString(),
          tokens: data.tokens,
          capacity: data.capacity
        }].slice(-60)
      };
      persistentState.tokenBucketData = newData;
      setTokenBucketData({ ...newData });
      addAlert(`⚠️ Token Depleted: ${data.ip}`);
    });

    socket.on('REPUTATION_UPDATE', updateReputationData);

    socket.on('LOW_REPUTATION_BLOCK', (data) => {
      updateReputationData(data);
      addAlert(`⛔ IP Blocked: ${data.ip} (Score: ${data.score})`);
    });

    socket.on('GLOBAL_RPS_UPDATE', updateGlobalRPS);

    socket.on('DISTRIBUTED_ATTACK_UPDATE', updateDistributed);

    socket.on('DISTRIBUTED_ATTACK_DETECTED', (data) => {
      addAlert(`🚨 DISTRIBUTED ATTACK: ${data.uniqueIPCount} IPs (${data.spikeMultiplier}x spike)`);
    });

    socket.on('BRUTE_FORCE_UPDATE', updateBruteForce);

    socket.on('BRUTE_FORCE_DETECTED', (data) => {
      updateBruteForce(data);
      addAlert(`🔐 Brute Force Blocked: ${data.ip} (${data.attempts} attempts)`);
    });

    socket.on('EMERGENCY_ACTIVATED', (data) => {
      updateEmergency(true, data);
      addAlert(`🚨 EMERGENCY MODE ACTIVATED - RPS: ${data.rps}`);
    });

    socket.on('EMERGENCY_DEACTIVATED', (data) => {
      updateEmergency(false, data);
      addAlert(`✓ EMERGENCY MODE DEACTIVATED`);
    });

    socket.on('heartbeat', () => {
      // Keep connection alive
    });

  }, [updateMetrics, addAlert, updateSlidingWindow, updateDistributed, updateSlidingWindowChart, updateTokenBucketChart, updateReputationData, updateGlobalRPS, updateBruteForce, updateEmergency]);

  // Initialize socket connection
  useEffect(() => {
    connectSocket();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
      }
    };
  }, [connectSocket]);

  // Auto-reconnect on connection loss
  useEffect(() => {
    if (connectionStatus === 'disconnected' || connectionStatus === 'error') {
      reconnectTimeoutRef.current = setTimeout(() => {
        console.log('🔄 Attempting reconnection...');
        connectSocket();
      }, 3000);
    }
  }, [connectionStatus, connectSocket]);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🛡️ DDoS Protection Dashboard</h1>
        <div className={`status-badge ${metrics.emergencyMode ? 'emergency' : 'active'}`}>
          {connectionStatus === 'connected'
            ? (metrics.emergencyMode ? '🚨 EMERGENCY MODE' : '✓ ACTIVE')
            : `🔄 ${connectionStatus.toUpperCase()}`
          }
        </div>
      </header>

      {alerts.length > 0 && (
        <div className="alert-banner">
          {alerts[0].message}
        </div>
      )}

      <MetricsCards metrics={metrics} />

      <div className="panels-grid">
        <SlidingWindowPanel data={slidingWindowData} />
        <TokenBucketPanel data={tokenBucketData} />
        <ReputationPanel data={reputationData} />
        <GlobalRPSPanel data={globalRPSData} />
        <DistributedPanel data={distributedData} />
        <BruteForcePanel data={bruteForceData} />
        <EmergencyPanel data={emergencyData} metrics={metrics} />
      </div>
    </div>
  );
}

export default App;