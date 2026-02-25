import React from 'react';

const MetricsCards = ({ metrics }) => {
  return (
    <div className="metrics-cards">
      <div className="metric-card">
        <h3>Current RPS</h3>
        <div className="metric-value">{metrics.currentRPS}</div>
        <div className="metric-label">Requests/Second</div>
      </div>

      <div className="metric-card">
        <h3>Active IPs</h3>
        <div className="metric-value">{metrics.activeIPs}</div>
        <div className="metric-label">Unique Clients</div>
      </div>

      <div className="metric-card">
        <h3>Blocked IPs</h3>
        <div className="metric-value blocked">{metrics.blockedIPs}</div>
        <div className="metric-label">Currently Blocked</div>
      </div>

      <div className={`metric-card ${metrics.emergencyMode ? 'emergency' : ''}`}>
        <h3>Emergency Mode</h3>
        <div className="metric-value">
          {metrics.emergencyMode ? 'ACTIVE' : 'OFF'}
        </div>
        <div className="metric-label">System Status</div>
      </div>
    </div>
  );
};

export default MetricsCards;
