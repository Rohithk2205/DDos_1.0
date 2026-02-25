import React from 'react';
import axios from 'axios';

const EmergencyControl = ({ active, onToggle }) => {
  const handleToggle = async () => {
    try {
      const endpoint = active ? '/api/admin/emergency/deactivate' : '/api/admin/emergency/activate';
      await axios.post(`http://localhost:3000${endpoint}`);
      onToggle();
    } catch (error) {
      console.error('Failed to toggle emergency mode:', error);
    }
  };

  return (
    <div className={`emergency-control ${active ? 'active' : ''}`}>
      <h2>🚨 Emergency Mode Control</h2>
      <div className="emergency-status">
        <span>Status: </span>
        <strong>{active ? 'ACTIVE' : 'INACTIVE'}</strong>
      </div>
      <button 
        onClick={handleToggle}
        className={active ? 'btn-deactivate' : 'btn-activate'}
      >
        {active ? 'Deactivate Emergency Mode' : 'Activate Emergency Mode'}
      </button>
      <p className="emergency-info">
        {active 
          ? 'All non-whitelisted traffic is being blocked'
          : 'Click to activate strict protection mode'}
      </p>
    </div>
  );
};

export default EmergencyControl;
