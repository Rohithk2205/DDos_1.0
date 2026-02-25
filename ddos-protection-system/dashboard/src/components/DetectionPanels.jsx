import React, { useState, useEffect } from 'react';

const DetectionPanels = ({ socket }) => {
  const [panels, setPanels] = useState({
    slidingWindow: { active: 0, blocked: 0 },
    tokenBucket: { active: 0, consumed: 0 },
    reputation: { good: 0, suspicious: 0, malicious: 0 },
    distributed: { uniqueIPs: 0, alert: false },
    bruteForce: { attempts: 0, blocked: 0 },
    anomaly: { detected: false, zScore: 0 }
  });

  useEffect(() => {
    if (!socket) return;

    socket.on('metrics:realtime', (data) => {
      setPanels({
        slidingWindow: data.data.slidingWindow || panels.slidingWindow,
        tokenBucket: data.data.tokenBucket || panels.tokenBucket,
        reputation: data.data.reputation || panels.reputation,
        distributed: data.data.distributed || panels.distributed,
        bruteForce: data.data.bruteForce || panels.bruteForce,
        anomaly: { detected: data.data.anomalyDetected, zScore: data.data.zScore || 0 }
      });
    });
  }, [socket]);

  return (
    <div className="detection-panels">
      <div className="panel">
        <h3>🔄 Sliding Window Rate Limiter</h3>
        <div className="panel-metrics">
          <div>Active IPs: {panels.slidingWindow.active}</div>
          <div>Blocked: {panels.slidingWindow.blocked}</div>
        </div>
        <div className="status-badge success">Active</div>
      </div>

      <div className="panel">
        <h3>🪣 Token Bucket Rate Limiter</h3>
        <div className="panel-metrics">
          <div>Active IPs: {panels.tokenBucket.active}</div>
          <div>Tokens Used: {panels.tokenBucket.consumed}</div>
        </div>
        <div className="status-badge success">Active</div>
      </div>

      <div className="panel">
        <h3>⭐ IP Reputation Scoring</h3>
        <div className="panel-metrics">
          <div>Good: {panels.reputation.good}</div>
          <div>Suspicious: {panels.reputation.suspicious}</div>
          <div>Malicious: {panels.reputation.malicious}</div>
        </div>
        <div className="status-badge success">Active</div>
      </div>

      <div className={`panel ${panels.distributed.alert ? 'alert' : ''}`}>
        <h3>🌐 Distributed Attack Detection</h3>
        <div className="panel-metrics">
          <div>Unique IPs: {panels.distributed.uniqueIPs}</div>
          <div>Alert: {panels.distributed.alert ? 'YES' : 'NO'}</div>
        </div>
        <div className={`status-badge ${panels.distributed.alert ? 'danger' : 'success'}`}>
          {panels.distributed.alert ? 'ALERT' : 'Normal'}
        </div>
      </div>

      <div className="panel">
        <h3>🔐 Brute Force Detection</h3>
        <div className="panel-metrics">
          <div>Active Attempts: {panels.bruteForce.attempts}</div>
          <div>Blocked IPs: {panels.bruteForce.blocked}</div>
        </div>
        <div className="status-badge success">Active</div>
      </div>

      <div className={`panel ${panels.anomaly.detected ? 'alert' : ''}`}>
        <h3>📊 Anomaly Detection</h3>
        <div className="panel-metrics">
          <div>Status: {panels.anomaly.detected ? 'ANOMALY' : 'Normal'}</div>
          <div>Z-Score: {panels.anomaly.zScore.toFixed(2)}</div>
        </div>
        <div className={`status-badge ${panels.anomaly.detected ? 'danger' : 'success'}`}>
          {panels.anomaly.detected ? 'ALERT' : 'Normal'}
        </div>
      </div>
    </div>
  );
};

export default DetectionPanels;
