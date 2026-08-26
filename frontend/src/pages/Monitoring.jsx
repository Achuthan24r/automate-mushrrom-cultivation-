import React from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import LiveSensorChart from '../charts/LiveSensorChart';
import {
  Activity,
  Thermometer,
  Droplets,
  Eye,
  Clock,
  Sliders,
  Sparkles
} from 'lucide-react';

const Monitoring = () => {
  const { sensorData, liveHistory, settings, isDataOffline } = useTelemetry();
  const { t } = useLanguage();

  // Compute live statistics from rolling window
  const temps = liveHistory.map(d => Number(d.temperature)).filter(v => !isNaN(v));
  const hums = liveHistory.map(d => Number(d.humidity)).filter(v => !isNaN(v));

  const minTemp = temps.length > 0 ? Math.min(...temps).toFixed(1) : (sensorData.temperature || 24.5);
  const maxTemp = temps.length > 0 ? Math.max(...temps).toFixed(1) : (sensorData.temperature || 25.8);
  const avgTemp = temps.length > 0 ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : sensorData.temperature;

  const minHum = hums.length > 0 ? Math.min(...hums).toFixed(1) : (sensorData.humidity || 80.0);
  const maxHum = hums.length > 0 ? Math.max(...hums).toFixed(1) : (sensorData.humidity || 85.0);
  const avgHum = hums.length > 0 ? (hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1) : sensorData.humidity;

  const tempMinTarget = settings.tempMin || 18;
  const tempMaxTarget = settings.tempMax || 26;
  const humMinTarget = settings.humidityMin || 80;
  const humMaxTarget = settings.humidityMax || 95;

  // Threshold evaluation helper
  const getTempColorClass = (val) => {
    const num = Number(val);
    if (isNaN(num)) return 'text-white';
    if (num >= tempMinTarget && num <= tempMaxTarget) return 'text-emerald';
    if (num > tempMaxTarget + 2 || num < tempMinTarget - 2) return 'text-rose';
    return 'text-amber-400';
  };

  const getHumColorClass = (val) => {
    const num = Number(val);
    if (isNaN(num)) return 'text-white';
    if (num >= humMinTarget && num <= humMaxTarget) return 'text-emerald';
    if (num < humMinTarget - 10 || num > humMaxTarget + 5) return 'text-rose';
    return 'text-amber-400';
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
              <Activity size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">{t('monitoring.title', 'Live Telemetry & Stream Buffer')}</h1>
              <p className="text-muted text-sm mt-0.5">
                {t('monitoring.subtitle', 'High-frequency rolling environmental data streams, dynamic threshold statistics, and closed-loop relay matrix.')}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`badge ${isDataOffline ? 'badge-offline' : 'badge-healthy'}`}>
            <span className={`status-dot ${isDataOffline ? 'offline' : 'healthy pulse'}`} />
            {isDataOffline ? t('nav.dataOffline', 'DATA OFFLINE') : t('dashboard.realTimeStream', '2.0s REAL-TIME STREAM')}
          </span>
        </div>
      </div>

      {/* Main Rolling Live Chart */}
      <div className="mb-6">
        <LiveSensorChart height={340} />
      </div>

      {/* Statistics Cards Grid with Context-Aware Threshold Colors */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Temperature Stats */}
        <div className="glass-card p-5 border-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('monitoring.tempWindow', 'Temperature Window')}</span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber">
              <Thermometer size={16} />
            </div>
          </div>
          <div className={`text-2xl font-extrabold font-heading mb-3 ${getTempColorClass(sensorData.temperature)}`}>
            {sensorData.temperature !== undefined ? `${sensorData.temperature}°C` : '--.-°C'}
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs pt-3 border-t border-subtle">
            <div className="bg-surface-elevated p-2 rounded-lg border border-subtle">
              <span className="text-muted block text-[10px] uppercase font-bold">{t('monitoring.min', 'MIN')}</span>
              <span className={`font-mono font-bold text-xs ${getTempColorClass(minTemp)}`}>{minTemp}°C</span>
            </div>
            <div className="bg-surface-elevated p-2 rounded-lg border border-subtle">
              <span className="text-muted block text-[10px] uppercase font-bold">{t('monitoring.avg', 'AVG')}</span>
              <span className={`font-mono font-bold text-xs ${getTempColorClass(avgTemp)}`}>{avgTemp}°C</span>
            </div>
            <div className="bg-surface-elevated p-2 rounded-lg border border-subtle">
              <span className="text-muted block text-[10px] uppercase font-bold">{t('monitoring.max', 'MAX')}</span>
              <span className={`font-mono font-bold text-xs ${getTempColorClass(maxTemp)}`}>{maxTemp}°C</span>
            </div>
          </div>
        </div>

        {/* Humidity Stats */}
        <div className="glass-card p-5 border-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('monitoring.humidityWindow', 'Humidity Window')}</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald">
              <Droplets size={16} />
            </div>
          </div>
          <div className={`text-2xl font-extrabold font-heading mb-3 ${getHumColorClass(sensorData.humidity)}`}>
            {sensorData.humidity !== undefined ? `${sensorData.humidity}%` : '--.-%'}
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs pt-3 border-t border-subtle">
            <div className="bg-surface-elevated p-2 rounded-lg border border-subtle">
              <span className="text-muted block text-[10px] uppercase font-bold">{t('monitoring.min', 'MIN')}</span>
              <span className={`font-mono font-bold text-xs ${getHumColorClass(minHum)}`}>{minHum}%</span>
            </div>
            <div className="bg-surface-elevated p-2 rounded-lg border border-subtle">
              <span className="text-muted block text-[10px] uppercase font-bold">{t('monitoring.avg', 'AVG')}</span>
              <span className={`font-mono font-bold text-xs ${getHumColorClass(avgHum)}`}>{avgHum}%</span>
            </div>
            <div className="bg-surface-elevated p-2 rounded-lg border border-subtle">
              <span className="text-muted block text-[10px] uppercase font-bold">{t('monitoring.max', 'MAX')}</span>
              <span className={`font-mono font-bold text-xs ${getHumColorClass(maxHum)}`}>{maxHum}%</span>
            </div>
          </div>
        </div>

        {/* Color Sensor Telemetry */}
        <div className="glass-card p-5 border-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('monitoring.spectralWindow', 'Spectral Color RGB')}</span>
            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan">
              <Eye size={16} />
            </div>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-8 h-8 rounded-full border border-white/20 shadow-md transition-all shrink-0"
              style={{ backgroundColor: `rgb(${sensorData.red || 180}, ${sensorData.green || 175}, ${sensorData.blue || 170})` }}
            />
            <span className="font-mono text-sm font-bold text-white">
              R:{sensorData.red || 180} G:{sensorData.green || 175} B:{sensorData.blue || 170}
            </span>
          </div>
          <div className="text-xs text-muted pt-3 border-t border-subtle flex items-center justify-between">
            <span>{t('history.healthCol', 'Health Status')}:</span>
            <span className={`badge ${
              sensorData.mushroomHealth === 'DISEASE' ? 'badge-critical' :
              sensorData.mushroomHealth === 'WARNING' ? 'badge-warning' : 'badge-healthy'
            } btn-sm font-bold`}>
              {sensorData.mushroomHealth || t('common.healthy', 'HEALTHY')}
            </span>
          </div>
        </div>

        {/* Actuators Summary */}
        <div className="glass-card p-5 border-card">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">{t('monitoring.actuatorMatrix', 'Actuator States')}</span>
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
              <Sliders size={16} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            <span className={`badge btn-sm ${sensorData.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              {t('history.sprayerCol', 'Spray')}: {sensorData.sprayerStatus}
            </span>
            <span className={`badge btn-sm ${sensorData.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
              {t('history.fanCol', 'Fan')}: {sensorData.fanStatus}
            </span>
            <span className={`badge btn-sm ${sensorData.motorStatus === 'ON' ? 'badge-critical' : 'badge-off'}`}>
              {t('history.motorCol', 'Motor')}: {sensorData.motorStatus}
            </span>
          </div>
          <div className="text-xs text-muted pt-3 border-t border-subtle flex items-center justify-between">
            <span>{t('common.status', 'Mode')}:</span>
            <strong className="text-emerald font-mono">{t('sensors.autonomousClosedLoop', 'Autonomous 5V Relays')}</strong>
          </div>
        </div>
      </div>

      {/* Rolling Telemetry Stream Table */}
      <div className="glass-card border-card">
        <div className="glass-card-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="glass-card-title flex items-center gap-2">
            <Clock size={18} className="text-emerald" />
            <span className="font-heading font-bold text-white">{t('deviceStatus.terminalConsole', 'Live Rolling Packet Stream Buffer')}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-dim font-mono">
              {liveHistory.length} Packets
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-subtle bg-surface-elevated/60 text-xs text-muted uppercase font-semibold">
                <th className="py-3 px-4">{t('history.timestampCol', 'Timestamp')}</th>
                <th className="py-3 px-4">{t('history.tempCol', 'Temperature')}</th>
                <th className="py-3 px-4">{t('history.humCol', 'Humidity')}</th>
                <th className="py-3 px-4">{t('history.spectralCol', 'Color RGB')}</th>
                <th className="py-3 px-4">{t('history.healthCol', 'Health Indication')}</th>
                <th className="py-3 px-4">{t('history.sprayerCol', 'Sprayer (D4)')}</th>
                <th className="py-3 px-4">{t('history.fanCol', 'Fan (D5)')}</th>
                <th className="py-3 px-4">{t('history.motorCol', 'Motor (D6)')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle font-mono text-xs">
              {liveHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-muted font-sans">
                    <Sparkles className="mx-auto mb-2 text-emerald animate-pulse" size={24} />
                    {t('sensors.healthOfflineMsg', 'Waiting for incoming hardware packets from Arduino HC-05...')}
                  </td>
                </tr>
              ) : (
                [...liveHistory].reverse().map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-white">{row.time}</td>
                    <td className={`py-2.5 px-4 font-bold ${getTempColorClass(row.temperature)}`}>
                      {row.temperature}°C
                    </td>
                    <td className={`py-2.5 px-4 font-bold ${getHumColorClass(row.humidity)}`}>
                      {row.humidity}%
                    </td>
                    <td className="py-2.5 px-4">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full inline-block border border-white/20 shadow-sm"
                          style={{ backgroundColor: `rgb(${row.red || 180}, ${row.green || 175}, ${row.blue || 170})` }}
                        />
                        <span>{row.red || 180},{row.green || 175},{row.blue || 170}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${
                        row.mushroomHealth === 'DISEASE' ? 'badge-critical' :
                        row.mushroomHealth === 'WARNING' ? 'badge-warning' : 'badge-healthy'
                      } font-bold`}>
                        {row.mushroomHealth || 'HEALTHY'}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${row.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                        {row.sprayerStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${row.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                        {row.fanStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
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

