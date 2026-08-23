import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { Activity, Clock, Droplets, Thermometer, Sparkles } from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0].payload;
    return (
      <div className="chart-tooltip glass-card" style={{ padding: '0.85rem 1rem', minWidth: '190px' }}>
        <div className="chart-tooltip-header flex items-center gap-1.5 mb-2 pb-1.5 border-b border-subtle">
          <Clock size={13} className="text-emerald" />
          <span className="font-mono text-xs font-bold text-white">{label || dataPoint.time}</span>
        </div>
        <div className="flex items-center justify-between gap-3 mb-1.5">
          <span className="flex items-center gap-1 text-amber text-xs font-semibold">
            <Thermometer size={14} /> Temp:
          </span>
          <span className="font-mono font-extrabold text-sm text-white">
            {dataPoint.temperature !== undefined ? Number(dataPoint.temperature).toFixed(1) : '--'} °C
          </span>
        </div>
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="flex items-center gap-1 text-emerald text-xs font-semibold">
            <Droplets size={14} /> Humidity:
          </span>
          <span className="font-mono font-extrabold text-sm text-white">
            {dataPoint.humidity !== undefined ? Number(dataPoint.humidity).toFixed(1) : '--'} %
          </span>
        </div>
        <div className="flex gap-1.5 pt-2 border-t border-subtle">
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

const LiveSensorChart = ({ height = 300 }) => {
  const { liveHistory, isDataOffline } = useTelemetry();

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
          <Activity size={20} className="text-emerald" />
          <span className="font-heading tracking-wider">Live Rolling Environmental Telemetry</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-dim">
            {data.length} Packets
          </span>
          <span className={`badge ${isDataOffline ? 'badge-offline' : 'badge-healthy'}`}>
            <span className={`status-dot ${isDataOffline ? 'offline' : 'healthy pulse'}`} />
            {isDataOffline ? 'PAUSED' : 'LIVE STREAM'}
          </span>
        </div>
      </div>

      <div className="chart-container" style={{ width: '100%', height: height }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#fbbf24" stopOpacity={0.0} />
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
              stroke="#fbbf24"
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
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorHum)"
              isAnimationActive={false}
            />

            <Area
              yAxisId="temp"
              type="monotone"
              dataKey="temperature"
              name="Temperature (°C)"
              stroke="#fbbf24"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorTemp)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="chart-legend-footer flex items-center justify-center gap-6 mt-3 pt-3 border-t border-subtle">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm" />
          <span className="text-xs font-bold text-white">Temperature (°C)</span>
          <span className="text-[11px] text-dim">[Ideal: 20–25°C]</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" />
          <span className="text-xs font-bold text-white">Relative Humidity (%)</span>
          <span className="text-[11px] text-dim">[Target: 80–92%]</span>
        </div>
      </div>
    </div>
  );
};

export default LiveSensorChart;
