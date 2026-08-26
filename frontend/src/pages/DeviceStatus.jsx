import React, { useState } from 'react';
import { useTelemetry } from '../context/TelemetryContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Cpu,
  Terminal,
  Copy,
  Trash2,
  Play,
  Pause,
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
  const { t } = useLanguage();

  const [customPacket, setCustomPacket] = useState('TEMP:26.0,HUM:84.0,SPRAY:OFF,FAN:OFF,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170');
  const [isTerminalPaused, setIsTerminalPaused] = useState(false);
  const [copied, setCopied] = useState(false);

  const isOnline = !isDataOffline;

  // Diagnostic items
  const hardwareItems = [
    {
      id: 'arduino',
      name: t('deviceStatus.arduinoMicrocontroller', 'Arduino Microcontroller'),
      model: 'Arduino Uno ATmega328P',
      status: isOnline ? t('common.connected', 'CONNECTED') : t('common.disconnected', 'DISCONNECTED'),
      statusColor: isOnline ? 'healthy' : 'critical',
      role: t('farmOverview.microcontrollerUnit', 'Physical Automation & Closed-Loop Controller'),
      pin: 'USB-Serial / UART'
    },
    {
      id: 'bluetooth',
      name: t('deviceStatus.bluetoothModule', 'Bluetooth Wireless Transceiver'),
      model: 'HC-05 / HC-06 Module',
      status: deviceStatus.bluetoothStatus === 'CONNECTED' ? t('common.connected', 'CONNECTED') : t('common.disconnected', 'DISCONNECTED'),
      statusColor: deviceStatus.bluetoothStatus === 'CONNECTED' ? 'healthy' : 'offline',
      role: t('bluetooth.bridgeSubtitle', 'Wireless Serial Telemetry Bridge'),
      pin: 'RX:D2, TX:D3 (9600 Baud)'
    },
    {
      id: 'temp_sensor',
      name: t('deviceStatus.tempSensor', 'Temperature Sensor'),
      model: 'DHT11 / DHT22 Digital Sensor',
      status: isOnline ? t('common.online', 'ONLINE') : t('common.offline', 'OFFLINE'),
      statusColor: isOnline ? 'healthy' : 'offline',
      role: t('sensors.thermalProbe', 'Chamber Temperature Monitor'),
      pin: 'Data: D7'
    },
    {
      id: 'hum_sensor',
      name: t('deviceStatus.humSensor', 'Humidity Sensor'),
      model: 'DHT Capacitive RH Sensor',
      status: isOnline ? t('common.online', 'ONLINE') : t('common.offline', 'OFFLINE'),
      statusColor: isOnline ? 'healthy' : 'offline',
      role: t('sensors.capacitiveRh', 'Chamber Humidity Monitor'),
      pin: 'Data: D7'
    },
    {
      id: 'color_sensor',
      name: t('deviceStatus.colorSensor', 'Color Sensor'),
      model: 'TCS3200 / TCS34725 RGB Sensor',
      status: isOnline ? t('common.online', 'ONLINE') : t('common.offline', 'OFFLINE'),
      statusColor: isOnline ? 'healthy' : 'offline',
      role: t('sensors.colorHealthIndication', 'Cap Pigmentation & Health Indication'),
      pin: 'S0:D9, S1:D10, S2:D11, S3:D12, OUT:D8'
    },
    {
      id: 'sprayer_relay',
      name: t('deviceStatus.sprayerRelay', 'Sprayer Actuator Relay'),
      model: '5V Optocoupler Relay (Channel 1)',
      status: isOnline ? (sensorData.sprayerStatus === 'ON' ? t('common.active', 'ACTIVE') : t('common.ready', 'READY')) : t('common.standby', 'STANDBY'),
      statusColor: 'healthy',
      role: t('sensors.hydrationSprayer', 'Ultrasonic / Solenoid Water Sprayer'),
      pin: 'Control: D4 (Active LOW)'
    },
    {
      id: 'fan_relay',
      name: t('deviceStatus.fanRelay', 'Fan Actuator Relay'),
      model: '5V Optocoupler Relay (Channel 2)',
      status: isOnline ? (sensorData.fanStatus === 'ON' ? t('common.active', 'ACTIVE') : t('common.ready', 'READY')) : t('common.standby', 'STANDBY'),
      statusColor: 'healthy',
      role: t('sensors.circulationFan', 'Air Circulation & Cooling Fan'),
      pin: 'Control: D5 (Active LOW)'
    },
    {
      id: 'motor_relay',
      name: t('deviceStatus.motorDriver', 'Collection Motor Driver'),
      model: '5V High-Current Relay / L298N',
      status: isOnline ? (sensorData.motorStatus === 'ON' ? t('common.active', 'ACTIVE') : t('common.ready', 'READY')) : t('common.standby', 'STANDBY'),
      statusColor: isOnline ? (sensorData.motorStatus === 'ON' ? 'critical' : 'healthy') : 'offline',
      role: t('sensors.harvestMotor', 'Automated Mushroom Collection Sweep'),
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
          <h1 className="text-2xl md:text-3xl font-extrabold">{t('deviceStatus.title', 'Hardware Diagnostics & Serial Terminal')}</h1>
        </div>
        <p className="text-muted text-sm mt-1">
          {t('deviceStatus.subtitle', 'Real-time hardware link status, sensor diagnostics, and live serial packet inspector.')}
        </p>
      </div>

      {/* Hardware Diagnostics Matrix */}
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
              <span>{t('deviceStatus.pinout', 'Pinout')}:</span>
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
            <span>{t('deviceStatus.terminalConsole', 'HC-05 Serial Telemetry Terminal (Incoming Packet Stream)')}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setIsTerminalPaused(!isTerminalPaused)}
              title={isTerminalPaused ? 'Resume Stream' : 'Pause Stream'}
            >
              {isTerminalPaused ? <Play size={14} className="text-emerald" /> : <Pause size={14} />}
              <span>{isTerminalPaused ? t('common.resume', 'Resume') : t('common.pause', 'Pause')}</span>
            </button>

            <button className="btn btn-secondary btn-sm" onClick={handleCopyLogs} title="Copy Logs">
              <Copy size={14} />
              <span>{copied ? t('common.copied', 'Copied!') : t('common.copy', 'Copy')}</span>
            </button>

            <button className="btn btn-secondary btn-sm" onClick={clearSerialLogs} title="Clear Terminal">
              <Trash2 size={14} className="text-rose" />
              <span>{t('deviceStatus.clear', 'Clear')}</span>
            </button>
          </div>
        </div>

        {/* Terminal Window */}
        <div className="serial-terminal-box">
          {serialLogs.length === 0 ? (
            <div className="terminal-empty-text">
              {t('deviceStatus.waitingPackets', 'Waiting for incoming serial packets from Arduino HC-05...')}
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

        {/* Custom Packet Injector Form */}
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
            <span>{t('deviceStatus.sendPacket', 'Send Raw Packet')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default DeviceStatus;

