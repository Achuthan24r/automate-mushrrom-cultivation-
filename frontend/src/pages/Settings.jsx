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
  Info
} from 'lucide-react';

const Settings = () => {
  const { settings, setSettings } = useTelemetry();
  const [formData, setFormData] = useState({ ...settings });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Mushroom Presets
  const speciesPresets = {
    oyster: {
      name: 'Oyster Mushroom (Pleurotus ostreatus)',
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
        <div className="flex items-center gap-2">
          <SettingsIcon className="text-emerald" size={28} />
          <h1 className="text-2xl md:text-3xl font-extrabold">System Settings & Calibration</h1>
        </div>
        <p className="text-muted text-sm mt-1">
          Configure telemetry warning thresholds, color sensor calibration, and farm profiles.
        </p>
      </div>

      {savedSuccess && (
        <div className="glass-card mb-6 p-4 border-emerald flex items-center gap-2 text-emerald animate-fade-in">
          <CheckCircle2 size={18} />
          <span className="text-sm font-semibold">Monitoring settings successfully updated and synced!</span>
        </div>
      )}

      {/* Critical Architecture Distinction Box required by Section 17 */}
      <div className="glass-card mb-6 p-5 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <Info size={20} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-muted leading-relaxed">
            <strong className="text-amber-400 block text-sm mb-1">Architecture Separation Notice:</strong>
            These settings govern the <strong>MushroomGuard Monitoring & Alert System</strong> (threshold evaluation, chart indicators, and color health classifier). The <strong>Arduino Microcontroller</strong> performs the physical hardware automation logic independently based on its flashed firmware parameters.
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Preset Selector */}
        <div className="glass-card p-5">
          <h3 className="text-base font-bold mb-3 flex items-center gap-2">
            <Sliders size={18} className="text-emerald" />
            <span>Mushroom Species Preset Quick-Config</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(speciesPresets).map(([key, item]) => (
              <button
                type="button"
                key={key}
                className="btn btn-secondary btn-sm flex-col items-start p-3 text-left"
                onClick={() => applyPreset(key)}
              >
                <strong className="text-xs text-white">{item.name.split('(')[0]}</strong>
                <span className="text-[10px] text-dim">{item.tempMin}–{item.tempMax}°C • {item.humidityMin}–{item.humidityMax}%</span>
              </button>
            ))}
          </div>
        </div>

        {/* 1. Farm & Device Identity */}
        <div className="glass-card p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Cpu size={18} className="text-emerald" />
            <span>Farm Profile & Hardware Identity</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Farm / Unit Name</label>
              <input
                type="text"
                className="input-field w-full"
                value={formData.farmName || ''}
                onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Cultivated Species</label>
              <input
                type="text"
                className="input-field w-full"
                value={formData.mushroomSpecies || ''}
                onChange={(e) => setFormData({ ...formData, mushroomSpecies: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 2. Temperature & Humidity Thresholds */}
        <div className="glass-card p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Thermometer size={18} className="text-amber-400" />
            <span>Environmental Telemetry Warning Thresholds</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Temp Minimum (°C)</label>
              <input
                type="number"
                step="0.5"
                className="input-field w-full font-mono"
                value={formData.tempMin ?? 18}
                onChange={(e) => setFormData({ ...formData, tempMin: parseFloat(e.target.value) })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Temp Maximum (°C)</label>
              <input
                type="number"
                step="0.5"
                className="input-field w-full font-mono"
                value={formData.tempMax ?? 26}
                onChange={(e) => setFormData({ ...formData, tempMax: parseFloat(e.target.value) })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Humidity Minimum (%)</label>
              <input
                type="number"
                step="1"
                className="input-field w-full font-mono"
                value={formData.humidityMin ?? 80}
                onChange={(e) => setFormData({ ...formData, humidityMin: parseFloat(e.target.value) })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Humidity Maximum (%)</label>
              <input
                type="number"
                step="1"
                className="input-field w-full font-mono"
                value={formData.humidityMax ?? 95}
                onChange={(e) => setFormData({ ...formData, humidityMax: parseFloat(e.target.value) })}
              />
            </div>
          </div>
        </div>

        {/* 3. TCS3200 Color Sensor Baseline Calibration */}
        <div className="glass-card p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Eye size={18} className="text-cyan" />
            <span>TCS3200 Color Sensor Calibration Baseline</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-semibold text-rose block mb-1">Target Baseline RED (0–255)</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field w-full font-mono"
                value={formData.targetRed ?? 180}
                onChange={(e) => setFormData({ ...formData, targetRed: parseInt(e.target.value, 10) })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-emerald block mb-1">Target Baseline GREEN (0–255)</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field w-full font-mono"
                value={formData.targetGreen ?? 175}
                onChange={(e) => setFormData({ ...formData, targetGreen: parseInt(e.target.value, 10) })}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-cyan block mb-1">Target Baseline BLUE (0–255)</label>
              <input
                type="number"
                min="0"
                max="255"
                className="input-field w-full font-mono"
                value={formData.targetBlue ?? 170}
                onChange={(e) => setFormData({ ...formData, targetBlue: parseInt(e.target.value, 10) })}
              />
            </div>
          </div>
        </div>

        {/* 4. Watchdog & Reliability Settings */}
        <div className="glass-card p-5">
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <Bell size={18} className="text-purple-400" />
            <span>Watchdog & Alert Preferences</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">
                Stale Data Timeout (Seconds before marking DATA OFFLINE)
              </label>
              <input
                type="number"
                min="3"
                max="60"
                className="input-field w-full font-mono"
                value={formData.staleTimeoutSec ?? 8}
                onChange={(e) => setFormData({ ...formData, staleTimeoutSec: parseInt(e.target.value, 10) })}
              />
            </div>

            <div className="flex items-center justify-between p-3 glass-card border-subtle">
              <div>
                <span className="font-semibold text-xs text-white block">Audio Alarm Chime</span>
                <span className="text-[11px] text-muted">Play acoustic alert chime on threshold anomaly</span>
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

        {/* Save Button */}
        <div className="flex justify-end">
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} />
            <span>{saving ? 'Saving Changes...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
