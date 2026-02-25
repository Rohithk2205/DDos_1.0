import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function BruteForcePanel({ data }) {
  const chartData = data.attempts.slice(0, 10).map(attempt => ({
    ip: attempt.ip.substring(0, 12) + '...',
    attempts: attempt.attempts
  }));

  return (
    <div className="panel">
      <h2>
        <span className={`status-indicator ${data.attempts.length > 0 ? 'danger' : 'active'}`}></span>
        🔐 Login Brute Force Detection
      </h2>
      
      <div className="panel-stats">
        <span>Failed Attempts: {data.attempts.length}</span>
        <span>Threshold: 10 attempts</span>
        <span>Lockout: 15 min</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="ip" stroke="#94a3b8" tick={{fontSize: 10}} />
            <YAxis stroke="#94a3b8" tick={{fontSize: 11}} />
            <Tooltip 
              contentStyle={{background: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}}
              labelStyle={{color: '#60a5fa'}}
            />
            <Legend wrapperStyle={{fontSize: '12px'}} />
            <ReferenceLine y={10} stroke="#ef4444" strokeDasharray="3 3" label="Block Threshold" />
            <Bar dataKey="attempts" fill="#ef4444" name="Failed Attempts" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>IP Address</th>
            <th>Attempts</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.attempts.length === 0 ? (
            <tr>
              <td colSpan="4" className="no-data">No brute force attempts detected</td>
            </tr>
          ) : (
            data.attempts.slice(0, 5).map((attempt, i) => (
              <tr key={i}>
                <td>{attempt.ip}</td>
                <td style={{color: '#ef4444', fontWeight: 'bold'}}>{attempt.attempts}</td>
                <td>{new Date(attempt.timestamp).toLocaleTimeString()}</td>
                <td>
                  <span style={{
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    background: '#ef4444',
                    color: 'white',
                    fontWeight: 'bold'
                  }}>
                    BLOCKED
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
