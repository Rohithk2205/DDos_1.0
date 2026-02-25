import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function GlobalRPSPanel({ data }) {
  const currentRPS = data.chartData.length > 0 ? data.chartData[data.chartData.length - 1].rps : 0;
  const baseline = 980;
  const threshold = 1500;
  const deviation = baseline > 0 ? (((currentRPS - baseline) / baseline) * 100).toFixed(1) : 0;

  return (
    <div className="panel">
      <h2>
        <span className={`status-indicator ${currentRPS > threshold ? 'danger' : currentRPS > baseline * 1.2 ? 'warning' : 'active'}`}></span>
        📊 Global RPS Anomaly Detection
      </h2>
      
      <div className="panel-stats">
        <span>Current: {currentRPS} RPS</span>
        <span>Baseline: {baseline} RPS</span>
        <span>Deviation: {deviation}%</span>
        <span>Threshold: {threshold} RPS</span>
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
            <ReferenceLine y={baseline} stroke="#10b981" strokeDasharray="3 3" label="Baseline" />
            <ReferenceLine y={threshold} stroke="#ef4444" strokeDasharray="3 3" label="Threshold" />
            <Line type="monotone" dataKey="rps" stroke="#60a5fa" strokeWidth={2} dot={false} name="Current RPS" />
            <Line type="monotone" dataKey="avgRPS" stroke="#f59e0b" strokeWidth={1} dot={false} name="Avg RPS" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{marginTop: '15px', padding: '10px', background: '#0f172a', borderRadius: '8px'}}>
        <div style={{fontSize: '13px', color: '#94a3b8'}}>
          <strong style={{color: '#60a5fa'}}>Status:</strong> {
            currentRPS > threshold ? '🚨 CRITICAL - Above threshold' :
            currentRPS > baseline * 1.2 ? '⚠️ WARNING - Elevated traffic' :
            '✓ NORMAL - Within baseline'
          }
        </div>
      </div>
    </div>
  );
}
