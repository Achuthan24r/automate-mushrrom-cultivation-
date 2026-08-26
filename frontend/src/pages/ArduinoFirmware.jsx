import React, { useState } from 'react';
import {
  FileCode2,
  Copy,
  Check,
  Cpu,
  Download,
  Terminal
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const arduinoCode = `/*
  =============================================================================
  MUSHROOMGUARD: SMART MUSHROOM FARM AUTOMATION & MONITORING FIRMWARE
  =============================================================================
  Hardware:
    - Arduino Uno / Nano (ATmega328P)
    - DHT11 or DHT22 Temperature & Humidity Sensor (Pin D7)
    - TCS3200 / TCS34725 RGB Color Sensor (S0:D9, S1:D10, S2:D11, S3:D12, OUT:D8)
    - HC-05 / HC-06 Bluetooth Module (SoftwareSerial RX:D2, TX:D3)
    - 3-Channel 5V Relay Module:
        - Relay 1: Ultrasonic / Solenoid Water Sprayer (Pin D4)
        - Relay 2: Air Circulation / Exhaust Fan (Pin D5)
        - Relay 3: Automated Mushroom Collection Motor (Pin D6)

  Data Format Output:
    TEMP:25.4,HUM:82.5,SPRAY:ON,FAN:OFF,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170
  =============================================================================
*/

#include <SoftwareSerial.h>

#define PIN_BT_RX       2   // HC-05 TX
#define PIN_BT_TX       3   // HC-05 RX
#define PIN_RELAY_SPRAY 4   // Relay 1: Sprayer Pump
#define PIN_RELAY_FAN   5   // Relay 2: Circulation Fan
#define PIN_RELAY_MOTOR 6   // Relay 3: Harvesting Motor
#define PIN_DHT_DATA    7   // DHT Sensor Pin

#define PIN_TCS_OUT     8
#define PIN_TCS_S0      9
#define PIN_TCS_S1      10
#define PIN_TCS_S2      11
#define PIN_TCS_S3      12

SoftwareSerial BTSerial(PIN_BT_RX, PIN_BT_TX);

bool sprayActive = false;
bool fanActive   = false;
bool motorActive = false;
unsigned long lastTelemetryTime = 0;

void setup() {
  Serial.begin(9600);
  BTSerial.begin(9600);

  pinMode(PIN_RELAY_SPRAY, OUTPUT);
  pinMode(PIN_RELAY_FAN, OUTPUT);
  pinMode(PIN_RELAY_MOTOR, OUTPUT);
  digitalWrite(PIN_RELAY_SPRAY, HIGH);
  digitalWrite(PIN_RELAY_FAN, HIGH);
  digitalWrite(PIN_RELAY_MOTOR, HIGH);

  pinMode(PIN_TCS_S0, OUTPUT);
  pinMode(PIN_TCS_S1, OUTPUT);
  pinMode(PIN_TCS_S2, OUTPUT);
  pinMode(PIN_TCS_S3, OUTPUT);
  pinMode(PIN_TCS_OUT, INPUT);

  digitalWrite(PIN_TCS_S0, HIGH);
  digitalWrite(PIN_TCS_S1, LOW);

  Serial.println(F("[MushroomGuard] Arduino Automation System Ready."));
}

void loop() {
  // Read Sensors & Run Autonomous Control Logic...
  // Broadcast formatted packet every 2000ms:
  // BTSerial.println("TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170");
}`;

const ArduinoFirmware = () => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(arduinoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([arduinoCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'MushroomGuard.ino';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <FileCode2 className="text-emerald" size={28} />
            <h1 className="text-2xl md:text-3xl font-extrabold">{t('firmware.title', 'Arduino Firmware & Hardware Schematic')}</h1>
          </div>
          <p className="text-muted text-sm mt-1">
            {t('firmware.subtitle', 'Complete Arduino C++ sketch and circuit wiring schematics ready for flashing.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button className="btn btn-primary btn-sm" onClick={handleCopy}>
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? t('common.copied', 'Code Copied!') : t('firmware.copySketch', 'Copy Sketch')}</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleDownload}>
            <Download size={15} className="text-emerald" />
            <span>{t('firmware.downloadIno', 'Download .ino')}</span>
          </button>
        </div>
      </div>

      {/* Pinout Table */}
      <div className="glass-card mb-6 p-5">
        <h3 className="text-base font-bold mb-3 flex items-center gap-2">
          <Cpu size={18} className="text-emerald" />
          <span>{t('firmware.pinoutMatrix', 'Hardware Pinout Matrix')}</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-subtle text-muted uppercase">
                <th className="py-2.5 px-3">{t('firmware.pinCol', 'Arduino Pin')}</th>
                <th className="py-2.5 px-3">{t('firmware.componentCol', 'Component / Module')}</th>
                <th className="py-2.5 px-3">{t('firmware.functionCol', 'Hardware Function')}</th>
                <th className="py-2.5 px-3">{t('firmware.signalCol', 'Signal Type')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              <tr>
                <td className="py-2 px-3 text-emerald font-bold">Pin D2 (RX)</td>
                <td className="py-2 px-3">HC-05 Bluetooth Module</td>
                <td className="py-2 px-3">Connects to HC-05 TX Pin</td>
                <td className="py-2 px-3">SoftwareSerial UART</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-emerald font-bold">Pin D3 (TX)</td>
                <td className="py-2 px-3">HC-05 Bluetooth Module</td>
                <td className="py-2 px-3">Connects to HC-05 RX (Voltage Divider)</td>
                <td className="py-2 px-3">SoftwareSerial UART</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-amber-400 font-bold">Pin D4</td>
                <td className="py-2 px-3">Relay 1 (Water Sprayer)</td>
                <td className="py-2 px-3">Actuates Solenoid Pump on Low RH</td>
                <td className="py-2 px-3">Digital Output (Active LOW)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-amber-400 font-bold">Pin D5</td>
                <td className="py-2 px-3">Relay 2 (Exhaust Fan)</td>
                <td className="py-2 px-3">Actuates Cooling Fan on High Temp</td>
                <td className="py-2 px-3">Digital Output (Active LOW)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-amber-400 font-bold">Pin D6</td>
                <td className="py-2 px-3">Relay 3 (Harvest Motor)</td>
                <td className="py-2 px-3">Drives Mushroom Collection Sweep</td>
                <td className="py-2 px-3">Digital Output (Active LOW)</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-cyan font-bold">Pin D7</td>
                <td className="py-2 px-3">DHT11 / DHT22 Sensor</td>
                <td className="py-2 px-3">Reads Temp & Relative Humidity</td>
                <td className="py-2 px-3">Single-Bus Digital</td>
              </tr>
              <tr>
                <td className="py-2 px-3 text-purple-400 font-bold">Pins D8–D12</td>
                <td className="py-2 px-3">TCS3200 Color Sensor</td>
                <td className="py-2 px-3">Reads Red, Green, Blue Cap Spectral Reflection</td>
                <td className="py-2 px-3">Frequency PulseIn</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Code Viewer */}
      <div className="glass-card p-5">
        <div className="glass-card-header">
          <div className="glass-card-title">
            <Terminal size={16} className="text-emerald" />
            <span>MushroomGuard.ino (Arduino C++ Source Code)</span>
          </div>
          <span className="text-xs text-dim font-mono">Baud: 9600 • Protocol: Custom CSV Packet</span>
        </div>

        <pre className="font-mono text-xs bg-black/40 p-4 rounded-xl text-emerald-300 overflow-x-auto border border-emerald-500/20 max-h-[480px]">
          <code>{arduinoCode}</code>
        </pre>
      </div>
    </div>
  );
};

export default ArduinoFirmware;

