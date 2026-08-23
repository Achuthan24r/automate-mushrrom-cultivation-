import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import LiveSensorChart from '../charts/LiveSensorChart';
import {
  Activity,
  Thermometer,
  Droplets,
  Eye,
  Clock,
  Waves,
  Wind,
  Cog,
  ShieldCheck,
  TrendingUp,
  Sliders
} from 'lucide-react';

const Monitoring = () => {
  const { sensorData, liveHistory, isDataOffline } = useTelemetry();

  // Compute live statistics from rolling window
  const temps = liveHistory.map(d => d.temperature).filter(v => v !== undefined);
  const hums = liveHistory.map(d => d.humidity).filter(v => v !== undefined);

  const minTemp = temps.length > 0 ? Math.min(...temps).toFixed(1) : (sensorData.temperature || 24.5);
  const maxTemp = temps.length > 0 ? Math.max(...temps).toFixed(1) : (sensorData.temperature || 25.8);
  const avgTemp = temps.length > 0 ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : sensorData.temperature;

  const minHum = hums.length > 0 ? Math.min(...hums).toFixed(1) : (sensorData.humidity || 80.0);
  const maxHum = hums.length > 0 ? Math.max(...hums).toFixed(1) : (sensorData.humidity || 85.0);
  const avgHum = hums.length > 0 ? (hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1) : sensorData.humidity;

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Activity className="text-emerald" size={28} />
          <h1 className="text-2xl md:text-3xl font-extrabold">Real-Time Telemetry & Telemetry Logs</h1>
        </div>
        <p className="text-muted text-sm mt-1">
          High-frequency rolling environmental data streams and real-time actuators monitoring.
        </p>
      </div>

      {/* Main Rolling Live Chart */}
      <div className="mb-6">
        <LiveSensorChart height={340} />
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Temperature Stats */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Temperature Window</span>
            <Thermometer size={16} className="text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold font-heading text-white mb-2">
            {sensorData.temperature}°C
          </div>
          <div className="grid grid-cols-3 gap-1 text-xs pt-2 border-t border-subtle">
            <div>
              <span className="text-muted block text-[10px]">MIN</span>
              <span className="font-mono font-bold text-emerald">{minTemp}°C</span>
            </div>
            <div>
              <span className="text-muted block text-[10px]">AVG</span>
              <span className="font-mono font-bold text-amber-400">{avgTemp}°C</span>
            </div>
            <div>
              <span className="text-muted block text-[10px]">MAX</span>
              <span className="font-mono font-bold text-rose">{maxTemp}°C</span>
            </div>
          </div>
        </div>

        {/* Humidity Stats */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Humidity Window</span>
            <Droplets size={16} className="text-emerald" />
          </div>
          <div className="text-2xl font-extrabold font-heading text-white mb-2">
            {sensorData.humidity}%
          </div>
          <div className="grid grid-cols-3 gap-1 text-xs pt-2 border-t border-subtle">
            <div>
              <span className="text-muted block text-[10px]">MIN</span>
              <span className="font-mono font-bold text-amber-400">{minHum}%</span>
            </div>
            <div>
              <span className="text-muted block text-[10px]">AVG</span>
              <span className="font-mono font-bold text-emerald">{avgHum}%</span>
            </div>
            <div>
              <span className="text-muted block text-[10px]">MAX</span>
              <span className="font-mono font-bold text-cyan">{maxHum}%</span>
            </div>
          </div>
        </div>

        {/* Color Sensor Telemetry */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Spectral Color RGB</span>
            <Eye size={16} className="text-cyan" />
          </div>
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-7 h-7 rounded-full border border-white/20 shadow-sm"
              style={{ backgroundColor: `rgb(${sensorData.red}, ${sensorData.green}, ${sensorData.blue})` }}
            />
            <span className="font-mono text-sm font-bold">
              R:{sensorData.red} G:{sensorData.green} B:{sensorData.blue}
            </span>
          </div>
          <div className="text-xs text-muted pt-2 border-t border-subtle flex justify-between">
            <span>Health Indication:</span>
            <span className="font-bold text-emerald">{sensorData.mushroomHealth}</span>
          </div>
        </div>

        {/* Actuators Summary */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase">Actuators Active</span>
            <Sliders size={16} className="text-purple-400" />
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className={`badge ${sensorData.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              Spray: {sensorData.sprayerStatus}
            </span>
            <span className={`badge ${sensorData.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              Fan: {sensorData.fanStatus}
            </span>
            <span className={`badge ${sensorData.motorStatus === 'ON' ? 'badge-critical' : 'badge-off'}`}>
              Motor: {sensorData.motorStatus}
            </span>
          </div>
          <div className="text-xs text-muted pt-2 border-t border-subtle">
            <span>Automation: </span>
            <strong className="text-emerald">Arduino Closed-Loop</strong>
          </div>
        </div>
      </div>

      {/* Rolling Telemetry Stream Table */}
      <div className="glass-card">
        <div className="glass-card-header">
          <div className="glass-card-title">
            <Clock size={16} className="text-emerald" />
            <span>Rolling Telemetry Stream (Live Buffer)</span>
          </div>
          <span className="text-xs text-dim font-mono">
            {liveHistory.length} Packets Buffered
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle text-xs text-muted uppercase font-semibold">
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4">Temperature</th>
                <th className="py-3 px-4">Humidity</th>
                <th className="py-3 px-4">Color RGB</th>
                <th className="py-3 px-4">Health Indication</th>
                <th className="py-3 px-4">Sprayer</th>
                <th className="py-3 px-4">Fan</th>
                <th className="py-3 px-4">Collection Motor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle font-mono text-xs">
              {liveHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-6 text-muted">
                    Waiting for hardware packets...
                  </td>
                </tr>
              ) : (
                [...liveHistory].reverse().map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-white">{row.time}</td>
                    <td className="py-2.5 px-4 text-amber-400 font-bold">{row.temperature}°C</td>
                    <td className="py-2.5 px-4 text-emerald font-bold">{row.humidity}%</td>
                    <td className="py-2.5 px-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-3 h-3 rounded-full inline-block border border-white/20"
                          style={{ backgroundColor: `rgb(${row.red || 180}, ${row.green || 175}, ${row.blue || 170})` }}
                        />
                        <span>{row.red || 180},{row.green || 175},{row.blue || 170}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="badge badge-healthy btn-sm font-bold">HEALTHY</span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`badge btn-sm ${row.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                        {row.sprayerStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`badge btn-sm ${row.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                        {row.fanStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4">
                      <span className={`badge btn-sm ${row.motorStatus === 'ON' ? 'badge-critical' : 'badge-off'}`}>
                        {row.motorStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Monitoring;
