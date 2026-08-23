/**
 * Dedicated Hardware & Bluetooth Integration Service
 * Decoupled from the UI layer to allow replacing HC-05 with BLE, Web Serial, Wi-Fi or MQTT.
 */
import { parseRawPacket } from './packetParser.js';

class BluetoothService {
  constructor() {
    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.serialPort = null;
    this.serialReader = null;
    this.isConnected = false;
    this.connectionType = null; // 'WEB_BLUETOOTH' | 'WEB_SERIAL' | 'SIMULATOR'
    this.deviceName = 'HC-05';
    this.lastPacketTime = null;
    this.packetCount = 0;
    this.listeners = new Set();
    this.simulationInterval = null;
    this.rawBuffer = '';
  }

  // Event Subscription
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(event, data) {
    this.listeners.forEach(fn => {
      try {
        fn(event, data);
      } catch (err) {
        console.error('[BluetoothService] Listener error:', err);
      }
    });
  }

  /**
   * Connect via Web Bluetooth API (for BLE-compatible devices or HM-10/ESP32 BLE bridges)
   */
  async connectBluetooth() {
    if (!navigator.bluetooth) {
      throw new Error('Web Bluetooth API is not supported in this browser. Please use Chrome, Edge, or try Web Serial / Simulator mode.');
    }

    try {
      this.notify('status_change', { status: 'SCANNING', message: 'Scanning for Bluetooth devices...' });

      // Request device with generic serial / UART service or custom filter
      this.device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '0000ffe0-0000-1000-8000-00805f9b34fb', // Standard HM-10 / HC-08 UART Service
          '6e400001-b5a3-f393-e0a9-e50e24dcca9e', // Nordic UART Service
          'generic_access'
        ]
      });

      this.device.addEventListener('gattserverdisconnected', this.handleBluetoothDisconnect.bind(this));

      this.notify('status_change', { status: 'PAIRING', message: `Pairing with ${this.device.name || 'Bluetooth Device'}...` });

      this.server = await this.device.gatt.connect();
      this.isConnected = true;
      this.connectionType = 'WEB_BLUETOOTH';
      this.deviceName = this.device.name || 'HC-05';

      // Look for characteristic
      let service = null;
      try {
        service = await this.server.getPrimaryService('0000ffe0-0000-1000-8000-00805f9b34fb');
      } catch {
        // Fallback to Nordic UART
        try {
          service = await this.server.getPrimaryService('6e400001-b5a3-f393-e0a9-e50e24dcca9e');
        } catch {
          console.warn('Could not bind standard UART service, proceeding with generic connection');
        }
      }

      if (service) {
        const characteristics = await service.getCharacteristics();
        const notifyChar = characteristics.find(c => c.properties.notify || c.properties.indicate);
        if (notifyChar) {
          this.characteristic = notifyChar;
          await this.characteristic.startNotifications();
          this.characteristic.addEventListener('characteristicvaluechanged', (event) => {
            const decoder = new TextDecoder('utf-8');
            const chunk = decoder.decode(event.target.value);
            this.handleIncomingChunk(chunk);
          });
        }
      }

      this.notify('connected', {
        device: this.deviceName,
        type: 'WEB_BLUETOOTH',
        timestamp: new Date()
      });

      return { success: true, deviceName: this.deviceName };
    } catch (error) {
      this.handleBluetoothError(error);
      throw error;
    }
  }

  /**
   * Connect via Web Serial API (Ideal for HC-05 connected via USB-UART adapter or virtual COM port on PC)
   */
  async connectSerial(baudRate = 9600) {
    if (!navigator.serial) {
      throw new Error('Web Serial API is not supported in this browser. Please use Chrome or Edge on Desktop/Android.');
    }

    try {
      this.notify('status_change', { status: 'SCANNING', message: 'Selecting Serial / HC-05 COM port...' });

      this.serialPort = await navigator.serial.requestPort();
      await this.serialPort.open({ baudRate });

      this.isConnected = true;
      this.connectionType = 'WEB_SERIAL';
      this.deviceName = 'HC-05 (Serial COM)';

      this.notify('connected', {
        device: this.deviceName,
        type: 'WEB_SERIAL',
        baudRate,
        timestamp: new Date()
      });

      this.readSerialStream();

      return { success: true, deviceName: this.deviceName };
    } catch (error) {
      this.handleBluetoothError(error);
      throw error;
    }
  }

  /**
   * Read stream from Web Serial
   */
  async readSerialStream() {
    const textDecoder = new TextDecoderStream();
    const readableStreamClosed = this.serialPort.readable.pipeTo(textDecoder.writable);
    this.serialReader = textDecoder.readable.getReader();

    try {
      while (this.isConnected) {
        const { value, done } = await this.serialReader.read();
        if (done) break;
        if (value) {
          this.handleIncomingChunk(value);
        }
      }
    } catch (error) {
      console.warn('[BluetoothService] Serial read stopped:', error.message);
    } finally {
      this.serialReader.releaseLock();
    }
  }

  /**
   * Process streaming chunks and split by newline delimiter
   */
  handleIncomingChunk(chunk) {
    this.rawBuffer += chunk;
    const lines = this.rawBuffer.split(/\r?\n/);
    // Keep last incomplete segment in buffer
    this.rawBuffer = lines.pop() || '';

    for (const line of lines) {
      const cleanLine = line.trim();
      if (cleanLine.length > 5) {
        this.processPacket(cleanLine);
      }
    }
  }

  /**
   * Parse sensor data and forward to application & backend
   */
  parseSensorData(rawString) {
    return parseRawPacket(rawString);
  }

  processPacket(rawPacket) {
    this.lastPacketTime = new Date();
    this.packetCount++;

    const parsed = this.parseSensorData(rawPacket);
    if (parsed) {
      this.notify('packet_received', {
        raw: rawPacket,
        parsed,
        timestamp: this.lastPacketTime,
        packetIndex: this.packetCount
      });
    }
  }

  /**
   * Disconnect active hardware connection
   */
  async disconnect() {
    this.stopSimulation();

    if (this.characteristic) {
      try { await this.characteristic.stopNotifications(); } catch (_) {}
      this.characteristic = null;
    }

    if (this.device && this.device.gatt && this.device.gatt.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.server = null;

    if (this.serialReader) {
      try { await this.serialReader.cancel(); } catch (_) {}
      this.serialReader = null;
    }
    if (this.serialPort) {
      try { await this.serialPort.close(); } catch (_) {}
      this.serialPort = null;
    }

    this.handleBluetoothDisconnect();
  }

  handleBluetoothDisconnect() {
    this.isConnected = false;
    this.connectionType = null;
    this.notify('disconnected', {
      timestamp: new Date(),
      message: 'Hardware device disconnected'
    });
  }

  handleBluetoothError(error) {
    console.error('[BluetoothService] Error:', error);
    this.notify('error', {
      message: error.message || 'Bluetooth communication error occurred',
      timestamp: new Date()
    });
  }

  /**
   * Hardware Test Simulator
   * Allows testing without physical hardware plugged in.
   * Supports Sample 1, Sample 2, Sample 3, and dynamic continuous emulation.
   */
  simulatePreset(sampleIndex) {
    const samples = [
      // Sample 1: Healthy normal state
      "TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170",
      // Sample 2: Elevated temperature, low humidity warning
      "TEMP:29.8,HUM:68.2,SPRAY:ON,FAN:ON,MOTOR:OFF,HEALTH:WARNING,RED:210,GREEN:160,BLUE:130",
      // Sample 3: Disease suspected color shift, collection motor on
      "TEMP:27.1,HUM:80.4,SPRAY:OFF,FAN:OFF,MOTOR:ON,HEALTH:DISEASE,RED:230,GREEN:100,BLUE:70"
    ];

    const chosen = samples[sampleIndex] || samples[0];
    this.isConnected = true;
    this.connectionType = 'SIMULATOR';
    this.deviceName = `Hardware Emulator (Sample ${sampleIndex + 1})`;

    this.notify('connected', {
      device: this.deviceName,
      type: 'SIMULATOR',
      timestamp: new Date()
    });

    this.processPacket(chosen);
    return chosen;
  }

  startContinuousSimulation(intervalMs = 2000) {
    this.stopSimulation();
    this.isConnected = true;
    this.connectionType = 'SIMULATOR';
    this.deviceName = 'Hardware Stream Emulator (Live)';

    this.notify('connected', {
      device: this.deviceName,
      type: 'SIMULATOR',
      timestamp: new Date()
    });

    let step = 0;
    let temp = 25.2;
    let hum = 83.0;
    let r = 180, g = 175, b = 170;

    const tick = () => {
      step++;
      // Subtle natural fluctuations
      temp = Number((24.5 + Math.sin(step / 6) * 1.8 + (Math.random() * 0.4 - 0.2)).toFixed(1));
      hum = Number((82.0 + Math.cos(step / 5) * 5.0 + (Math.random() * 0.8 - 0.4)).toFixed(1));

      const spray = hum < 78 ? 'ON' : 'OFF';
      const fan = temp > 26.5 ? 'ON' : 'OFF';
      const motor = (step % 20 === 0) ? 'ON' : 'OFF';

      // Color variation
      let health = 'GOOD';
      if (step % 25 > 20) {
        health = 'WARNING';
        r = 205; g = 160; b = 140;
      } else if (step % 40 > 36) {
        health = 'DISEASE';
        r = 235; g = 105; b = 65;
      } else {
        health = 'GOOD';
        r = 180 + Math.floor(Math.random() * 6 - 3);
        g = 175 + Math.floor(Math.random() * 6 - 3);
        b = 170 + Math.floor(Math.random() * 6 - 3);
      }

      const packet = `TEMP:${temp},HUM:${hum},SPRAY:${spray},FAN:${fan},MOTOR:${motor},HEALTH:${health},RED:${r},GREEN:${g},BLUE:${b}`;
      this.processPacket(packet);
    };

    tick();
    this.simulationInterval = setInterval(tick, intervalMs);
  }

  stopSimulation() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
      this.simulationInterval = null;
    }
  }
}

export const bluetoothService = new BluetoothService();
