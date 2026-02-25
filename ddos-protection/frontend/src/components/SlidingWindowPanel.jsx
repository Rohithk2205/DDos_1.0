import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function SlidingWindowPanel({ data }) {
  return (
    <div className="panel">
      <h2>
        <span className={`status-indicator ${data.violations.length > 0 ? 'danger' : 'active'}`}></span>
        🔄 Sliding Window Rate Limiter
      </h2>
      
      <div className="panel-stats">
        <span>Window: 60s</span>
        <span>Threshold: 100 req</span>
        <span>Violations: {data.violations.length}</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data.chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" tick={{fontSize: 11}} />
            <YAxis stroke="#94a3b8" tick={{fontSize: 11}} />
            <Tooltip 
              contentStyle={{background: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}}
              labelStyle={{color: '#60a5fa'}}
            />
            <Legend wrapperStyle={{fontSize: '12px'}} />
            <ReferenceLine y={100} stroke="#ef4444" strokeDasharray="3 3" label="Threshold" />
            <Line type="monotone" dataKey="count" stroke="#60a5fa" strokeWidth={2} dot={false} name="Requests" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>IP Address</th>
            <th>Requests</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {data.violations.length === 0 ? (
            <tr>
              <td colSpan="3" className="no-data">No violations detected</td>
            </tr>
          ) : (
            data.violations.slice(0, 5).map((v, i) => (
              <tr key={i}>
                <td>{v.ip}</td>
                <td style={{color: '#ef4444', fontWeight: 'bold'}}>{v.count}</td>
                <td>{new Date(v.timestamp).toLocaleTimeString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
