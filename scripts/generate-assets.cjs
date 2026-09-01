const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

// Generate 1024x500 Feature Graphic Banner for Google Play Store
function generateFeatureGraphic(outputPath) {
  const width = 1024;
  const height = 500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background Gradient (Deep Meteorologic Sky Blue / Indigo / Dark Slate)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#091326');
  bgGrad.addColorStop(0.4, '#034a75');
  bgGrad.addColorStop(0.75, '#0284c7');
  bgGrad.addColorStop(1, '#0ea5e9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Ambient Radar Concentric Circles in Background
  ctx.save();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
  ctx.lineWidth = 2;
  const radarCx = width * 0.82;
  const radarCy = height * 0.5;
  for (let r = 60; r <= 380; r += 60) {
    ctx.beginPath();
    ctx.arc(radarCx, radarCy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Radar sweep line
  const sweepGrad = ctx.createLinearGradient(radarCx, radarCy, radarCx - 200, radarCy - 150);
  sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
  sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sweepGrad;
  ctx.beginPath();
  ctx.moveTo(radarCx, radarCy);
  ctx.arc(radarCx, radarCy, 320, Math.PI * 1.05, Math.PI * 1.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Left Side: Typography and Branding
  // App Title
  ctx.save();
  ctx.font = 'bold 52px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Clima & Radar PRO', 64, 180);

  // Subtitle / Tagline
  ctx.font = '500 24px sans-serif';
  ctx.fillStyle = '#bae6fd'; // Sky 200
  ctx.fillText('Previsão Hiperlocal, Radar Doppler & Alertas', 66, 230);

  // Feature Badges
  const badges = ['🛰️ Satélite HD', '⚡ Alertas em Tempo Real', '📊 Gráficos 24h', '📱 Boletim WhatsApp'];
  let badgeX = 66;
  ctx.font = '600 15px sans-serif';
  for (const b of badges) {
    const textWidth = ctx.measureText(b).width;
    // Badge pill background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(badgeX, 280, textWidth + 28, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f0f9ff';
    ctx.fillText(b, badgeX + 14, 305);
    badgeX += textWidth + 40;
  }
  ctx.restore();

  // Right Side: 3D Weather Icon Composition (Sun + Cloud + Rain)
  const sunX = width * 0.76;
  const sunY = height * 0.38;
  const sunR = 75;

  // Sun Glow
  const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 1.8);
  sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.7)');
  sunGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.3)');
  sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Sun Core
  const sunGrad = ctx.createLinearGradient(sunX - sunR, sunY - sunR, sunX + sunR, sunY + sunR);
  sunGrad.addColorStop(0, '#fef08a');
  sunGrad.addColorStop(0.5, '#f59e0b');
  sunGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();

  // 3D Volumetric Cloud
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.5)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 15;

  ctx.beginPath();
  const cX = width * 0.80;
  const cY = height * 0.52;
  ctx.arc(cX - 70, cY + 30, 55, Math.PI * 0.75, Math.PI * 1.6);
  ctx.arc(cX, cY - 10, 70, Math.PI * 1.15, Math.PI * 1.95);
  ctx.arc(cX + 70, cY + 25, 50, Math.PI * 1.5, Math.PI * 0.35);
  ctx.lineTo(cX + 110, cY + 65);
  ctx.quadraticCurveTo(cX + 110, cY + 85, cX + 80, cY + 85);
  ctx.lineTo(cX - 95, cY + 85);
  ctx.quadraticCurveTo(cX - 120, cY + 85, cX - 120, cY + 65);
  ctx.closePath();

  const cloudGrad = ctx.createLinearGradient(0, cY - 80, 0, cY + 85);
  cloudGrad.addColorStop(0, '#ffffff');
  cloudGrad.addColorStop(0.7, '#f8fafc');
  cloudGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = cloudGrad;
  ctx.fill();
  ctx.restore();

  // Rain Drops
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  const rainDrops = [
    { x: cX - 50, y: cY + 105, len: 25 },
    { x: cX, y: cY + 105, len: 30 },
    { x: cX + 50, y: cY + 105, len: 25 },
  ];
  for (const r of rainDrops) {
    const rainGrad = ctx.createLinearGradient(r.x - 5, r.y, r.x + 5, r.y + r.len);
    rainGrad.addColorStop(0, '#38bdf8');
    rainGrad.addColorStop(1, '#0284c7');
    ctx.strokeStyle = rainGrad;
    ctx.beginPath();
    ctx.moveTo(r.x - 6, r.y);
    ctx.lineTo(r.x + 4, r.y + r.len);
    ctx.stroke();
  }
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated Feature Graphic: ${outputPath} (1024x500, ${buffer.length} bytes)`);
}

// Generate Screenshots for Mobile (1080x1920)
function generatePhoneScreenshot(outputPath, screenTitle, tempText, conditionText, colorTheme) {
  const width = 1080;
  const height = 1920;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#0b1329');
  bgGrad.addColorStop(0.4, colorTheme[0]);
  bgGrad.addColorStop(1, colorTheme[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // App Bar Top Mockup
  ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
  ctx.fillRect(0, 0, width, 140);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Clima & Radar PRO', 60, 90);

  // Screen Title / Highlight Banner
  ctx.save();
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(screenTitle, width / 2, 240);
  ctx.restore();

  // Weather Card Box
  ctx.save();
  ctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(80, 310, width - 160, 580, 32);
  ctx.fill();
  ctx.stroke();

  // Location
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 32px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('📍 São Paulo, Brasil', width / 2, 390);

  // Temperature
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 120px sans-serif';
  ctx.fillText(tempText, width / 2, 540);

  // Condition
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(conditionText, width / 2, 620);

  // Min / Max & Feels like
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 28px sans-serif';
  ctx.fillText('Sensação: 26°C  •  Min: 19°C  •  Max: 29°C', width / 2, 700);

  // Details Row
  ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
  ctx.beginPath();
  ctx.roundRect(120, 740, width - 240, 110, 20);
  ctx.fill();
  ctx.fillStyle = '#f1f5f9';
  ctx.font = '500 26px sans-serif';
  ctx.fillText('💧 Umidade: 68%    💨 Vento: 14 km/h    ☀️ UV: 6 (Alto)', width / 2, 805);
  ctx.restore();

  // Next Card: Radar / Forecast Mockup
  ctx.save();
  ctx.fillStyle = 'rgba(30, 41, 59, 0.75)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(80, 940, width - 160, 850, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Radar Meteorológico & Alertas', 130, 1020);

  // Radar Visual Simulation Box
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(120, 1060, width - 240, 680, 24);
  ctx.fill();

  // Concentric Rings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 2;
  const rcX = width / 2;
  const rcY = 1400;
  for (let r = 80; r <= 280; r += 70) {
    ctx.beginPath();
    ctx.arc(rcX, rcY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Radar Storm Clouds / Echoes
  const stormGrad = ctx.createRadialGradient(rcX + 60, rcY - 40, 10, rcX + 60, rcY - 40, 120);
  stormGrad.addColorStop(0, 'rgba(239, 68, 68, 0.8)');   // Red intense
  stormGrad.addColorStop(0.4, 'rgba(234, 179, 8, 0.7)'); // Yellow
  stormGrad.addColorStop(0.8, 'rgba(34, 197, 94, 0.5)'); // Green
  stormGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = stormGrad;
  ctx.beginPath();
  ctx.arc(rcX + 60, rcY - 40, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🟢 Cobertura Doppler Ao Vivo Ativa', width / 2, 1690);
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated Screenshot: ${outputPath} (1080x1920, ${buffer.length} bytes)`);
}

const publicDir = path.join(__dirname, '..', 'public');
generateFeatureGraphic(path.join(publicDir, 'feature-graphic.png'));
generatePhoneScreenshot(path.join(publicDir, 'screenshot-1.png'), '⚡ Previsão Hiperlocal em Tempo Real', '25°C', 'Ensolarado com Nuvens', ['#0369a1', '#075985']);
generatePhoneScreenshot(path.join(publicDir, 'screenshot-2.png'), '🛰️ Radar Doppler & Chuva ao Vivo', '22°C', 'Chuva Moderada', ['#1e293b', '#0f172a']);
