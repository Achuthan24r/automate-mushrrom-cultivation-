# 🍄 MushroomGuard: Smart Mushroom Farm Automation & Real-Time Monitoring System

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--Time-black.svg)](https://socket.io/)
[![Hardware](https://img.shields.io/badge/Hardware-Arduino%20Uno%20%7C%20HC--05-orange.svg)](https://arduino.cc)

**MushroomGuard** is a full-stack, mobile-first real-time monitoring and visualization platform designed for automated mushroom cultivation systems. 

The physical mushroom farm uses an **Arduino**, temperature/humidity sensor (DHT11/DHT22), TCS3200/TCS34725 color sensor, HC-05 Bluetooth module, relay-controlled sprayer, circulation fan, and automated mushroom collection motor. 

> **Important Architecture Principle:** The **Arduino microcontroller** performs the actual physical automation logic. MushroomGuard serves as the real-time monitoring, telemetry visualization, spectral disease indication, and historical analytics platform.

---

## 🚀 Key Features

* **🌾 Real-Time Environmental Dashboard**: Live temperature, humidity, actuator states, automation mode, and Bluetooth link status.
* **🔬 Color-Based Mushroom Health Indication**: Reads RGB reflectance from TCS3200 spectral sensors and classifies cap health (`HEALTHY`, `WARNING`, `DISEASE SUSPECTED`) with scientific calibration disclaimers.
* **📈 Rolling Telemetry Graph**: Dynamic dual-axis Recharts visualization of temperature and humidity updating in real time without page reloads.
* **⚙️ Closed-Loop Actuator Monitoring**: Visualizes Arduino relay states for the Water Sprayer, Exhaust Fan, and Collection Motor with transparent decision rationales.
* **🛡️ Stale-Data Watchdog (`DATA OFFLINE`)**: Automatically transitions status to `DATA OFFLINE` if no hardware packet is received within a configurable timeout (default 8s), preventing stale data deception.
* **🚨 Real-Time Alert Engine**: Immediate audio-visual warnings for critical temperature, low humidity, abnormal color shifts, and Bluetooth disconnects.
* **📊 Historical Analytics & Export**: Filter telemetry history by **Last 1 Hour**, **Today**, **Last 7 Days**, or **Last 30 Days** with one-click **CSV** and **JSON** exports.
* **🔌 Multi-Mode Hardware Connection**: Connect via **Web Bluetooth API**, **Web Serial API (HC-05 COM)**, or the built-in **Hardware Stream Emulator & Sample Injectors**.
* **📝 Full Arduino C++ Firmware Sketch**: Complete, ready-to-flash `.ino` sketch with circuit schematics and pinout mapping.
* **🌓 Dark & Light Theme**: Smart agricultural aesthetic with custom CSS design tokens, glassmorphism, and responsive mobile-first bottom navigation.

---

## 📡 Hardware Data Flow & Bluetooth Protocol

```
[DHT11/DHT22 Temp & Humidity]  [TCS3200 Color Sensor]
             │                            │
             └───────────┬────────────────┘
                         ▼
             [ Arduino Automation Logic ]
                         │
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
   (Relay 1)        (Relay 2)        (Relay 3)
 [Water Sprayer] [Circulation Fan] [Collection Motor]
                         │
                         ▼
             [ HC-05 Bluetooth Module ]
                         │ Serial Packet Stream (9600 Baud)
                         ▼
             [ MushroomGuard Client & Server ]
```

### Standard Serial Packet Format
```
TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170
```

### Parsed JavaScript Object Structure
```json
{
  "temperature": 25.4,
  "humidity": 82.5,
  "sprayerStatus": "OFF",
  "fanStatus": "ON",
  "motorStatus": "OFF",
  "mushroomHealth": "HEALTHY",
  "red": 180,
  "green": 175,
  "blue": 170,
  "automationStatus": "AUTOMATIC",
  "sprayerReason": "Humidity (82.5%) optimal — sprayer inactive",
  "fanReason": "Scheduled air circulation cycle",
  "motorReason": "Collection mechanism standby",
  "timestamp": "2026-08-23T17:30:00.000Z"
}
```

---

## 🔌 Hardware Pinout Matrix

| Arduino Pin | Component | Hardware Role | Signal Type |
|---|---|---|---|
| **Pin D2 (RX)** | HC-05 Bluetooth | Receives Data from HC-05 TX | SoftwareSerial UART |
| **Pin D3 (TX)** | HC-05 Bluetooth | Transmits Data to HC-05 RX (Voltage Divider) | SoftwareSerial UART |
| **Pin D4** | Relay 1 (Water Sprayer) | Controls Solenoid / Pump on Low RH (<75%) | Digital Output (Active LOW) |
| **Pin D5** | Relay 2 (Circulation Fan) | Controls Air Exchange Fan on High Temp (>27.5°C) | Digital Output (Active LOW) |
| **Pin D6** | Relay 3 (Collection Motor)| Drives Mushroom Harvesting Sweep Mechanism | Digital Output (Active LOW) |
| **Pin D7** | DHT11 / DHT22 Sensor | Reads Chamber Temperature & Humidity | Single-Bus Digital |
| **Pins D8–D12** | TCS3200 Color Sensor | Spectral Frequency Reading for Cap Health | PulseIn Frequency |

---

## 🛠️ Tech Stack

### Frontend
* **Core**: React 18, Vite
* **Routing**: React Router v6
* **Styling**: Vanilla CSS with modern Agricultural Design System (Glassmorphism, Dark/Light tokens)
* **Visualizations**: Recharts
* **Icons**: Lucide React
* **Real-Time Client**: Socket.IO Client, Axios
* **Hardware Web APIs**: Web Bluetooth API, Web Serial API

### Backend
* **Runtime**: Node.js & Express.js
* **Real-Time WebSockets**: Socket.IO
* **Database**: MongoDB with Mongoose (with automated in-memory persistence fallback)
* **Services**: Stale-data Watchdog, Resilient Serial Packet Parser, Anomaly & Alert Engine

---

## 💻 Quick Start Guide

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or newer)
* [npm](https://www.npmjs.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/Achuthan24r/automate-mushrrom-cultivation-.git
cd automate-mushrrom-cultivation-
```

### 2. Install & Start Backend
```bash
cd backend
npm install
npm run dev
```
*Backend runs on `http://localhost:5000` with WebSocket on `ws://localhost:5000`.*

### 3. Install & Start Frontend
```bash
cd ../frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`.*

### 4. Flashing the Arduino
1. Open the Arduino IDE.
2. Open [`arduino/MushroomGuard.ino`](arduino/MushroomGuard.ino).
3. Connect your Arduino Uno / Nano via USB.
4. Select board and COM port, then click **Upload**.

---

## 🧪 Sample Verification Telemetry

The application includes built-in one-click hardware scenario injectors:

| Sample Scenario | Serial Packet String | Expected Application Response |
|---|---|---|
| **Sample 1: Good** | `TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170` | Optimal environment, Healthy cap status, Fan ON, Sprayer OFF. |
| **Sample 2: Warning** | `TEMP:29.8,HUM:68.2,SPRAY:ON,FAN:ON,MOTOR:OFF,HEALTH:WARNING,RED:210,GREEN:160,BLUE:130` | High temperature & dry warning, Sprayer turns ON automatically. |
| **Sample 3: Disease** | `TEMP:27.1,HUM:80.4,SPRAY:OFF,FAN:OFF,MOTOR:ON,HEALTH:DISEASE,RED:230,GREEN:100,BLUE:70` | Spectral anomaly detected (`DISEASE SUSPECTED`), Collection Motor turns ON. |

---

## 📄 License
This project is licensed under the MIT License.
