const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

const publicDir = path.join(__dirname, '..', 'public');

// 1. Google Ads Landscape (1200 x 628) - 1.91:1 ratio
function generateAdsLandscape() {
  const width = 1200;
  const height = 628;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#091326');
  grad.addColorStop(0.4, '#034a75');
  grad.addColorStop(0.8, '#0284c7');
  grad.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Radar circular rings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 2.5;
  const cx = width * 0.78;
  const cy = height * 0.52;
  for (let r = 70; r <= 360; r += 70) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radar sweep cone
  const sweep = ctx.createRadialGradient(cx, cy, 10, cx, cy, 320);
  sweep.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  sweep.addColorStop(0.7, 'rgba(14, 165, 233, 0.2)');
  sweep.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = sweep;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, 320, -Math.PI * 0.75, -Math.PI * 0.25);
  ctx.closePath();
  ctx.fill();

  // Radar storm echoes (colors)
  const storm = ctx.createRadialGradient(cx + 80, cy - 60, 10, cx + 80, cy - 60, 130);
  storm.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
  storm.addColorStop(0.45, 'rgba(245, 158, 11, 0.75)');
  storm.addColorStop(0.8, 'rgba(34, 197, 94, 0.5)');
  storm.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = storm;
  ctx.beginPath();
  ctx.arc(cx + 80, cy - 60, 130, 0, Math.PI * 2);
  ctx.fill();

  // Text Content (Left aligned)
  // Badge
  ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
  ctx.beginPath();
  ctx.roundRect(80, 100, 260, 42, 21);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.font = 'bold 16px sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('📡 RADAR METEOROLÓGICO', 98, 127);

  // Main Headline
  ctx.font = 'bold 54px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Previsão Exata &', 80, 210);
  ctx.fillText('Radar ao Vivo', 80, 275);

  // Subtitle
  ctx.font = '500 24px sans-serif';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('Alertas de tempestade e chuva em tempo real.', 80, 330);
  ctx.fillText('Saiba exatamente quando vai chover.', 80, 365);

  // Feature pills
  const pills = ['⚡ Alertas Imediatos', '🛰️ Satélite HD', '📊 Gráficos 24h'];
  let px = 80;
  ctx.font = '600 16px sans-serif';
  for (const pill of pills) {
    const pw = ctx.measureText(pill).width + 30;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.beginPath();
    ctx.roundRect(px, 410, pw, 38, 10);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillText(pill, px + 15, 435);
    px += pw + 16;
  }

  // CTA Button
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(80, 485, 280, 60, 16);
  ctx.fill();

  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#091326';
  ctx.fillText('INSTALAR GRÁTIS ▶', 105, 523);

  // Google Play badge mock
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 15px sans-serif';
  ctx.fillText('Disponível no Google Play', 380, 523);

  const out = path.join(publicDir, 'google-ads-landscape-1200x628.png');
  fs.writeFileSync(out, canvas.toBuffer('image/png'));
  console.log('Generated:', out);
}

// 2. Google Ads Square (1200 x 1200) - 1:1 ratio
function generateAdsSquare() {
  const width = 1200;
  const height = 1200;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#091326');
  grad.addColorStop(0.5, '#034a75');
  grad.addColorStop(1, '#0284c7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Central Radar Graphic
  const cx = width / 2;
  const cy = 460;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 3;
  for (let r = 80; r <= 360; r += 70) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radar sweep
  const sweep = ctx.createRadialGradient(cx, cy, 10, cx, cy, 320);
  sweep.addColorStop(0, 'rgba(56, 189, 248, 0.5)');
  sweep.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sweep;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, 320, -Math.PI * 0.8, -Math.PI * 0.25);
  ctx.closePath();
  ctx.fill();

  // Storm storm blob
  const storm = ctx.createRadialGradient(cx + 80, cy - 50, 10, cx + 80, cy - 50, 140);
  storm.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
  storm.addColorStop(0.5, 'rgba(245, 158, 11, 0.7)');
  storm.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = storm;
  ctx.beginPath();
  ctx.arc(cx + 80, cy - 50, 140, 0, Math.PI * 2);
  ctx.fill();

  // App Logo/Icon circle in center
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, cy, 85, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = '85px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌦️', cx, cy + 30);

  // Headlines
  ctx.textAlign = 'center';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Clima & Radar PRO', cx, 890);

  ctx.font = '500 32px sans-serif';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('Previsão Hiperlocal & Radar de Chuva', cx, 950);

  // CTA Button
  const btnW = 460;
  const btnH = 80;
  const btnX = (width - btnW) / 2;
  const btnY = 1010;
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, btnH, 20);
  ctx.fill();

  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#091326';
  ctx.fillText('INSTALAR NO GOOGLE PLAY', cx, btnY + 52);

  const out = path.join(publicDir, 'google-ads-square-1200x1200.png');
  fs.writeFileSync(out, canvas.toBuffer('image/png'));
  console.log('Generated:', out);
}

generateAdsLandscape();
generateAdsSquare();
