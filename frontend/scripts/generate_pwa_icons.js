import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create a basic valid RGBA PNG generator using pure Node.js + zlib
function createPNG(width, height, drawPixel) {
  // 1. Signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // 2. IHDR Chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8);  // bit depth: 8
  ihdr.writeUInt8(6, 9);  // color type: 6 (RGBA)
  ihdr.writeUInt8(0, 10); // compression method
  ihdr.writeUInt8(0, 11); // filter method
  ihdr.writeUInt8(0, 12); // interlace method

  const ihdrChunk = createChunk('IHDR', ihdr);

  // 3. IDAT Chunk (Raw scanlines with filter byte 0)
  const rawData = Buffer.alloc(height * (1 + width * 4));
  let offset = 0;

  for (let y = 0; y < height; y++) {
    rawData[offset++] = 0; // Filter type 0 (None)
    for (let x = 0; x < width; x++) {
      const [r, g, b, a] = drawPixel(x, y, width, height);
      rawData[offset++] = r;
      rawData[offset++] = g;
      rawData[offset++] = b;
      rawData[offset++] = a;
    }
  }

  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressed);

  // 4. IEND Chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = data.length;
  const chunk = Buffer.alloc(8 + length + 4);
  chunk.writeUInt32BE(length, 0);
  chunk.write(type, 4, 4, 'ascii');
  data.copy(chunk, 8);

  const crc = crc32(chunk.slice(4, 8 + length));
  chunk.writeInt32BE(crc, 8 + length);
  return chunk;
}

// Simple CRC32 implementation
function crc32(buf) {
  let c = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = c ^ buf[n];
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
  }
  return (c ^ 0xffffffff) | 0;
}

// Draw the MushroomGuard logo
function mushroomGuardDrawer(x, y, w, h) {
  // Normalize coords to [-1, 1]
  const nx = (x / w) * 2 - 1;
  const ny = (y / h) * 2 - 1;

  // Rounded background container
  const radius = 0.85;
  const distCenter = Math.sqrt(nx * nx + ny * ny);

  // Background deep dark green gradient
  let r = 6, g = 13, b = 9, a = 255;
  if (distCenter < radius) {
    const grad = 1 - (distCenter / radius);
    r = Math.round(6 + 10 * grad);
    g = Math.round(18 + 25 * grad);
    b = Math.round(12 + 18 * grad);
  }

  // Mushroom cap: Ellipse in upper half
  const capX = nx;
  const capY = ny + 0.15;
  const capDist = (capX * capX) / (0.55 * 0.55) + (capY * capY) / (0.45 * 0.45);

  if (capDist < 1.0 && capY <= 0.15) {
    // Inside cap - Emerald gradient (#10b981 to #059669)
    const capLight = 1 - (capDist * 0.4);
    r = Math.round(16 * capLight);
    g = Math.round(185 * capLight);
    b = Math.round(129 * capLight);

    // White spots on cap
    const dot1 = Math.sqrt((nx + 0.2)**2 + (ny + 0.25)**2);
    const dot2 = Math.sqrt((nx - 0.2)**2 + (ny + 0.25)**2);
    const dot3 = Math.sqrt(nx**2 + (ny + 0.35)**2);
    if (dot1 < 0.08 || dot2 < 0.08 || dot3 < 0.06) {
      r = 255; g = 255; b = 255;
    }
  }

  // Mushroom stem: Trapezius/rect under cap
  if (Math.abs(nx) < 0.16 && ny > -0.05 && ny < 0.55) {
    r = 240; g = 248; b = 255; // Crisp porcelain white
  }

  // Core sensor glow in center of stem
  const coreDist = Math.sqrt(nx**2 + (ny - 0.25)**2);
  if (coreDist < 0.07) {
    r = 56; g = 189; b = 248; // Glowing cyan
  }

  // Outer border ring
  if (distCenter > 0.82 && distCenter < 0.86) {
    r = 16; g = 185; b = 129; // Emerald accent ring
  }

  return [r, g, b, a];
}

const publicDir = path.join(__dirname, '..', 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Generate 192x192
const png192 = createPNG(192, 192, mushroomGuardDrawer);
fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), png192);
console.log('Created pwa-192x192.png');

// Generate 512x512
const png512 = createPNG(512, 512, mushroomGuardDrawer);
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), png512);
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), png512);
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), png512);
console.log('Created pwa-512x512.png, pwa-maskable-512x512.png, apple-touch-icon.png');
