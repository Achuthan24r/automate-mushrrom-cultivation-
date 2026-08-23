import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import {
  Cpu,
  Bluetooth,
  Thermometer,
  Droplets,
  Eye,
  Waves,
  Wind,
  Cog,
  Terminal,
  Copy,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  RefreshCw,
  Send
} from 'lucide-react';

const DeviceStatus = () => {
  const {
    deviceStatus,
    sensorData,
    serialLogs,
    clearSerialLogs,
    injectRawPacket,
    isDataOffline
  } = useTelemetry();

  const [customPacket, setCustomPacket] = useState('TEMP:26.0,HUM:84.0,SPRAY:OFF,FAN:OFF,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170');
  const [isTerminalPaused, setIsTerminalPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const isOnline = !isDataOffline;

  // Diagnostic items required by Section 12
  const hardwareItems = [
    {
      id: 'arduino',
      name: 'Arduino Microcontroller',
      model: 'Arduino Uno ATmega328P',
      status: isOnline ? 'CONNECTED' : 'DISCONNECTED',
      statusColor: isOnline ? 'healthy' : 'critical',
      role: 'Physical Automation & Closed-Loop Controller',
      pin: 'USB-Serial / UART'
    },
    {
      id: 'bluetooth',
      name: 'Bluetooth Wireless Transceiver',
      model: 'HC-05 / HC-06 Module',
      status: deviceStatus.bluetoothStatus,
      statusColor: deviceStatus.bluetoothStatus === 'CONNECTED' ? 'healthy' : 'offline',
      role: 'Wireless Serial Telemetry Bridge',
      pin: 'RX:D2, TX:D3 (9600 Baud)'
    },
    {
      id: 'temp_sensor',
      name: 'Temperature Sensor',
      model: 'DHT11 / DHT22 Digital Sensor',
      status: isOnline ? 'ONLINE' : 'OFFLINE',
      statusColor: isOnline ? 'healthy' : 'offline',
      role: 'Chamber Temperature Monitor',
      pin: 'Data: D7'
    },
    {
      id: 'hum_sensor',
      name: 'Humidity Sensor',
      model: 'DHT Capacitive RH Sensor',
      status: isOnline ? 'ONLINE' : 'OFFLINE',
      statusColor: isOnline ? 'healthy' : 'offline',
      role: 'Chamber Humidity Monitor',
      pin: 'Data: D7'
    },
    {
      id: 'color_sensor',
      name: 'Color Sensor',
      model: 'TCS3200 / TCS34725 RGB Sensor',
      status: isOnline ? 'ONLINE' : 'OFFLINE',
      statusColor: isOnline ? 'healthy' : 'offline',
      role: 'Cap Pigmentation & Health Indication',
      pin: 'S0:D9, S1:D10, S2:D11, S3:D12, OUT:D8'
    },
    {
      id: 'sprayer_relay',
      name: 'Sprayer Actuator Relay',
      model: '5V Optocoupler Relay (Channel 1)',
      status: isOnline ? (sensorData.sprayerStatus === 'ON' ? 'ACTIVE' : 'READY') : 'STANDBY',
      statusColor: isOnline ? (sensorData.sprayerStatus === 'ON' ? 'healthy' : 'healthy') : 'offline',
      role: 'Ultrasonic / Solenoid Water Sprayer',
      pin: 'Control: D4 (Active LOW)'
    },
    {
      id: 'fan_relay',
      name: 'Fan Actuator Relay',
      model: '5V Optocoupler Relay (Channel 2)',
      status: isOnline ? (sensorData.fanStatus === 'ON' ? 'ACTIVE' : 'READY') : 'STANDBY',
      statusColor: isOnline ? (sensorData.fanStatus === 'ON' ? 'healthy' : 'healthy') : 'offline',
      role: 'Air Circulation & Cooling Fan',
      pin: 'Control: D5 (Active LOW)'
    },
    {
      id: 'motor_relay',
      name: 'Collection Motor Driver',
      model: '5V High-Current Relay / L298N',
      status: isOnline ? (sensorData.motorStatus === 'ON' ? 'ACTIVE' : 'READY') : 'STANDBY',
      statusColor: isOnline ? (sensorData.motorStatus === 'ON' ? 'critical' : 'healthy') : 'offline',
      role: 'Automated Mushroom Collection Sweep',
      pin: 'Control: D6 (Active LOW)'
    }
  ];

  const handleCopyLogs = () => {
    const text = serialLogs.map(l => `[${l.time}] ${l.raw}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendCustomPacket = (e) => {
    e.preventDefault();
    if (!customPacket) return;
    injectRawPacket(customPacket);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <Cpu className="text-emerald" size={28} />
          <h1 className="text-2xl md:text-3xl font-extrabold">Hardware Diagnostics & Serial Terminal</h1>
        </div>
        <p className="text-muted text-sm mt-1">
          Real-time hardware link status, sensor diagnostics, and live serial packet inspector.
        </p>
      </div>

      {/* Hardware Diagnostics Matrix required by Section 12 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {hardwareItems.map((item) => (
          <div key={item.id} className="glass-card p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-muted uppercase truncate pr-2">{item.name}</span>
                <span className={`badge badge-${item.statusColor}`}>
                  <span className={`status-dot ${item.statusColor} ${item.statusColor === 'healthy' ? 'pulse' : ''}`} />
                  {item.status}
                </span>
              </div>
              <div className="font-bold text-sm text-white mb-1">{item.model}</div>
              <p className="text-xs text-muted mb-3">{item.role}</p>
            </div>

            <div className="pt-2 border-t border-subtle flex justify-between text-[11px] font-mono text-dim">
              <span>Pinout:</span>
              <span className="text-emerald font-semibold">{item.pin}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Raw Serial Monitor Terminal */}
      <div className="glass-card">
        <div className="glass-card-header">
          <div className="glass-card-title">
            <Terminal size={18} className="text-emerald" />
            <span>HC-05 Serial Telemetry Terminal (Incoming Packet Stream)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setIsTerminalPaused(!isTerminalPaused)}
              title={isTerminalPaused ? 'Resume Stream' : 'Pause Stream'}
            >
              {isTerminalPaused ? <Play size={14} className="text-emerald" /> : <Pause size={14} />}
              <span>{isTerminalPaused ? 'Resume' : 'Pause'}</span>
            </button>

            <button className="btn btn-secondary btn-sm" onClick={handleCopyLogs} title="Copy Logs">
              <Copy size={14} />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <button className="btn btn-secondary btn-sm" onClick={clearSerialLogs} title="Clear Terminal">
              <Trash2 size={14} className="text-rose" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Terminal Window */}
        <div className="serial-terminal-box">
          {serialLogs.length === 0 ? (
            <div className="terminal-empty-text">
              Waiting for incoming serial packets from Arduino HC-05...
              <br />
              <span className="text-dim">Format: TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170</span>
            </div>
          ) : (
            (isTerminalPaused ? serialLogs : serialLogs.slice(0, 40)).map((log) => (
              <div key={log.id} className="terminal-line">
                <span className="terminal-timestamp">[{log.time}]</span>
                <span className="terminal-rx">&lt;-- RX:</span>
                <span className="terminal-data">{log.raw}</span>
              </div>
            ))
          )}
        </div>

        {/* Custom Packet Injector Form (Allows testing any custom raw string) */}
        <form onSubmit={handleSendCustomPacket} className="mt-4 pt-4 border-t border-subtle flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customPacket}
            onChange={(e) => setCustomPacket(e.target.value)}
            className="input-field flex-1 font-mono text-xs"
            placeholder="TEMP:25.4,HUM:82.5,SPRAY:ON,..."
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Send size={14} />
            <span>Send Raw Packet</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default DeviceStatus;
