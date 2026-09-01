const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

function generatePlayStoreIcon(size, outputPath) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // Background Gradient (Deep Sapphire to Modern Cyan / Teal)
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#0f172a');    // Deep Navy Slate
  bgGrad.addColorStop(0.35, '#0369a1'); // Sky 700
  bgGrad.addColorStop(0.7, '#0284c7');  // Sky 600
  bgGrad.addColorStop(1, '#0ea5e9');    // Vibrant Sky 500
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle ambient radial glow in top right
  const glowGrad = ctx.createRadialGradient(size * 0.8, size * 0.2, 0, size * 0.8, size * 0.2, size * 0.7);
  glowGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  glowGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, size, size);

  // Sun Glow
  const sunX = size * 0.42;
  const sunY = size * 0.42;
  const sunR = size * 0.19;

  const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.6, sunX, sunY, sunR * 1.5);
  sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.6)');
  sunGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.25)');
  sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Sun Core (Vibrant Warm Gold)
  const sunGrad = ctx.createLinearGradient(sunX - sunR, sunY - sunR, sunX + sunR, sunY + sunR);
  sunGrad.addColorStop(0, '#fef08a'); // Warm light yellow
  sunGrad.addColorStop(0.4, '#f59e0b'); // Golden amber
  sunGrad.addColorStop(1, '#ea580c'); // Deep orange
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // Draw volumetric stylized 3D weather cloud
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.4)';
  ctx.shadowBlur = size * 0.05;
  ctx.shadowOffsetY = size * 0.02;

  // Cloud Path
  ctx.beginPath();
  // Cloud base coordinates
  const left = size * 0.24;
  const right = size * 0.82;
  const baseBottom = size * 0.72;
  const baseHeight = size * 0.16;

  // Multiple cloud puffs
  ctx.arc(size * 0.38, size * 0.64, size * 0.14, Math.PI * 0.75, Math.PI * 1.6);
  ctx.arc(size * 0.54, size * 0.52, size * 0.18, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(size * 0.72, size * 0.62, size * 0.13, Math.PI * 1.5, Math.PI * 0.35);
  ctx.lineTo(right, baseBottom);
  ctx.quadraticCurveTo(right, baseBottom + baseHeight * 0.4, right - size * 0.05, baseBottom + baseHeight * 0.4);
  ctx.lineTo(left + size * 0.05, baseBottom + baseHeight * 0.4);
  ctx.quadraticCurveTo(left, baseBottom + baseHeight * 0.4, left, baseBottom);
  ctx.closePath();

  // Cloud fill with gentle top-to-bottom shading
  const cloudGrad = ctx.createLinearGradient(0, size * 0.34, 0, size * 0.78);
  cloudGrad.addColorStop(0, '#ffffff');
  cloudGrad.addColorStop(0.65, '#f8fafc');
  cloudGrad.addColorStop(1, '#cbd5e1'); // Slate 300 base
  ctx.fillStyle = cloudGrad;
  ctx.fill();
  ctx.restore();

  // Cloud highlights (top rim)
  ctx.save();
  ctx.lineWidth = size * 0.012;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.arc(size * 0.54, size * 0.52, size * 0.175, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();

  // Radar Doppler Waves / Rain Streaks under cloud
  const streaks = [
    { x: size * 0.40, y: size * 0.82, len: size * 0.07 },
    { x: size * 0.54, y: size * 0.82, len: size * 0.09 },
    { x: size * 0.68, y: size * 0.82, len: size * 0.07 },
  ];

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = size * 0.025;
  for (const s of streaks) {
    const rainGrad = ctx.createLinearGradient(s.x - size * 0.02, s.y, s.x, s.y + s.len);
    rainGrad.addColorStop(0, '#38bdf8');
    rainGrad.addColorStop(1, '#0284c7');
    ctx.strokeStyle = rainGrad;
    ctx.beginPath();
    ctx.moveTo(s.x - size * 0.02, s.y);
    ctx.lineTo(s.x + size * 0.01, s.y + s.len);
    ctx.stroke();
  }
  ctx.restore();

  // Write exact PNG stream
  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated perfect 32-bit PNG: ${outputPath} (${size}x${size}, ${buffer.length} bytes)`);
}

const publicDir = path.join(__dirname, '..', 'public');
generatePlayStoreIcon(512, path.join(publicDir, 'icon-512.png'));
generatePlayStoreIcon(192, path.join(publicDir, 'icon-192.png'));
generatePlayStoreIcon(144, path.join(publicDir, 'icon-144.png'));
generatePlayStoreIcon(96, path.join(publicDir, 'icon-96.png'));
generatePlayStoreIcon(72, path.join(publicDir, 'icon-72.png'));
generatePlayStoreIcon(48, path.join(publicDir, 'icon-48.png'));
