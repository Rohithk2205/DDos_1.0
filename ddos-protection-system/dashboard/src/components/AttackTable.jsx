import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AttackTable = () => {
  const [attacks, setAttacks] = useState([]);

  useEffect(() => {
    const fetchAttacks = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/admin/attacks/recent');
        setAttacks(response.data);
      } catch (error) {
        console.error('Failed to fetch attacks:', error);
      }
    };

    fetchAttacks();
    const interval = setInterval(fetchAttacks, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="attack-table">
      <h2>Recent Attacks</h2>
      <table>
        <thead>
          <tr>
            <th>Time</th>
            <th>IP Address</th>
            <th>Attack Type</th>
            <th>Severity</th>
            <th>Blocked</th>
          </tr>
        </thead>
        <tbody>
          {attacks.map((attack, i) => (
            <tr key={i}>
              <td>{new Date(attack.timestamp).toLocaleTimeString()}</td>
              <td>{attack.source_ip}</td>
              <td>{attack.attack_type}</td>
              <td>
                <span className={`severity-badge ${attack.severity}`}>
                  {attack.severity}
                </span>
              </td>
              <td>{attack.blocked ? '✓' : '✗'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AttackTable;
