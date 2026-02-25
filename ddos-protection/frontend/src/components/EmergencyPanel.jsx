import React from 'react';
import axios from 'axios';

export default function EmergencyPanel({ data, metrics }) {
  const handleActivate = async () => {
    try {
      await axios.post('http://localhost:3000/admin/emergency/activate');
      alert('Emergency mode activated');
    } catch (error) {
      console.error('Error activating emergency mode:', error);
    }
  };

  const handleDeactivate = async () => {
    try {
      await axios.post('http://localhost:3000/admin/emergency/deactivate');
      alert('Emergency mode deactivated');
    } catch (error) {
      console.error('Error deactivating emergency mode:', error);
    }
  };

  return (
    <div className="panel emergency-panel">
      <h2>
        <span className={`status-indicator ${metrics.emergencyMode ? 'danger' : 'active'}`}></span>
        🚨 Emergency Mode Control
      </h2>
      
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '15px'}}>
        <div style={{background: '#0f172a', padding: '15px', borderRadius: '8px'}}>
          <h3 style={{fontSize: '14px', color: '#60a5fa', marginBottom: '10px'}}>Current Status</h3>
          <div style={{fontSize: '24px', fontWeight: 'bold', color: metrics.emergencyMode ? '#ef4444' : '#10b981'}}>
            {metrics.emergencyMode ? '🚨 ACTIVE' : '✓ INACTIVE'}
          </div>
          {metrics.emergencyMode && data.activatedAt && (
            <div style={{fontSize: '12px', color: '#94a3b8', marginTop: '5px'}}>
              Activated: {new Date(data.activatedAt).toLocaleTimeString()}
            </div>
          )}
        </div>

        <div style={{background: '#0f172a', padding: '15px', borderRadius: '8px'}}>
          <h3 style={{fontSize: '14px', color: '#60a5fa', marginBottom: '10px'}}>Auto-Trigger Threshold</h3>
          <div style={{fontSize: '24px', fontWeight: 'bold', color: '#60a5fa'}}>
            2,000 RPS
          </div>
          <div style={{fontSize: '12px', color: '#94a3b8', marginTop: '5px'}}>
            Current: {metrics.rps} RPS
          </div>
        </div>
      </div>

      <div style={{marginTop: '20px', background: '#0f172a', padding: '15px', borderRadius: '8px'}}>
        <h3 style={{fontSize: '14px', color: '#60a5fa', marginBottom: '10px'}}>Emergency Mode Restrictions</h3>
        <div style={{fontSize: '13px', color: '#94a3b8', lineHeight: '1.8'}}>
          ✓ Rate limit reduced to 10 req/min<br/>
          ✓ Token bucket capacity reduced to 50<br/>
          ✓ Only whitelisted IPs allowed<br/>
          ✓ All new IPs auto-blocked<br/>
          ✓ Cooldown period: 10 minutes
        </div>
      </div>

      <div className="emergency-controls">
        <button 
          className="emergency-btn activate" 
          onClick={handleActivate}
          disabled={metrics.emergencyMode}
          style={{opacity: metrics.emergencyMode ? 0.5 : 1, cursor: metrics.emergencyMode ? 'not-allowed' : 'pointer'}}
        >
          🚨 ACTIVATE EMERGENCY MODE
        </button>
        <button 
          className="emergency-btn deactivate" 
          onClick={handleDeactivate}
          disabled={!metrics.emergencyMode}
          style={{opacity: !metrics.emergencyMode ? 0.5 : 1, cursor: !metrics.emergencyMode ? 'not-allowed' : 'pointer'}}
        >
          ✓ DEACTIVATE EMERGENCY MODE
        </button>
      </div>
    </div>
  );
}
