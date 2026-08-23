import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { updateSettings } from '../services/api';
import {
  Settings as SettingsIcon,
  Save,
  Cpu,
  Sliders,
  Eye,
  Thermometer,
  Droplets,
  Bell,
  AlertCircle,
  CheckCircle2,
  Info,
  Sparkles,
  Layers,
  Volume2,
  Check
} from 'lucide-react';

const Settings = () => {
  const { settings, setSettings } = useTelemetry();
  const [formData, setFormData] = useState({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedPresetKey, setSelectedPresetKey] = useState('oyster');

  // Mushroom Presets
  const speciesPresets = {
    oyster: {
      name: 'Oyster Mushroom (Pleurotus ostreatus)',
      short: 'Oyster Mushroom',
      icon: '🍄',
      tempMin: 18.0,
      tempMax: 26.0,
      humidityMin: 80.0,
      humidityMax: 95.0,
      targetRed: 180,
      targetGreen: 175,
      targetBlue: 170
    },
    shiitake: {
      name: 'Shiitake Mushroom (Lentinula edodes)',
      short: 'Shiitake Mushroom',
      icon: '🪵',
      tempMin: 16.0,
      tempMax: 22.0,
      humidityMin: 75.0,
      humidityMax: 90.0,
      targetRed: 120,
      targetGreen: 85,
      targetBlue: 60
    },
    button: {
      name: 'White Button Mushroom (Agaricus bisporus)',
      short: 'White Button',
      icon: '⚪',
      tempMin: 14.0,
      tempMax: 20.0,
      humidityMin: 85.0,
      humidityMax: 92.0,
      targetRed: 220,
      targetGreen: 215,
      targetBlue: 210
    },
    lions_mane: {
      name: "Lion's Mane (Hericium erinaceus)",
      short: "Lion's Mane",
      icon: '🦁',
      tempMin: 18.0,
      tempMax: 24.0,
      humidityMin: 85.0,
      humidityMax: 95.0,
      targetRed: 240,
      targetGreen: 235,
      targetBlue: 230
    }
  };

  const applyPreset = (key) => {
    setSelectedPresetKey(key);
    const preset = speciesPresets[key];
    if (preset) {
      setFormData(prev => ({
        ...prev,
        mushroomSpecies: preset.name,
        tempMin: preset.tempMin,
        tempMax: preset.tempMax,
        humidityMin: preset.humidityMin,
        humidityMax: preset.humidityMax,
        targetRed: preset.targetRed,
        targetGreen: preset.targetGreen,
        targetBlue: preset.targetBlue
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    try {
      const res = await updateSettings(formData);
      if (res?.data) {
        setSettings(res.data);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
            <SettingsIcon size={20} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">System Settings & Calibration</h1>
            <p className="text-muted text-sm mt-0.5">
              Customize threshold parameters, TCS3200 spectral baselines, and cultivation profiles.
            </p>
          </div>
        </div>
      </div>

      {savedSuccess && (
        <div className="glass-card mb-6 p-4 border-emerald flex items-center gap-2.5 text-emerald animate-fade-in">
          <CheckCircle2 size={20} />
          <span className="text-sm font-bold">Cultivation & Monitoring configuration successfully updated!</span>
        </div>
      )}

      {/* Architecture Separation Notice */}
      <div className="glass-card mb-6 p-5 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-amber shrink-0 mt-0.5" />
          <div className="text-xs text-muted leading-relaxed">
            <strong className="text-amber block text-sm font-bold mb-0.5">Physical Separation Notice:</strong>
            These form controls configure the <strong>MushroomGuard Monitoring & Visualizer Engine</strong>. The <strong>Arduino microcontroller</strong> executes the physical closed-loop relay automation independently based on its flashed code.
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Interactive Species Preset Chooser */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders size={18} className="text-emerald" />
              <span>Cultivation Species Preset Quick-Chooser</span>
            </h3>
            <span className="text-xs text-muted">Click to auto-fill thresholds</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {Object.entries(speciesPresets).map(([key, item]) => {
              const isSelected = selectedPresetKey === key;
              return (
                <div
                  key={key}
                  className={`species-preset-card ${isSelected ? 'active' : ''}`}
                  onClick={() => applyPreset(key)}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xl">{item.icon}</span>
                    {isSelected && <span className="badge badge-healthy btn-sm"><Check size={10} /> Active</span>}
                  </div>
                  <strong className="text-sm font-bold text-white block mb-0.5">{item.short}</strong>
                  <span className="text-[11px] font-mono text-dim block">
                    {item.tempMin}–{item.tempMax}°C • {item.humidityMin}–{item.humidityMax}% RH
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Farm & Hardware Identity Form */}
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Cpu size={18} className="text-emerald" />
            <span>Farm & Unit Profile Information</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Farm / Cultivation Unit Name</label>
              <input
                type="text"
                className="input-field"
                value={formData.farmName || ''}
                onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                placeholder="e.g. BioSpore Smart Cultivation Unit #1"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Active Mushroom Species</label>
              <input
                type="text"
                className="input-field"
                value={formData.mushroomSpecies || ''}
                onChange={(e) => setFormData({ ...formData, mushroomSpecies: e.target.value })}
                placeholder="e.g. Oyster Mushroom (Pleurotus ostreatus)"
              />
            </div>
          </div>
        </div>

        {/* 3. Temperature & Humidity Thresholds Form */}
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Thermometer size={18} className="text-amber" />
            <span>Environmental Telemetry Threshold Bounds</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="form-group">
              <label className="form-label">Temp Target Min (°C)</label>
              <input
                type="number"
                step="0.5"
                className="input-field font-mono"
                value={formData.tempMin ?? 18}
                onChange={(e) => setFormData({ ...formData, tempMin: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Temp Target Max (°C)</label>
              <input
                type="number"
                step="0.5"
                className="input-field font-mono"
                value={formData.tempMax ?? 26}
                onChange={(e) => setFormData({ ...formData, tempMax: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Humidity Min Target (%)</label>
              <input
                type="number"
                step="1"
                className="input-field font-mono"
                value={formData.humidityMin ?? 80}
                onChange={(e) => setFormData({ ...formData, humidityMin: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Humidity Max Target (%)</label>
              <input
                type="number"
                step="1"
                className="input-field font-mono"
                value={formData.humidityMax ?? 95}
                onChange={(e) => setFormData({ ...formData, humidityMax: parseFloat(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* 4. TCS3200 Color Sensor Baseline Calibration Form */}
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Eye size={18} className="text-cyan" />
            <span>TCS3200 Spectral Color Sensor Baseline Calibration</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="form-group">
              <label className="form-label text-rose">Baseline RED (0–255)</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field font-mono"
                value={formData.targetRed ?? 180}
                onChange={(e) => setFormData({ ...formData, targetRed: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label text-emerald">Baseline GREEN (0–255)</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field font-mono"
                value={formData.targetGreen ?? 175}
                onChange={(e) => setFormData({ ...formData, targetGreen: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="form-group">
              <label className="form-label text-cyan">Baseline BLUE (0–255)</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field font-mono"
                value={formData.targetBlue ?? 170}
                onChange={(e) => setFormData({ ...formData, targetBlue: parseInt(e.target.value, 10) })}
              />
            </div>
          </div>
        </div>

        {/* 5. Watchdog & Alert Preferences */}
        <div className="glass-card p-6">
          <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
            <Bell size={18} className="text-emerald" />
            <span>Reliability & Alarm Preferences</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="form-group mb-0">
              <label className="form-label">Stale Telemetry Watchdog Timeout (Seconds)</label>
              <input
                type="number"
                min="3"
                max="60"
                className="input-field font-mono"
                value={formData.staleTimeoutSec ?? 8}
                onChange={(e) => setFormData({ ...formData, staleTimeoutSec: parseInt(e.target.value, 10) })}
              />
              <span className="text-[11px] text-dim block mt-1">
                Marks telemetry as DATA OFFLINE if no packet arrives in this time.
              </span>
            </div>

            <div className="glass-card p-4 flex items-center justify-between border-subtle">
              <div>
                <span className="font-bold text-sm text-white block">Acoustic Alert Chime</span>
                <span className="text-xs text-muted">Play soothing tone on warning/critical alert</span>
              </div>
              <input
                type="checkbox"
                checked={formData.audioAlertsEnabled ?? true}
                onChange={(e) => setFormData({ ...formData, audioAlertsEnabled: e.target.checked })}
                className="w-5 h-5 accent-emerald cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Save Changes Button */}
        <div className="flex justify-end pt-2">
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} />
            <span>{saving ? 'Saving...' : 'Save Configuration Form'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
