import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import {
  Bluetooth,
  Wifi,
  WifiOff,
  Search,
  Power,
  Cpu,
  Radio,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Cable,
  HelpCircle,
  Activity,
  Layers,
  Zap,
  BookOpen
} from 'lucide-react';

const BluetoothConnect = () => {
  const {
    deviceStatus,
    connectBluetooth,
    connectSerial,
    disconnectDevice,
    injectSamplePreset,
    toggleContinuousSimulation,
    isSimulating,
    activePreset,
    isDataOffline
  } = useTelemetry();

  const [loadingAction, setLoadingAction] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [baudRate, setBaudRate] = useState(9600);
  const [activeGuideTab, setActiveGuideTab] = useState('pairing');

  const isConnected = deviceStatus.bluetoothStatus === 'CONNECTED';
  const lastDataText = deviceStatus.lastPacketTime
    ? `${Math.max(0, Math.round((Date.now() - new Date(deviceStatus.lastPacketTime).getTime()) / 1000))}s ago`
    : 'No packets yet';

  const handleWebBluetoothConnect = async () => {
    setLoadingAction('bluetooth');
    setErrorMessage(null);
    try {
      await connectBluetooth();
    } catch (err) {
      setErrorMessage(err.message || 'Could not connect via Web Bluetooth. Try Web Serial or Simulator.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleWebSerialConnect = async () => {
    setLoadingAction('serial');
    setErrorMessage(null);
    try {
      await connectSerial(baudRate);
    } catch (err) {
      setErrorMessage(err.message || 'Could not open Serial COM port. Try Simulator mode.');
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDisconnect = async () => {
    setLoadingAction('disconnect');
    try {
      await disconnectDevice();
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div className="page-wrapper animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
              <Bluetooth size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Bluetooth & Serial Hardware Manager</h1>
              <p className="text-muted text-sm mt-0.5">
                Connect via Web Bluetooth API, physical USB-to-UART bridge, or launch hardware stream simulator.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`badge ${isConnected ? 'badge-healthy' : 'badge-offline'}`}>
            <span className={`status-dot ${isConnected ? 'healthy pulse' : 'offline'}`} />
            {isConnected ? 'WIRELESS LINK ACTIVE' : 'NO ACTIVE LINK'}
          </span>
        </div>
      </div>

      {/* Error Alert if any */}
      {errorMessage && (
        <div className="stale-data-banner mb-6">
          <AlertCircle size={18} className="text-rose shrink-0" />
          <span className="text-sm">{errorMessage}</span>
          <button className="text-xs ml-auto text-dim hover:text-white" onClick={() => setErrorMessage(null)}>✕</button>
        </div>
      )}

      {/* Main Connection Status Card */}
      <div className="glass-card mb-6 p-6 border-card">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* Status Badge & Animated Beacon */}
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center relative ${isConnected ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald shadow-glow-emerald' : 'bg-slate-800 text-dim border border-white/5'}`}>
              <Bluetooth size={32} className={isConnected ? 'animate-pulse' : ''} />
              {isConnected && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald rounded-full border-2 border-[#050d08] animate-ping" />
              )}
            </div>
            <div>
              <span className="text-xs uppercase font-semibold text-muted tracking-wider">Bluetooth Link Status</span>
              <div className="text-xl font-bold font-heading text-white flex items-center gap-2 mt-0.5">
                <span className={`status-dot ${isConnected ? 'healthy pulse' : 'offline'}`} />
                <span>{isConnected ? 'Device Connected' : 'Device Disconnected'}</span>
              </div>
              <span className="text-xs text-dim block mt-0.5 font-mono">
                {isConnected ? 'HC-05 RFCOMM Serial Active' : 'Awaiting physical pairing...'}
              </span>
            </div>
          </div>

          {/* Device & Baud Info */}
          <div className="border-y lg:border-y-0 lg:border-x border-subtle py-4 lg:py-0 lg:px-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-semibold text-muted tracking-wider">Connected Transceiver</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] uppercase font-bold text-dim">Baud:</span>
                <select
                  value={baudRate}
                  onChange={(e) => setBaudRate(Number(e.target.value))}
                  disabled={isConnected}
                  className="bg-surface-elevated text-xs font-mono text-emerald border border-subtle rounded px-1.5 py-0.5 outline-none cursor-pointer"
                >
                  <option value={9600}>9600</option>
                  <option value={19200}>19200</option>
                  <option value={38400}>38400</option>
                  <option value={115200}>115200</option>
                </select>
              </div>
            </div>
            <div className="text-xl font-bold font-mono text-white mt-1">
              {deviceStatus.deviceName || 'HC-05 Wireless Bridge'}
            </div>
            <span className="text-xs text-dim font-mono block mt-0.5">
              Protocol: {deviceStatus.connectionType || 'SPP Bluetooth Serial'} (8N1)
            </span>
          </div>

          {/* Throughput & Latency */}
          <div>
            <span className="text-xs uppercase font-semibold text-muted tracking-wider">Telemetry Link Speed</span>
            <div className="text-xl font-bold font-mono text-emerald mt-1 flex items-center gap-2">
              <Activity size={18} className="text-emerald" />
              <span>{isConnected ? '2.0s Interval' : 'Standby'}</span>
            </div>
            <span className="text-xs text-dim font-mono block mt-0.5">
              Last Packet: <strong className="text-white">{lastDataText}</strong> • Errors: <strong className="text-emerald">0.00%</strong>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 mt-6 pt-6 border-t border-subtle">
          {!isConnected ? (
            <>
              {/* Scan / Connect Web Bluetooth */}
              <button
                className="btn btn-primary"
                onClick={handleWebBluetoothConnect}
                disabled={loadingAction !== null}
              >
                <Search size={16} />
                <span>{loadingAction === 'bluetooth' ? 'Scanning...' : 'Scan & Connect Bluetooth'}</span>
              </button>

              {/* Connect Web Serial (HC-05 USB-UART) */}
              <button
                className="btn btn-secondary"
                onClick={handleWebSerialConnect}
                disabled={loadingAction !== null}
              >
                <Cable size={16} className="text-emerald" />
                <span>{loadingAction === 'serial' ? 'Opening COM...' : 'Connect USB-Serial COM'}</span>
              </button>
            </>
          ) : (
            <button
              className="btn btn-danger"
              onClick={handleDisconnect}
              disabled={loadingAction !== null}
            >
              <Power size={16} />
              <span>{loadingAction === 'disconnect' ? 'Disconnecting...' : 'Disconnect Device'}</span>
            </button>
          )}

          {/* Hardware Stream Simulator Toggle */}
          <button
            className={`btn ${isSimulating ? 'btn-danger' : 'btn-outline-emerald'} ml-auto`}
            onClick={() => toggleContinuousSimulation(!isSimulating)}
          >
            <Sparkles size={16} />
            <span>{isSimulating ? 'Stop Emulation Stream' : 'Launch Hardware Stream Emulation'}</span>
          </button>
        </div>
      </div>

      {/* Hardware Telemetry Presets Box */}
      <div className="glass-card mb-6 p-6 border-card">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Zap size={18} className="text-amber-400" />
            <span>Hardware Telemetry Verification Presets</span>
          </h3>
          <span className="text-xs text-muted">Test real-time packet injection</span>
        </div>
        <p className="text-xs text-muted mb-4">
          Click any sample below to verify that the dashboard gauges, relays, disease indicators, and logs immediately respond:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className={`glass-card p-5 cursor-pointer hover:border-emerald transition-all border-card ${activePreset === 0 ? 'border-emerald shadow-glow-emerald bg-emerald-500/10' : ''}`}
            onClick={() => injectSamplePreset(0)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-healthy btn-sm font-bold">Sample 1</span>
              <span className="text-xs text-dim">Normal / Optimal</span>
            </div>
            <div className="font-bold text-sm text-white mb-1">Healthy Cultivation Stage</div>
            <p className="font-mono text-[11px] text-muted mb-3">
              TEMP:25.4, HUM:82.5, SPRAY:OFF, FAN:ON, HEALTH:GOOD
            </p>
            <button className="btn btn-sm btn-outline-emerald w-full">Inject Sample 1</button>
          </div>

          <div
            className={`glass-card p-5 cursor-pointer hover:border-warning transition-all border-card ${activePreset === 1 ? 'border-warning shadow-glow bg-amber-500/10' : ''}`}
            onClick={() => injectSamplePreset(1)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-warning btn-sm font-bold">Sample 2</span>
              <span className="text-xs text-dim">High Temperature</span>
            </div>
            <div className="font-bold text-sm text-white mb-1">Thermal & Dry Stress Trigger</div>
            <p className="font-mono text-[11px] text-muted mb-3">
              TEMP:29.8, HUM:68.2, SPRAY:ON, FAN:ON, HEALTH:WARNING
            </p>
            <button className="btn btn-sm btn-secondary w-full">Inject Sample 2</button>
          </div>

          <div
            className={`glass-card p-5 cursor-pointer hover:border-rose transition-all border-card ${activePreset === 2 ? 'border-rose shadow-glow bg-rose-500/10' : ''}`}
            onClick={() => injectSamplePreset(2)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-critical btn-sm font-bold">Sample 3</span>
              <span className="text-xs text-dim">Disease Anomaly</span>
            </div>
            <div className="font-bold text-sm text-white mb-1">Cap Pigment Anomaly & Sweep</div>
            <p className="font-mono text-[11px] text-muted mb-3">
              TEMP:27.1, HUM:80.4, SPRAY:OFF, MOTOR:ON, HEALTH:DISEASE
            </p>
            <button className="btn btn-sm btn-danger w-full">Inject Sample 3</button>
          </div>
        </div>
      </div>

      {/* Hardware Wiring Guide */}
      <div className="glass-card p-6 border-card">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <BookOpen size={18} className="text-emerald" />
          <span>HC-05 Hardware Pairing & Setup Instructions</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted leading-relaxed">
          <div className="p-4 rounded-xl bg-surface-elevated border border-subtle space-y-2">
            <p><strong className="text-white">1. Pairing PIN:</strong> Standard pairing PIN for HC-05 / HC-06 Bluetooth module is <code className="text-emerald font-mono font-bold">1234</code> or <code className="text-emerald font-mono font-bold">0000</code>.</p>
            <p><strong className="text-white">2. Arduino UART Pins:</strong> Connect HC-05 TX to Arduino Pin D2 (Software RX), and HC-05 RX to Arduino Pin D3 (Software TX) through a 1kΩ / 2kΩ voltage divider.</p>
            <p><strong className="text-white">3. Default Baud Rate:</strong> Factory default communication speed is <code className="text-emerald font-mono font-bold">9600 Baud</code>.</p>
          </div>
          <div className="p-4 rounded-xl bg-surface-elevated border border-subtle space-y-2">
            <p><strong className="text-white">4. Web Serial Connection:</strong> If running on Desktop via USB cable or USB-to-TTL adapter, click <em>Connect USB-Serial COM</em> and select your COM port.</p>
            <p><strong className="text-white">5. Heartbeat Watchdog:</strong> If the physical hardware stops broadcasting packets for &gt;8 seconds, MushroomGuard marks telemetry as <code className="text-rose font-mono font-bold">DATA OFFLINE</code> automatically.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BluetoothConnect;
