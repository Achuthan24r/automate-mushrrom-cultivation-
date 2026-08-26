import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import {
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Bell,
  Volume2,
  VolumeX,
  Trash2,
  Check,
  Info,
  Sparkles,
  Thermometer,
  Droplets,
  Eye,
  Sliders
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
  const { t } = useLanguage();

  const [filter, setFilter] = useState('all'); // 'all' | 'critical' | 'warning' | 'active' | 'resolved'
  const [clearing, setClearing] = useState(false);
  const [soundTesting, setSoundTesting] = useState(false);

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'active') return !a.resolved;
    if (filter === 'resolved') return a.resolved;
    if (filter === 'critical') return !a.resolved && a.severity === 'critical';
    if (filter === 'warning') return !a.resolved && a.severity === 'warning';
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

  // Play pleasant web audio chime
  const playSoundTest = () => {
    setSoundTesting(true);
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.4);
      }
    } catch (e) {
      console.warn('Audio test not supported:', e);
    }
    setTimeout(() => setSoundTesting(false), 500);
  };

  const handleResolveAll = () => {
    activeAlerts.forEach(a => handleResolveAlert(a._id));
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">{t('alerts.title', 'Alerts & Alarm Incident Center')}</h1>
              <p className="text-muted text-sm mt-0.5">
                {t('alerts.subtitle', 'Real-time threshold deviations, hardware disconnect watchdogs, and color disease anomalies.')}
              </p>
            </div>
          </div>
        </div>

        {/* Audio Alert Toggle, Test Sound, Clear Resolved */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            className={`btn btn-sm ${settings.audioAlertsEnabled ? 'btn-primary' : 'btn-secondary'}`}
            onClick={toggleAudioAlerts}
            title="Toggle Audio Tone on Anomaly"
          >
            {settings.audioAlertsEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            <span>{t('alerts.acousticAlarm', 'Acoustic Alarm:')} {settings.audioAlertsEnabled ? t('common.on', 'ON') : t('common.muted', 'MUTED')}</span>
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={playSoundTest}
            title="Test Alarm Sound"
          >
            <Sparkles size={14} className={soundTesting ? 'text-amber animate-spin' : 'text-emerald'} />
            <span>{t('alerts.testSound', 'Test Sound')}</span>
          </button>

          {activeAlerts.length > 0 && (
            <button
              className="btn btn-outline-emerald btn-sm"
              onClick={handleResolveAll}
              title="Acknowledge all open alerts"
            >
              <CheckCircle2 size={14} />
              <span>{t('alerts.acknowledgeAll', 'Acknowledge All')}</span>
            </button>
          )}

          <button
            className="btn btn-secondary btn-sm"
            onClick={handleClearResolved}
            disabled={clearing}
          >
            <Trash2 size={14} className="text-rose" />
            <span>{t('alerts.clearResolved', 'Clear Resolved')}</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-5 border-card flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('alerts.activeAlarms', 'Active Alarms')}</span>
            <div className="text-2xl font-bold font-heading text-rose mt-1 flex items-center gap-2">
              <span>{activeAlerts.length}</span>
              {activeAlerts.length > 0 && <span className="status-dot critical pulse" />}
            </div>
            <span className="text-[11px] text-dim block mt-0.5">{t('alerts.requireAck', 'Require operator acknowledgement')}</span>
          </div>
          <div className="sensor-icon-circle icon-temp">
            <ShieldAlert size={22} className="text-rose" />
          </div>
        </div>

        <div className="glass-card p-5 border-card flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('alerts.totalIncidents', 'Total Incidents Recorded')}</span>
            <div className="text-2xl font-bold font-heading text-white mt-1">{alerts.length}</div>
            <span className="text-[11px] text-dim block mt-0.5">{t('alerts.cumulativeLog', 'Cumulative farm log history')}</span>
          </div>
          <div className="sensor-icon-circle icon-color">
            <Bell size={22} className="text-cyan" />
          </div>
        </div>

        <div className="glass-card p-5 border-card flex items-center justify-between">
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">{t('alerts.resolvedRate', 'Resolved Rate')}</span>
            <div className="text-2xl font-bold font-heading text-emerald mt-1">
              {alerts.length > 0
                ? `${Math.round((alerts.filter(a => a.resolved).length / alerts.length) * 100)}%`
                : '100%'}
            </div>
            <span className="text-[11px] text-dim block mt-0.5">{alerts.filter(a => a.resolved).length} {t('alerts.resolvedCount', 'incidents resolved')}</span>
          </div>
          <div className="sensor-icon-circle icon-hum">
            <CheckCircle2 size={22} className="text-emerald" />
          </div>
        </div>
      </div>

      {/* Threshold Reference Matrix Overview */}
      <div className="glass-card p-5 mb-6 border-card">
        <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
          <Sliders size={16} className="text-emerald" />
          <span>{t('alerts.activeTriggerBounds', 'Active Environmental Trigger Bounds')}</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
          <div className="p-3 rounded-xl bg-surface-elevated border border-subtle">
            <div className="flex items-center justify-between text-muted mb-1">
              <span className="font-semibold flex items-center gap-1.5"><Thermometer size={14} className="text-amber-400" /> {t('sensors.temperature', 'Temperature')}</span>
              <span className="badge badge-healthy btn-sm font-mono">{settings.tempMin || 18}–{settings.tempMax || 26}°C</span>
            </div>
            <span className="text-[11px] text-dim">Alarm triggers if &gt;28.5°C or &lt;16°C.</span>
          </div>

          <div className="p-3 rounded-xl bg-surface-elevated border border-subtle">
            <div className="flex items-center justify-between text-muted mb-1">
              <span className="font-semibold flex items-center gap-1.5"><Droplets size={14} className="text-emerald" /> {t('sensors.humidity', 'Relative Humidity')}</span>
              <span className="badge badge-healthy btn-sm font-mono">{settings.humidityMin || 80}–{settings.humidityMax || 95}%</span>
            </div>
            <span className="text-[11px] text-dim">Alarm triggers if &lt;70% RH or &gt;97% RH.</span>
          </div>

          <div className="p-3 rounded-xl bg-surface-elevated border border-subtle">
            <div className="flex items-center justify-between text-muted mb-1">
              <span className="font-semibold flex items-center gap-1.5"><Eye size={14} className="text-cyan" /> {t('sensors.colorHealthIndication', 'TCS3200 Cap Pigment')}</span>
              <span className="badge badge-healthy btn-sm font-mono">RGB Baseline</span>
            </div>
            <span className="text-[11px] text-dim">Alarm triggers on severe spectral deviation.</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="glass-card mb-6 p-2 flex flex-wrap gap-2 border-card">
        <button
          className={`btn btn-sm ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('all')}
        >
          {t('alerts.allIncidents', 'All Notifications')} ({alerts.length})
        </button>
        <button
          className={`btn btn-sm ${filter === 'active' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('active')}
        >
          {t('alerts.activeAlarms', 'Active Alarms')} ({activeAlerts.length})
        </button>
        <button
          className={`btn btn-sm ${filter === 'critical' ? 'btn-danger' : 'btn-secondary'}`}
          onClick={() => setFilter('critical')}
        >
          {t('alerts.criticalOnly', 'Critical Only')} ({alerts.filter(a => !a.resolved && a.severity === 'critical').length})
        </button>
        <button
          className={`btn btn-sm ${filter === 'resolved' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setFilter('resolved')}
        >
          {t('alerts.resolved', 'Resolved')} ({alerts.filter(a => a.resolved).length})
        </button>
      </div>

      {/* Alerts List */}
      <div className="glass-card border-card">
        {filteredAlerts.length === 0 ? (
          <div className="alerts-empty-state py-12 text-center">
            <CheckCircle2 size={40} className="text-emerald mx-auto mb-2" />
            <h3 className="font-bold text-base text-white">{t('alerts.noActiveAlarms', 'No active incident alarms to display')}</h3>
            <p className="text-xs text-muted max-w-sm mx-auto mt-1">
              {t('alerts.allParametersSafe', 'All environmental telemetry parameters, closed-loop relays, and Bluetooth packets are within safe target ranges.')}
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
                  <div className="flex items-start gap-3.5">
                    <div className={`mt-0.5 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      alert.resolved ? 'bg-slate-800 text-dim' :
                      isCritical ? 'bg-rose-500/20 text-rose border border-rose-500/40 shadow-glow' :
                      isWarning ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                      'bg-emerald-500/20 text-emerald border border-emerald-500/40'
                    }`}>
                      {alert.resolved ? <Check size={18} /> :
                       isCritical ? <ShieldAlert size={18} /> :
                       isWarning ? <AlertTriangle size={18} /> : <Info size={18} />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`badge btn-sm ${
                          alert.resolved ? 'badge-offline' :
                          isCritical ? 'badge-critical' :
                          isWarning ? 'badge-warning' : 'badge-healthy'
                        }`}>
                          {alert.resolved ? t('alerts.resolved', 'RESOLVED') : alert.severity.toUpperCase()}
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
                      <span>{t('alerts.acknowledgeResolve', 'Acknowledge & Resolve')}</span>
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

