import React from 'react';

export default function MetricsCards({ metrics }) {
  return (
    <div className="metrics-cards">
      <div className="metric-card">
        <h3>Current RPS</h3>
        <div className="metric-value">{metrics.rps}</div>
        <div style={{fontSize: '12px', color: '#64748b', marginTop: '5px'}}>
          Requests per second
        </div>
      </div>
      
      <div className="metric-card">
        <h3>Active IPs</h3>
        <div className="metric-value">{metrics.activeIPs}</div>
        <div style={{fontSize: '12px', color: '#64748b', marginTop: '5px'}}>
          Unique IP addresses
        </div>
      </div>
      
      <div className="metric-card">
        <h3>Blocked IPs</h3>
        <div className="metric-value blocked">{metrics.blockedIPs}</div>
        <div style={{fontSize: '12px', color: '#64748b', marginTop: '5px'}}>
          Blacklisted addresses
        </div>
      </div>
      
      <div className="metric-card">
        <h3>Emergency Mode</h3>
        <div className={`metric-value ${metrics.emergencyMode ? 'emergency' : 'normal'}`}>
          {metrics.emergencyMode ? 'ON' : 'OFF'}
        </div>
        <div style={{fontSize: '12px', color: '#64748b', marginTop: '5px'}}>
          System protection level
        </div>
      </div>
    </div>
  );
}
