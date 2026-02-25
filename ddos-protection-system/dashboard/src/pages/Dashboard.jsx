import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './Dashboard.css';
import MetricsCards from '../components/MetricsCards';
import RPSChart from '../components/RPSChart';
import DetectionPanels from '../components/DetectionPanels';
import AttackTable from '../components/AttackTable';
import EmergencyControl from '../components/EmergencyControl';

const Dashboard = () => {
  const [socket, setSocket] = useState(null);
  const [metrics, setMetrics] = useState({
    currentRPS: 0,
    activeIPs: 0,
    blockedIPs: 0,
    emergencyMode: false
  });
  const [rpsHistory, setRpsHistory] = useState([]);
  const [attacks, setAttacks] = useState([]);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected to server');
    });

    newSocket.on('traffic:update', (data) => {
      setMetrics(prev => ({
        ...prev,
        currentRPS: data.data.currentRPS,
        activeIPs: data.data.activeIPs,
        blockedIPs: data.data.blockedIPs
      }));
    });

    newSocket.on('metrics:realtime', (data) => {
      setRpsHistory(data.data.rps.history);
      setMetrics(prev => ({
        ...prev,
        emergencyMode: data.data.emergencyMode
      }));
    });

    newSocket.on('ip:block', (data) => {
      setAlert({ type: 'block', message: `IP ${data.data.ip} blocked: ${data.data.reason}` });
      setTimeout(() => setAlert(null), 5000);
    });

    newSocket.on('emergency:on', (data) => {
      setAlert({ type: 'emergency', message: 'Emergency mode activated!' });
      setMetrics(prev => ({ ...prev, emergencyMode: true }));
    });

    newSocket.on('emergency:off', () => {
      setMetrics(prev => ({ ...prev, emergencyMode: false }));
    });

    newSocket.on('distributed:attack', (data) => {
      setAlert({ type: 'attack', message: `Distributed attack detected: ${data.data.uniqueIPs} IPs` });
    });

    return () => newSocket.close();
  }, []);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>🛡️ DDoS Protection Dashboard</h1>
        <div className="header-right">
          <span>Admin</span>
          <button>Logout</button>
        </div>
      </header>

      {alert && (
        <div className={`alert alert-${alert.type}`}>
          {alert.message}
        </div>
      )}

      <div className="dashboard-content">
        <MetricsCards metrics={metrics} />
        <RPSChart data={rpsHistory} />
        <DetectionPanels socket={socket} />
        <EmergencyControl 
          active={metrics.emergencyMode} 
          onToggle={() => {/* API call */}} 
        />
        <AttackTable attacks={attacks} />
      </div>
    </div>
  );
};

export default Dashboard;
