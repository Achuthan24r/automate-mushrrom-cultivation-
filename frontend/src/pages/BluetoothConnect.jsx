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
  HelpCircle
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

  const isConnected = deviceStatus.bluetoothStatus === 'CONNECTED';
  const lastDataText = deviceStatus.lastPacketTime
    ? `${Math.max(0, Math.round((Date.now() - new Date(deviceStatus.lastPacketTime).getTime()) / 1000))} seconds ago`
    : 'No packets received';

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
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Bluetooth className="text-emerald" size={28} />
          <h1 className="text-2xl md:text-3xl font-extrabold">Bluetooth Device Connection</h1>
        </div>
        <p className="text-muted text-sm mt-1">
          Pair with HC-05/HC-06 Bluetooth module, USB-Serial bridge, or hardware emulator.
        </p>
      </div>

      {/* Error Alert if any */}
      {errorMessage && (
        <div className="stale-data-banner mb-6">
          <AlertCircle size={18} className="text-rose shrink-0" />
          <span className="text-sm">{errorMessage}</span>
          <button className="text-xs ml-auto text-dim hover:text-white" onClick={() => setErrorMessage(null)}>✕</button>
        </div>
      )}

      {/* Main Connection Status Card required by Section 9 */}
      <div className="glass-card mb-6 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Status Badge */}
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${isConnected ? 'bg-emerald/20 border border-emerald/40 text-emerald' : 'bg-slate-800 text-dim'}`}>
              <Bluetooth size={32} className={isConnected ? 'animate-pulse' : ''} />
            </div>
            <div>
              <span className="text-xs uppercase font-semibold text-muted">Bluetooth Status</span>
              <div className="text-xl font-bold flex items-center gap-2 mt-0.5">
                <span className={`status-dot ${isConnected ? 'healthy pulse' : 'offline'}`} />
                <span>{isConnected ? 'Connected' : 'Device Disconnected'}</span>
              </div>
              <span className="text-xs text-dim">
                {isConnected ? 'Serial communication active' : 'Waiting for hardware data...'}
              </span>
            </div>
          </div>

          {/* Device Name */}
          <div className="border-y md:border-y-0 md:border-x border-subtle py-4 md:py-0 md:px-6">
            <span className="text-xs uppercase font-semibold text-muted">Connected Device</span>
            <div className="text-xl font-bold font-mono text-white mt-0.5">
              {deviceStatus.deviceName || 'HC-05'}
            </div>
            <span className="text-xs text-dim font-mono">
              Mode: {deviceStatus.connectionType || 'SPP Bluetooth'} ({baudRate} Baud)
            </span>
          </div>

          {/* Last Data Received */}
          <div>
            <span className="text-xs uppercase font-semibold text-muted">Last Data Packet</span>
            <div className="text-xl font-bold font-mono text-emerald mt-0.5">
              {isConnected ? lastDataText : 'Waiting for hardware data...'}
            </div>
            <span className="text-xs text-dim">
              Telemetry interval: 2.0 seconds
            </span>
          </div>
        </div>

        {/* Action Buttons required by Section 9 */}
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
                <span>{loadingAction === 'serial' ? 'Opening COM...' : 'Connect USB-Serial / HC-05 COM'}</span>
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
            <span>{isSimulating ? 'Stop Hardware Emulator' : 'Launch Hardware Emulator Stream'}</span>
          </button>
        </div>
      </div>

      {/* Hardware Telemetry Presets Box */}
      <div className="glass-card mb-6 p-5">
        <h3 className="text-base font-bold mb-2 flex items-center gap-2">
          <Sparkles size={18} className="text-emerald" />
          <span>Prompt Scenario Test Injectors</span>
        </h3>
        <p className="text-xs text-muted mb-4">
          Click any scenario below to verify that the dashboard, graphs, disease indicators, and relays immediately reflect incoming serial messages:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className={`glass-card p-4 cursor-pointer hover:border-emerald transition-all ${activePreset === 0 ? 'border-emerald shadow-glow' : ''}`}
            onClick={() => injectSamplePreset(0)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-healthy btn-sm">Sample 1</span>
              <span className="text-xs text-dim">Normal</span>
            </div>
            <div className="font-bold text-sm text-white mb-1">Optimal Cultivation</div>
            <p className="font-mono text-[11px] text-muted mb-2">
              TEMP:25.4, HUM:82.5, SPRAY:OFF, FAN:ON, HEALTH:GOOD
            </p>
            <button className="btn btn-sm btn-outline-emerald w-full">Inject Sample 1</button>
          </div>

          <div
            className={`glass-card p-4 cursor-pointer hover:border-warning transition-all ${activePreset === 1 ? 'border-warning shadow-glow' : ''}`}
            onClick={() => injectSamplePreset(1)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-warning btn-sm">Sample 2</span>
              <span className="text-xs text-dim">Elevated Temp</span>
            </div>
            <div className="font-bold text-sm text-white mb-1">Thermal & Dry Stress</div>
            <p className="font-mono text-[11px] text-muted mb-2">
              TEMP:29.8, HUM:68.2, SPRAY:ON, FAN:ON, HEALTH:WARNING
            </p>
            <button className="btn btn-sm btn-secondary w-full">Inject Sample 2</button>
          </div>

          <div
            className={`glass-card p-4 cursor-pointer hover:border-rose transition-all ${activePreset === 2 ? 'border-rose shadow-glow' : ''}`}
            onClick={() => injectSamplePreset(2)}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="badge badge-critical btn-sm">Sample 3</span>
              <span className="text-xs text-dim">Disease Alert</span>
            </div>
            <div className="font-bold text-sm text-white mb-1">Color Shift & Harvest</div>
            <p className="font-mono text-[11px] text-muted mb-2">
              TEMP:27.1, HUM:80.4, SPRAY:OFF, MOTOR:ON, HEALTH:DISEASE
            </p>
            <button className="btn btn-sm btn-danger w-full">Inject Sample 3</button>
          </div>
        </div>
      </div>

      {/* Hardware Wiring Guide */}
      <div className="glass-card p-5">
        <h3 className="text-base font-bold mb-3 flex items-center gap-2">
          <HelpCircle size={18} className="text-emerald" />
          <span>HC-05 Bluetooth Setup & Pairing Instructions</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-muted leading-relaxed">
          <div className="space-y-2">
            <p><strong>1. Pairing Pin:</strong> Default pairing code for HC-05/HC-06 is <code>1234</code> or <code>0000</code>.</p>
            <p><strong>2. Arduino Pins:</strong> Connect HC-05 TX to Arduino Pin D2 (RX), and HC-05 RX to Arduino Pin D3 (TX) through a voltage divider.</p>
            <p><strong>3. Baud Rate:</strong> Standard baud rate is configured to <code>9600</code>.</p>
          </div>
          <div className="space-y-2">
            <p><strong>4. Web Serial Connection:</strong> If running on PC via USB-to-TTL adapter, click <em>Connect USB-Serial</em> and select the COM port.</p>
            <p><strong>5. Live Watchdog:</strong> If the physical hardware stops transmitting for &gt;8 seconds, MushroomGuard will automatically mark data as <code>DATA OFFLINE</code>.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BluetoothConnect;
