import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { Activity, Clock, Droplets, Thermometer } from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0].payload;
    return (
      <div className="chart-tooltip glass-card">
        <div className="chart-tooltip-header">
          <Clock size={13} className="text-dim" />
          <span className="font-mono text-xs">{label || dataPoint.time}</span>
        </div>
        <div className="chart-tooltip-row">
          <span className="flex items-center gap-1 text-amber-400 font-semibold text-xs">
            <Thermometer size={14} /> Temp:
          </span>
          <span className="font-mono font-bold text-sm text-white">
            {dataPoint.temperature !== undefined ? Number(dataPoint.temperature).toFixed(1) : '--'} °C
          </span>
        </div>
        <div className="chart-tooltip-row">
          <span className="flex items-center gap-1 text-emerald font-semibold text-xs">
            <Droplets size={14} /> Humidity:
          </span>
          <span className="font-mono font-bold text-sm text-white">
            {dataPoint.humidity !== undefined ? Number(dataPoint.humidity).toFixed(1) : '--'} %
          </span>
        </div>
        <div className="chart-tooltip-actuators">
          <span className={`badge btn-sm ${dataPoint.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
            Spray: {dataPoint.sprayerStatus}
          </span>
          <span className={`badge btn-sm ${dataPoint.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
            Fan: {dataPoint.fanStatus}
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const LiveSensorChart = ({ height = 280 }) => {
  const { liveHistory, isDataOffline } = useTelemetry();

  // If history is empty, provide placeholder rolling data
  const data = liveHistory.length > 0 ? liveHistory : [
    { time: '10:30', temperature: 25.1, humidity: 81.0, sprayerStatus: 'OFF', fanStatus: 'OFF' },
    { time: '10:31', temperature: 25.4, humidity: 82.0, sprayerStatus: 'OFF', fanStatus: 'ON' },
    { time: '10:32', temperature: 25.6, humidity: 83.0, sprayerStatus: 'OFF', fanStatus: 'ON' },
    { time: '10:33', temperature: 25.2, humidity: 82.5, sprayerStatus: 'OFF', fanStatus: 'ON' }
  ];

  return (
    <div className="glass-card live-chart-card animate-fade-in">
      <div className="glass-card-header">
        <div className="glass-card-title">
          <Activity size={18} className="text-emerald" />
          <span>Real-Time Environmental Telemetry (Live Rolling Graph)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-dim">
            {data.length} Data Points
          </span>
          <span className={`badge ${isDataOffline ? 'badge-offline' : 'badge-healthy'}`}>
            <span className={`status-dot ${isDataOffline ? 'offline' : 'healthy pulse'}`} />
            {isDataOffline ? 'STREAM PAUSED' : 'LIVE STREAM'}
          </span>
        </div>
      </div>

      <div className="chart-container" style={{ width: '100%', height: height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" vertical={false} />

            <XAxis
              dataKey="time"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
            />

            {/* Left Y Axis: Temperature in °C */}
            <YAxis
              yAxisId="temp"
              domain={[16, 34]}
              stroke="#f59e0b"
              fontSize={11}
              tickFormatter={(v) => `${v}°C`}
              tickLine={false}
              axisLine={false}
            />

            {/* Right Y Axis: Humidity in % */}
            <YAxis
              yAxisId="hum"
              orientation="right"
              domain={[60, 100]}
              stroke="#10b981"
              fontSize={11}
              tickFormatter={(v) => `${v}%`}
              tickLine={false}
              axisLine={false}
            />

            <Tooltip content={<CustomTooltip />} />

            <Area
              yAxisId="hum"
              type="monotone"
              dataKey="humidity"
              name="Humidity (%)"
              stroke="#10b981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorHum)"
              isAnimationActive={false}
            />

            <Area
              yAxisId="temp"
              type="monotone"
              dataKey="temperature"
              name="Temperature (°C)"
              stroke="#f59e0b"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorTemp)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-legend-footer">
        <div className="legend-item">
          <span className="legend-pill bg-amber-400" />
          <span className="text-xs font-semibold">Temperature (°C)</span>
          <span className="text-xs text-dim">[Ideal: 20-25°C]</span>
        </div>
        <div className="legend-item">
          <span className="legend-pill bg-emerald" />
          <span className="text-xs font-semibold">Humidity (%)</span>
          <span className="text-xs text-dim">[Target: 80-92%]</span>
        </div>
      </div>
    </div>
  );
};

export default LiveSensorChart;
