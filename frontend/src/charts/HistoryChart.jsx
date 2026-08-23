import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';

const HistoryChart = ({ data = [], height = 320 }) => {
  const formattedData = data.map(item => ({
    time: new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temperature: item.temperature,
    humidity: item.humidity,
    sprayActive: item.sprayerStatus === 'ON' ? 1 : 0,
    fanActive: item.fanStatus === 'ON' ? 1 : 0,
    mushroomHealth: item.mushroomHealth
  })).reverse();

  return (
    <div className="chart-container" style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={formattedData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.07)" vertical={false} />

          <XAxis
            dataKey="time"
            stroke="#64748b"
            fontSize={11}
            tickLine={false}
          />

          {/* Temp Axis */}
          <YAxis
            yAxisId="temp"
            domain={[15, 35]}
            stroke="#f59e0b"
            fontSize={11}
            tickFormatter={(v) => `${v}°C`}
            tickLine={false}
          />

          {/* Humidity Axis */}
          <YAxis
            yAxisId="hum"
            orientation="right"
            domain={[50, 100]}
            stroke="#10b981"
            fontSize={11}
            tickFormatter={(v) => `${v}%`}
            tickLine={false}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(13, 30, 21, 0.92)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(52, 211, 153, 0.25)',
              borderRadius: '12px',
              fontSize: '12px'
            }}
          />

          <Line
            yAxisId="temp"
            type="monotone"
            dataKey="temperature"
            name="Temperature (°C)"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={{ r: 2 }}
          />

          <Line
            yAxisId="hum"
            type="monotone"
            dataKey="humidity"
            name="Humidity (%)"
            stroke="#10b981"
            strokeWidth={2}
            dot={{ r: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default HistoryChart;
