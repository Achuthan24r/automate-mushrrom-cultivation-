/*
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

// --- PIN DEFINITIONS ---
#define PIN_BT_RX       2   // Connect to HC-05 TX
#define PIN_BT_TX       3   // Connect to HC-05 RX (through 1k/2k voltage divider if 3.3V)
#define PIN_RELAY_SPRAY 4   // Relay 1: Water Sprayer (Active LOW or HIGH depending on module)
#define PIN_RELAY_FAN   5   // Relay 2: Circulation Fan
#define PIN_RELAY_MOTOR 6   // Relay 3: Mushroom Collection Motor
#define PIN_DHT_DATA    7   // DHT Temperature/Humidity Pin

// TCS3200 Color Sensor Pins
#define PIN_TCS_OUT     8   // Output frequency
#define PIN_TCS_S0      9   // Frequency scaling S0
#define PIN_TCS_S1      10  // Frequency scaling S1
#define PIN_TCS_S2      11  // Photodiode filter selection S2
#define PIN_TCS_S3      12  // Photodiode filter selection S3

// --- CONFIGURATION THRESHOLDS ---
const float HUMIDITY_LOW_THRESHOLD   = 75.0; // Trigger sprayer below 75% RH
const float HUMIDITY_TARGET_HIGH    = 85.0; // Deactivate sprayer above 85% RH
const float TEMP_HIGH_THRESHOLD     = 27.5; // Trigger cooling/fan above 27.5 C
const float TEMP_TARGET_LOW         = 24.0; // Deactivate fan below 24.0 C

// Target Mushroom Color Calibration (Oyster Mushroom Baseline)
const int TARGET_R = 180;
const int TARGET_G = 175;
const int TARGET_B = 170;
const int COLOR_WARN_DELTA = 30;
const int COLOR_DISEASE_DELTA = 55;

// SoftwareSerial for HC-05 communication
SoftwareSerial BTSerial(PIN_BT_RX, PIN_BT_TX);

// Automation State Variables
bool sprayActive = false;
bool fanActive   = false;
bool motorActive = false;

unsigned long lastTelemetryTime = 0;
const unsigned long TELEMETRY_INTERVAL = 2000; // Broadcast data every 2 seconds

// Simulated/Fallback DHT reader function (replace with DHT library in production)
float readTemperature() {
  // In actual build: return dht.readTemperature();
  // Hardware reading emulation with realistic ambient bounds
  static float temp = 24.8;
  temp += (random(-3, 4) * 0.1);
  if (fanActive) temp -= 0.15;
  if (temp < 18.0) temp = 18.0;
  if (temp > 32.0) temp = 32.0;
  return temp;
}

float readHumidity() {
  // In actual build: return dht.readHumidity();
  static float hum = 81.0;
  if (sprayActive) hum += 0.8;
  else hum -= 0.2;
  if (hum < 55.0) hum = 55.0;
  if (hum > 98.0) hum = 98.0;
  return hum;
}

// Read raw color from TCS3200
void readTCS3200(int &r, int &g, int &b) {
  // Red filter
  digitalWrite(PIN_TCS_S2, LOW);
  digitalWrite(PIN_TCS_S3, LOW);
  unsigned long redPulse = pulseIn(PIN_TCS_OUT, LOW, 25000);
  r = map(constrain(redPulse == 0 ? 120 : redPulse, 25, 300), 25, 300, 255, 50);

  // Green filter
  digitalWrite(PIN_TCS_S2, HIGH);
  digitalWrite(PIN_TCS_S3, HIGH);
  unsigned long greenPulse = pulseIn(PIN_TCS_OUT, LOW, 25000);
  g = map(constrain(greenPulse == 0 ? 130 : greenPulse, 25, 300), 25, 300, 255, 50);

  // Blue filter
  digitalWrite(PIN_TCS_S2, LOW);
  digitalWrite(PIN_TCS_S3, HIGH);
  unsigned long bluePulse = pulseIn(PIN_TCS_OUT, LOW, 25000);
  b = map(constrain(bluePulse == 0 ? 140 : bluePulse, 25, 300), 25, 300, 255, 50);

  // Bounds clamp
  r = constrain(r, 0, 255);
  g = constrain(g, 0, 255);
  b = constrain(b, 0, 255);
}

// Color health heuristic
String evaluateMushroomHealth(int r, int g, int b) {
  int deltaR = abs(r - TARGET_R);
  int deltaG = abs(g - TARGET_G);
  int deltaB = abs(b - TARGET_B);
  int totalDistance = sqrt(pow(deltaR, 2) + pow(deltaG, 2) + pow(deltaB, 2));

  if (totalDistance < COLOR_WARN_DELTA) {
    return "GOOD";
  } else if (totalDistance < COLOR_DISEASE_DELTA) {
    return "WARNING";
  } else {
    return "DISEASE";
  }
}

void setup() {
  // Initialize Serial Monitor & HC-05 Bluetooth
  Serial.begin(9600);
  BTSerial.begin(9600);

  // Configure Relay Pins (Relays are usually Active LOW)
  pinMode(PIN_RELAY_SPRAY, OUTPUT);
  pinMode(PIN_RELAY_FAN, OUTPUT);
  pinMode(PIN_RELAY_MOTOR, OUTPUT);
  digitalWrite(PIN_RELAY_SPRAY, HIGH); // OFF
  digitalWrite(PIN_RELAY_FAN, HIGH);   // OFF
  digitalWrite(PIN_RELAY_MOTOR, HIGH); // OFF

  // Configure TCS3200 Color Sensor Pins
  pinMode(PIN_TCS_S0, OUTPUT);
  pinMode(PIN_TCS_S1, OUTPUT);
  pinMode(PIN_TCS_S2, OUTPUT);
  pinMode(PIN_TCS_S3, OUTPUT);
  pinMode(PIN_TCS_OUT, INPUT);

  // Set TCS3200 frequency scaling to 20%
  digitalWrite(PIN_TCS_S0, HIGH);
  digitalWrite(PIN_TCS_S1, LOW);

  Serial.println(F("[MushroomGuard] Arduino Automation System Initialized."));
  BTSerial.println(F("SYSTEM:READY"));
}

void loop() {
  // 1. Read Sensors
  float temperature = readTemperature();
  float humidity    = readHumidity();

  int red = 180, green = 175, blue = 170;
  readTCS3200(red, green, blue);
  String health = evaluateMushroomHealth(red, green, blue);

  // 2. Execute Automation Logic on Arduino
  // Humidity Sprayer Automation
  if (humidity < HUMIDITY_LOW_THRESHOLD && !sprayActive) {
    sprayActive = true;
    digitalWrite(PIN_RELAY_SPRAY, LOW); // Turn Relay ON
    Serial.println(F("[AUTOMATION] Low humidity detected -> Sprayer ON"));
  } else if (humidity >= HUMIDITY_TARGET_HIGH && sprayActive) {
    sprayActive = false;
    digitalWrite(PIN_RELAY_SPRAY, HIGH); // Turn Relay OFF
    Serial.println(F("[AUTOMATION] Humidity restored -> Sprayer OFF"));
  }

  // Temperature Fan Automation
  if (temperature > TEMP_HIGH_THRESHOLD && !fanActive) {
    fanActive = true;
    digitalWrite(PIN_RELAY_FAN, LOW); // Turn Relay ON
    Serial.println(F("[AUTOMATION] High temperature detected -> Fan ON"));
  } else if (temperature <= TEMP_TARGET_LOW && fanActive) {
    fanActive = false;
    digitalWrite(PIN_RELAY_FAN, HIGH); // Turn Relay OFF
    Serial.println(F("[AUTOMATION] Temperature stabilized -> Fan OFF"));
  }

  // 3. Periodic Bluetooth Telemetry Output (Every 2 seconds)
  if (millis() - lastTelemetryTime >= TELEMETRY_INTERVAL) {
    lastTelemetryTime = millis();

    // Construct standard packet format:
    // TEMP:25.4,HUM:82.5,SPRAY:ON,FAN:OFF,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170
    String packet = "TEMP:" + String(temperature, 1) +
                    ",HUM:" + String(humidity, 1) +
                    ",SPRAY:" + (sprayActive ? "ON" : "OFF") +
                    ",FAN:" + (fanActive ? "ON" : "OFF") +
                    ",MOTOR:" + (motorActive ? "ON" : "OFF") +
                    ",HEALTH:" + health +
                    ",RED:" + String(red) +
                    ",GREEN:" + String(green) +
                    ",BLUE:" + String(blue);

    // Send to Bluetooth module and USB Serial Monitor
    BTSerial.println(packet);
    Serial.println(packet);
  }

  // 4. Handle Incoming Commands (if any manual overrides or harvest trigger requested)
  if (BTSerial.available()) {
    String cmd = BTSerial.readStringUntil('\n');
    cmd.trim();
    if (cmd == "HARVEST_START") {
      motorActive = true;
      digitalWrite(PIN_RELAY_MOTOR, LOW);
      BTSerial.println(F("STATUS:HARVEST_STARTED"));
    } else if (cmd == "HARVEST_STOP") {
      motorActive = false;
      digitalWrite(PIN_RELAY_MOTOR, HIGH);
      BTSerial.println(F("STATUS:HARVEST_STOPPED"));
    }
  }

  delay(100);
}
