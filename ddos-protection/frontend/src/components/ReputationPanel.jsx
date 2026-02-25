import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function ReputationPanel({ data }) {
  const chartData = data.lowRepIPs.slice(0, 10).map(ip => ({
    ip: ip.ip.substring(0, 12) + '...',
    score: ip.score,
    violations: ip.violations
  }));

  return (
    <div className="panel">
      <h2>
        <span className={`status-indicator ${data.lowRepIPs.length > 0 ? 'danger' : 'active'}`}></span>
        ⭐ IP Reputation Scoring
      </h2>
      
      <div className="panel-stats">
        <span>Avg Score: {data.avgScore}/100</span>
        <span>Low Rep IPs: {data.lowRepIPs.length}</span>
        <span>Auto-Block: &lt;20</span>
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
            <ReferenceLine y={20} stroke="#ef4444" strokeDasharray="3 3" label="Block Threshold" />
            <Bar dataKey="score" fill="#60a5fa" name="Reputation Score" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>IP Address</th>
            <th>Score</th>
            <th>Violations</th>
            <th>Failed Logins</th>
          </tr>
        </thead>
        <tbody>
          {data.lowRepIPs.length === 0 ? (
            <tr>
              <td colSpan="4" className="no-data">No low reputation IPs</td>
            </tr>
          ) : (
            data.lowRepIPs.slice(0, 5).map((ip, i) => (
              <tr key={i}>
                <td>{ip.ip}</td>
                <td style={{color: ip.score < 20 ? '#ef4444' : '#f59e0b', fontWeight: 'bold'}}>
                  {ip.score}
                </td>
                <td>{ip.violations}</td>
                <td>{ip.failedLogins}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
