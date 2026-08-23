import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Bell,
  Volume2,
  VolumeX,
  Trash2,
  Filter,
  Check,
  Info
} from 'lucide-react';
import { clearResolvedAlerts } from '../services/api';

const Alerts = () => {
  const {
    alerts,
    activeAlerts,
    handleResolveAlert,
    settings,
    setSettings
  } = useTelemetry();

  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'resolved'
  const [clearing, setClearing] = useState(false);

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'active') return !a.resolved;
    if (filter === 'resolved') return a.resolved;
    return true;
  });

  const handleClearResolved = async () => {
    setClearing(true);
    try {
      await clearResolvedAlerts();
    } catch (e) {
      console.warn(e);
    } finally {
      setClearing(false);
    }
  };

  const toggleAudioAlerts = () => {
    setSettings(prev => ({ ...prev, audioAlertsEnabled: !prev.audioAlertsEnabled }));
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-amber-400" size={28} />
            <h1 className="text-2xl md:text-3xl font-extrabold">Alerts & Warning Center</h1>
          </div>
          <p className="text-muted text-sm mt-1">
            Real-time threshold violations, hardware disconnect warnings, and color disease anomalies.
          </p>
        </div>

        {/* Audio Alert Toggle & Clear Resolved */}
        <div className="flex items-center gap-2">
          <button
            className={`btn btn-sm ${settings.audioAlertsEnabled ? 'btn-primary' : 'btn-secondary'}`}
            onClick={toggleAudioAlerts}
            title="Toggle Audio Beep on Anomaly"
          >
            {settings.audioAlertsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
            <span>Audio Chime: {settings.audioAlertsEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={handleClearResolved}
            disabled={clearing}
          >
            <Trash2 size={15} className="text-rose" />
            <span>Clear Resolved</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Active Alerts</span>
            <div className="text-2xl font-bold font-heading text-rose mt-1">{activeAlerts.length}</div>
          </div>
          <div className="sensor-icon-circle icon-temp">
            <ShieldAlert size={20} className="text-rose" />
          </div>
        </div>

        <div className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Total Recorded</span>
            <div className="text-2xl font-bold font-heading text-white mt-1">{alerts.length}</div>
          </div>
          <div className="sensor-icon-circle icon-color">
            <Bell size={20} className="text-cyan" />
          </div>
        </div>

        <div className="glass-card p-4 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Resolved Status</span>
            <div className="text-2xl font-bold font-heading text-emerald mt-1">
              {alerts.filter(a => a.resolved).length}
            </div>
          </div>
          <div className="sensor-icon-circle icon-hum">
            <CheckCircle2 size={20} className="text-emerald" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="glass-card mb-6 p-2 flex gap-2">
        <button
          className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          All Notifications ({alerts.length})
        </button>
        <button
          className={`btn btn-sm ${filter === 'active' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('active')}
        >
          Active Alarms ({activeAlerts.length})
        </button>
        <button
          className={`btn btn-sm ${filter === 'resolved' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('resolved')}
        >
          Resolved ({alerts.filter(a => a.resolved).length})
        </button>
      </div>

      {/* Alerts List */}
      <div className="glass-card">
        {filteredAlerts.length === 0 ? (
          <div className="alerts-empty-state py-12">
            <CheckCircle2 size={36} className="text-emerald mb-2" />
            <h3 className="font-bold text-base text-white">No alerts to display</h3>
            <p className="text-xs text-muted max-w-sm">
              All environmental telemetry parameters and hardware links are operating within target specifications.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-subtle">
            {filteredAlerts.map((alert) => {
              const isCritical = alert.severity === 'critical';
              const isWarning = alert.severity === 'warning';

              return (
                <div
                  key={alert._id}
                  className={`p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors hover:bg-white/5 ${alert.resolved ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      alert.resolved ? 'bg-slate-800 text-dim' :
                      isCritical ? 'bg-rose-500/20 text-rose border border-rose/30' :
                      isWarning ? 'bg-amber-500/20 text-amber-400 border border-amber/30' :
                      'bg-emerald-500/20 text-emerald border border-emerald/30'
                    }`}>
                      {alert.resolved ? <Check size={16} /> :
                       isCritical ? <ShieldAlert size={16} /> :
                       isWarning ? <AlertTriangle size={16} /> : <Info size={16} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`badge btn-sm ${
                          alert.resolved ? 'badge-offline' :
                          isCritical ? 'badge-critical' :
                          isWarning ? 'badge-warning' : 'badge-healthy'
                        }`}>
                          {alert.resolved ? 'RESOLVED' : alert.severity.toUpperCase()}
                        </span>
                        <span className="text-xs font-mono text-dim">
                          {new Date(alert.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-white mt-1">
                        {alert.message}
                      </p>
                    </div>
                  </div>

                  {!alert.resolved && (
                    <button
                      className="btn btn-sm btn-secondary shrink-0"
                      onClick={() => handleResolveAlert(alert._id)}
                    >
                      <Check size={14} className="text-emerald" />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;
