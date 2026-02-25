import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function DistributedPanel({ data }) {
  // Memoize chart data to prevent unnecessary re-renders
  const chartData = useMemo(() => {
    if (!data?.chartData || data.chartData.length === 0) {
      return [{ time: 'No Data', uniqueIPs: 0, threshold: 500 }];
    }
    return data.chartData;
  }, [data?.chartData]);

  const isAttack = data?.spikeDetected || (data?.uniqueIPs > 500 && data?.avgReqPerIP < 5);
  const hasData = data?.chartData && data.chartData.length > 0;

  return (
    <div className="panel">
      <h2>
        <span className={`status-indicator ${isAttack ? 'danger' : hasData ? 'active' : 'inactive'}`}></span>
        🌐 Distributed Attack Detection
      </h2>
      
      <div className="panel-stats">
        <span>Unique IPs: {data?.uniqueIPs || 0}</span>
        <span>Avg Req/IP: {data?.avgReqPerIP || '0.00'}</span>
        <span>Threshold: 500 IPs</span>
        <span>Low-Rate: &lt;5 req/IP</span>
        {data?.spikeDetected && <span className="spike-indicator">🚨 SPIKE DETECTED</span>}
      </div>

      <div className="chart-container">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="time" 
              stroke="#94a3b8" 
              tick={{ fontSize: 11 }}
              interval="preserveStartEnd"
            />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
            <Tooltip 
              contentStyle={{
                background: '#1e293b', 
                border: '1px solid #334155', 
                borderRadius: '8px',
                color: '#e2e8f0'
              }}
              labelStyle={{ color: '#60a5fa' }}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <ReferenceLine 
              y={500} 
              stroke="#ef4444" 
              strokeDasharray="3 3" 
              label={{ value: "Threshold", position: "topRight" }}
            />
            <Line 
              type="monotone" 
              dataKey="uniqueIPs" 
              stroke="#60a5fa" 
              strokeWidth={2} 
              dot={{ fill: '#60a5fa', strokeWidth: 2, r: 3 }}
              activeDot={{ r: 5, fill: '#60a5fa' }}
              name="Unique IPs"
              connectNulls={false}
            />
            {/* Spike indicators */}
            <Line 
              type="monotone" 
              dataKey="spike" 
              stroke="#ef4444" 
              strokeWidth={0}
              dot={(props) => {
                if (props.payload?.spike) {
                  return <circle cx={props.cx} cy={props.cy} r={6} fill="#ef4444" stroke="#fff" strokeWidth={2} />;
                }
                return null;
              }}
              name="Spike Events"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="detection-info">
        <div className="detection-criteria">
          <h4>Detection Criteria:</h4>
          <div className="criteria-list">
            <div className={`criteria-item ${data?.uniqueIPs > 500 ? 'triggered' : ''}`}>
              ✓ Unique IPs &gt; 500 in 1 minute
            </div>
            <div className={`criteria-item ${data?.avgReqPerIP < 5 ? 'triggered' : ''}`}>
              ✓ Avg requests/IP &lt; 5 (low-rate pattern)
            </div>
            <div className={`criteria-item ${data?.spikeDetected ? 'triggered' : ''}`}>
              ✓ Spike detection (3x above baseline)
            </div>
          </div>
        </div>

        {isAttack && (
          <div className="attack-alert">
            <div className="alert-content">
              🚨 <strong>DISTRIBUTED ATTACK PATTERN DETECTED</strong>
              <div className="attack-details">
                Pattern: LOW_RATE_DISTRIBUTED_SPIKE<br/>
                Unique IPs: {data?.uniqueIPs}<br/>
                Avg Req/IP: {data?.avgReqPerIP}
              </div>
            </div>
          </div>
        )}

        {!hasData && (
          <div className="no-data-message">
            <div className="no-data-content">
              📊 Monitoring for distributed attack patterns...<br/>
              <small>Data will appear when traffic is detected</small>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}