const fs = require('fs');
const zlib = require('zlib');

// Minimal PNG encoder in pure JS
function createPng(width, height, drawFn) {
  // RGBA buffer
  const buffer = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const [r, g, b, a] = drawFn(x, y, width, height);
      buffer[idx] = r;
      buffer[idx + 1] = g;
      buffer[idx + 2] = b;
      buffer[idx + 3] = a;
    }
  }

  // PNG filter type 0 (None) for each scanline
  const scanlines = Buffer.alloc(height * (width * 4 + 1));
  for (let y = 0; y < height; y++) {
    const srcOffset = y * width * 4;
    const destOffset = y * (width * 4 + 1);
    scanlines[destOffset] = 0; // Filter: None
    buffer.copy(scanlines, destOffset + 1, srcOffset, srcOffset + width * 4);
  }

  const compressed = zlib.deflateSync(scanlines);

  // PNG Header
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    const crc = crc32(Buffer.concat([typeBuf, data]));
    crcBuf.writeUInt32BE(crc, 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  function crc32(buf) {
    let table = [];
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++) {
      crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // 8 bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; // Compression
  ihdr[11] = 0; // Filter
  ihdr[12] = 0; // Interlace

  const ihdrChunk = chunk('IHDR', ihdr);
  const idatChunk = chunk('IDAT', compressed);
  const iendChunk = chunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Generate App Icon (Vibrant professional gradient sky-blue to deep-navy with beautiful glowing sun and fluffy cloud)
function drawWeatherIcon(x, y, w, h) {
  const cx = w / 2;
  const cy = h / 2;

  // Base background gradient: Ultra rich meteorological dark blue / cyan gradient
  const gradRatio = (y / h) * 0.7 + (x / w) * 0.3;
  let r = Math.round(3 + (2 - 3) * gradRatio);
  let g = Math.round(105 + (145 - 105) * gradRatio);
  let b = Math.round(160 + (225 - 160) * gradRatio);

  // Radial highlight in upper right
  const hlDx = x - (w * 0.75);
  const hlDy = y - (h * 0.25);
  const hlDist = Math.sqrt(hlDx * hlDx + hlDy * hlDy);
  if (hlDist < w * 0.6) {
    const hlFactor = (1 - hlDist / (w * 0.6)) * 0.3;
    r = Math.min(255, Math.round(r + 255 * hlFactor));
    g = Math.min(255, Math.round(g + 255 * hlFactor));
    b = Math.min(255, Math.round(b + 255 * hlFactor));
  }

  // Draw Glowing Golden Sun in center-left
  const sunDx = x - (cx - w * 0.12);
  const sunDy = y - (cy - h * 0.12);
  const sunDist = Math.sqrt(sunDx * sunDx + sunDy * sunDy);
  const sunRadius = w * 0.19;

  // Sun outer glow
  if (sunDist < sunRadius * 1.35) {
    const glow = 1 - (sunDist - sunRadius) / (sunRadius * 0.35);
    if (glow > 0) {
      r = Math.min(255, Math.round(r * (1 - glow * 0.5) + 255 * glow * 0.5));
      g = Math.min(255, Math.round(g * (1 - glow * 0.5) + 200 * glow * 0.5));
      b = Math.min(255, Math.round(b * (1 - glow * 0.5) + 50 * glow * 0.5));
    }
  }

  // Sun Core (Amber gradient)
  if (sunDist <= sunRadius) {
    const sunGrad = (sunDy + sunRadius) / (sunRadius * 2);
    return [
      255,
      Math.round(180 + (215 - 180) * (1 - sunGrad)),
      Math.round(20 + 60 * (1 - sunGrad)),
      255
    ];
  }

  // Draw Volumetric Weather Cloud (composed of 4 overlapping circles and a base)
  const circles = [
    { x: cx - w * 0.16, y: cy + h * 0.12, r: w * 0.15 },
    { x: cx + w * 0.02, y: cy + h * 0.04, r: w * 0.18 },
    { x: cx + w * 0.18, y: cy + h * 0.10, r: w * 0.14 },
    { x: cx + w * 0.28, y: cy + h * 0.14, r: w * 0.10 },
  ];

  for (const c of circles) {
    const cdx = x - c.x;
    const cdy = y - c.y;
    const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
    if (cdist <= c.r) {
      // Soft 3D shading on cloud
      const cloudShade = ((cdy + c.r) / (c.r * 2)) * 35;
      const val = Math.max(220, Math.round(255 - cloudShade));
      return [val, Math.min(255, val + 2), Math.min(255, val + 5), 255];
    }
  }

  // Cloud Flat Base
  if (x >= cx - w * 0.18 && x <= cx + w * 0.32 && y >= cy + h * 0.10 && y <= cy + h * 0.24) {
    const val = Math.round(225 + ((y - (cy + h * 0.10)) / (h * 0.14)) * 20);
    return [val, Math.min(255, val + 2), Math.min(255, val + 5), 255];
  }

  // Little rain / radar sparks below cloud
  if (y > cy + h * 0.26 && y < cy + h * 0.36) {
    const rainPoints = [cx - w * 0.10, cx + w * 0.05, cx + w * 0.20];
    for (const rx of rainPoints) {
      const distToRain = Math.abs((x - rx) + (y - (cy + h * 0.31)) * 0.5);
      if (distToRain < 3) {
        return [56, 189, 248, 255]; // Sky blue droplet
      }
    }
  }

  return [r, g, b, 255];
}

// Generate Screenshots for PWA
function drawScreenshot(x, y, w, h) {
  // Dark dashboard background
  let r = 15;
  let g = 23;
  let b = 42;
  if (y < h * 0.1) {
    // Header
    r = 30; g = 41; b = 59;
  } else if (y > h * 0.15 && y < h * 0.45 && x > w * 0.05 && x < w * 0.95) {
    // Card
    r = 30; g = 41; b = 59;
  }
  return [r, g, b, 255];
}

fs.writeFileSync('public/icon-192.png', createPng(192, 192, drawWeatherIcon));
fs.writeFileSync('public/icon-512.png', createPng(512, 512, drawWeatherIcon));
fs.writeFileSync('public/screenshot-mobile.png', createPng(390, 844, drawScreenshot));
fs.writeFileSync('public/screenshot-desktop.png', createPng(1280, 720, drawScreenshot));

console.log('Icons and screenshots generated successfully in public/');
