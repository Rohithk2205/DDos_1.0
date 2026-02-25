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
  distributedData: { uniqueIPs: 0, avgReqPerIP: 0, chartData: [] },
  tokenBucketData: { depleted: [], chartData: [] },
  reputationData: { lowRepIPs: [], avgScore: 100 },
  globalRPSData: { chartData: [] },
  bruteForceData: { attempts: [] },
  emergencyData: { active: false, activatedAt: null }
};

function App() {
  const [metrics, setMetrics] = useState(persistentState.metrics);
  const [alerts, setAlerts] = useState(persistentState.alerts);
  const [slidingWindowData, setSlidingWindowData] = useState(persistentState.slidingWindowData);
  const [distributedData, setDistributedData] = useState(persistentState.distributedData);
  const [tokenBucketData, setTokenBucketData] = useState(persistentState.tokenBucketData);
  const [reputationData, setReputationData] = useState(persistentState.reputationData);
  const [globalRPSData, setGlobalRPSData] = useState(persistentState.globalRPSData);
  const [bruteForceData, setBruteForceData] = useState(persistentState.bruteForceData);
  const [emergencyData, setEmergencyData] = useState(persistentState.emergencyData);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  const socketRef = useRef(null);
  const listenersAttached = useRef(false);

  // Memoized state updaters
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

  const updateDistributed = useCallback((data) => {
    const newData = {
      uniqueIPs: data.uniqueIPCount,
      avgReqPerIP: data.avgReqPerIP,
      spikeDetected: data.spikeDetected,
      chartData: [...persistentState.distributedData.chartData, {
        time: new Date(data.timestamp).toLocaleTimeString(),
        uniqueIPs: data.uniqueIPCount,
        threshold: data.threshold
      }].slice(-60)
    };
    persistentState.distributedData = newData;
    setDistributedData({ ...newData });
  }, []);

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

    if (listenersAttached.current) {
      socket.removeAllListeners();
    }

    socket.on('connect', () => {
      console.log('✓ Connected to backend');
      setConnectionStatus('connected');
    });

    socket.on('disconnect', (reason) => {
      console.log('✗ Disconnected:', reason);
      setConnectionStatus('disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      setConnectionStatus('error');
    });

    // State restoration
    socket.on('state:restore', (state) => {
      console.log('🔄 Restoring state');
      if (state.metrics) updateMetrics(state.metrics);
      if (state.distributed) {
        persistentState.distributedData = state.distributed;
        setDistributedData({ ...state.distributed });
      }
    });

    // Event handlers
    socket.on('metrics:update', updateMetrics);
    
    socket.on('DISTRIBUTED_ATTACK_UPDATE', updateDistributed);
    
    socket.on('DISTRIBUTED_ATTACK_DETECTED', (data) => {
      addAlert(`🚨 DISTRIBUTED ATTACK: ${data.uniqueIPCount} IPs`);
    });

    socket.on('RATE_LIMIT_VIOLATION', (data) => {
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
      addAlert(`⚠️ Rate Limit: ${data.ip} (${data.count} req)`);
    });

    listenersAttached.current = true;
  }, [updateMetrics, addAlert, updateDistributed]);

  useEffect(() => {
    connectSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.removeAllListeners();
        socketRef.current.disconnect();
      }
      listenersAttached.current = false;
    };
  }, [connectSocket]);

  // Auto-reconnect
  useEffect(() => {
    if (connectionStatus === 'disconnected' || connectionStatus === 'error') {
      const timeout = setTimeout(() => {
        console.log('🔄 Attempting reconnection...');
        connectSocket();
      }, 3000);
      return () => clearTimeout(timeout);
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