import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function TokenBucketPanel({ data }) {
  return (
    <div className="panel">
      <h2>
        <span className={`status-indicator ${data.depleted.length > 0 ? 'warning' : 'active'}`}></span>
        🪣 Token Bucket Rate Limiter
      </h2>
      
      <div className="panel-stats">
        <span>Capacity: 200 tokens</span>
        <span>Refill: 10/sec</span>
        <span>Depleted: {data.depleted.length}</span>
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data.chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" tick={{fontSize: 11}} />
            <YAxis stroke="#94a3b8" tick={{fontSize: 11}} />
            <Tooltip 
              contentStyle={{background: '#1e293b', border: '1px solid #334155', borderRadius: '8px'}}
              labelStyle={{color: '#60a5fa'}}
            />
            <Legend wrapperStyle={{fontSize: '12px'}} />
            <ReferenceLine y={200} stroke="#10b981" strokeDasharray="3 3" label="Capacity" />
            <Area type="monotone" dataKey="tokens" stroke="#60a5fa" fill="#60a5fa" fillOpacity={0.3} name="Tokens" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>IP Address</th>
            <th>Tokens</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          {data.depleted.length === 0 ? (
            <tr>
              <td colSpan="3" className="no-data">No depleted buckets</td>
            </tr>
          ) : (
            data.depleted.slice(0, 5).map((d, i) => (
              <tr key={i}>
                <td>{d.ip}</td>
                <td style={{color: '#f59e0b', fontWeight: 'bold'}}>{d.tokens} / {d.capacity}</td>
                <td>{new Date(d.timestamp).toLocaleTimeString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
