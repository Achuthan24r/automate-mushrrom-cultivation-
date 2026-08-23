import { parseSensorPacket } from '../services/parserService.js';

console.log('--- RUNNING PARSER UNIT TESTS ---');

// Test Sample 1
const s1 = "TEMP:25.4,HUM:82.5,SPRAY:OFF,FAN:ON,MOTOR:OFF,HEALTH:GOOD,RED:180,GREEN:175,BLUE:170";
const r1 = parseSensorPacket(s1);
console.assert(r1.temperature === 25.4, `Sample 1 temp mismatch: ${r1.temperature}`);
console.assert(r1.humidity === 82.5, `Sample 1 hum mismatch: ${r1.humidity}`);
console.assert(r1.sprayerStatus === 'OFF', `Sample 1 spray mismatch: ${r1.sprayerStatus}`);
console.assert(r1.fanStatus === 'ON', `Sample 1 fan mismatch: ${r1.fanStatus}`);
console.assert(r1.motorStatus === 'OFF', `Sample 1 motor mismatch: ${r1.motorStatus}`);
console.assert(r1.mushroomHealth === 'HEALTHY', `Sample 1 health mismatch: ${r1.mushroomHealth}`);
console.assert(r1.red === 180 && r1.green === 175 && r1.blue === 170, 'Sample 1 RGB mismatch');
console.log('✔ Sample 1 parsed successfully!');

// Test Sample 2
const s2 = "TEMP:29.8,HUM:68.2,SPRAY:ON,FAN:ON,MOTOR:OFF,HEALTH:WARNING,RED:210,GREEN:160,BLUE:130";
const r2 = parseSensorPacket(s2);
console.assert(r2.temperature === 29.8, `Sample 2 temp mismatch: ${r2.temperature}`);
console.assert(r2.humidity === 68.2, `Sample 2 hum mismatch: ${r2.humidity}`);
console.assert(r2.sprayerStatus === 'ON', `Sample 2 spray mismatch: ${r2.sprayerStatus}`);
console.assert(r2.fanStatus === 'ON', `Sample 2 fan mismatch: ${r2.fanStatus}`);
console.assert(r2.mushroomHealth === 'WARNING', `Sample 2 health mismatch: ${r2.mushroomHealth}`);
console.log('✔ Sample 2 parsed successfully!');

// Test Sample 3
const s3 = "TEMP:27.1,HUM:80.4,SPRAY:OFF,FAN:OFF,MOTOR:ON,HEALTH:DISEASE,RED:230,GREEN:100,BLUE:70";
const r3 = parseSensorPacket(s3);
console.assert(r3.temperature === 27.1, `Sample 3 temp mismatch: ${r3.temperature}`);
console.assert(r3.humidity === 80.4, `Sample 3 hum mismatch: ${r3.humidity}`);
console.assert(r3.motorStatus === 'ON', `Sample 3 motor mismatch: ${r3.motorStatus}`);
console.assert(r3.mushroomHealth === 'DISEASE SUSPECTED', `Sample 3 health mismatch: ${r3.mushroomHealth}`);
console.assert(r3.red === 230 && r3.green === 100 && r3.blue === 70, 'Sample 3 RGB mismatch');
console.log('✔ Sample 3 parsed successfully!');

// Test Malformed packet
const malformed = "TEMP:invalid,HUM:90,RED:400,BLUE:-20\r\n";
const rm = parseSensorPacket(malformed, { temperature: 22.0, sprayerStatus: 'OFF' });
console.assert(rm.temperature === 22.0, `Fallback temp failed: ${rm.temperature}`);
console.assert(rm.humidity === 90, `Hum failed: ${rm.humidity}`);
console.assert(rm.red === 255, `Clamped red failed: ${rm.red}`);
console.assert(rm.blue === 0, `Clamped blue failed: ${rm.blue}`);
console.log('✔ Malformed/corrupt packet handled safely!');

console.log('ALL PARSER TESTS PASSED!');
