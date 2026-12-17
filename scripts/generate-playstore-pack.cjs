const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');
const JSZip = require('jszip');

const publicDir = path.join(__dirname, '..', 'public');
const distDir = path.join(__dirname, '..', 'dist');

// Ensure directories exist
if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

// Helper to draw modern rounded rectangle
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// -------------------------------------------------------------
// 1. FEATURE GRAPHIC (1024 x 500)
// -------------------------------------------------------------
function generateFeatureGraphic() {
  const width = 1024;
  const height = 500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Deep rich background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#060c18');
  bgGrad.addColorStop(0.35, '#0c1e38');
  bgGrad.addColorStop(0.7, '#073255');
  bgGrad.addColorStop(1, '#035388');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Radar circular grid overlay on the right
  ctx.save();
  const rcX = width * 0.82;
  const rcY = height * 0.52;
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)';
  ctx.lineWidth = 1.8;
  for (let r = 70; r <= 380; r += 70) {
    ctx.beginPath();
    ctx.arc(rcX, rcY, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Crosshairs
  ctx.beginPath();
  ctx.moveTo(rcX - 380, rcY);
  ctx.lineTo(rcX + 180, rcY);
  ctx.moveTo(rcX, rcY - 240);
  ctx.lineTo(rcX, rcY + 240);
  ctx.stroke();

  // Radar sweep cone
  const sweepGrad = ctx.createRadialGradient(rcX, rcY, 20, rcX, rcY, 340);
  sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.45)');
  sweepGrad.addColorStop(0.8, 'rgba(14, 165, 233, 0.12)');
  sweepGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = sweepGrad;
  ctx.beginPath();
  ctx.moveTo(rcX, rcY);
  ctx.arc(rcX, rcY, 340, Math.PI * 1.1, Math.PI * 1.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Left Content: Brand & Highlights
  ctx.save();
  // Pill: NOVO & ATUALIZADO 2026
  ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 60, 55, 340, 36, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('⚡ NOVO: RADAR DE RAIOS & IA 14 DIAS', 80, 78);

  // App Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText('Clima PRO - ScienceBit', 60, 150);

  // Subtitle
  ctx.fillStyle = '#93c5fd';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('Previsão Hiperlocal, Mapa de Chuvas & Alertas Severos', 60, 195);

  // Feature pills list (2x2 clean grid on left so it never overlaps the right weather icon)
  const badges = [
    { text: '⚡ Raios ao Vivo', color: '#38bdf8' },
    { text: '🤖 IA 14 Dias', color: '#a855f7' },
    { text: '🌱 Índice Agro', color: '#10b981' },
    { text: '🔊 Sirene Tempestade', color: '#ef4444' }
  ];

  const rowCoords = [
    { x: 60, y: 235 },
    { x: 265, y: 235 },
    { x: 60, y: 292 },
    { x: 265, y: 292 }
  ];

  badges.forEach((b, idx) => {
    const pos = rowCoords[idx];
    ctx.font = 'bold 16px sans-serif';
    const tW = ctx.measureText(b.text).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, pos.x, pos.y, tW + 28, 40, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(b.text, pos.x + 14, pos.y + 25);
  });

  // Developer credit
  ctx.fillStyle = '#64748b';
  ctx.font = '500 16px sans-serif';
  ctx.fillText('Desenvolvido por ScienceBit • Ciência & Tecnologia', 60, 440);
  ctx.restore();

  // Right Side: 3D Weather Sphere & Elements
  const sunX = width * 0.78;
  const sunY = height * 0.40;

  // Sun glow
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 130);
  sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
  sunGlow.addColorStop(0.5, 'rgba(245, 158, 11, 0.4)');
  sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
  ctx.fill();

  // Sun core
  const sunGrad = ctx.createLinearGradient(sunX - 50, sunY - 50, sunX + 50, sunY + 50);
  sunGrad.addColorStop(0, '#fef08a');
  sunGrad.addColorStop(0.5, '#f59e0b');
  sunGrad.addColorStop(1, '#ea580c');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 60, 0, Math.PI * 2);
  ctx.fill();

  // Cloud overlapping
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = 25;
  ctx.shadowOffsetY = 12;
  const cX = sunX + 20;
  const cY = sunY + 55;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(cX - 55, cY + 20, 45, Math.PI * 0.8, Math.PI * 1.6);
  ctx.arc(cX, cY - 15, 60, Math.PI * 1.1, Math.PI * 1.95);
  ctx.arc(cX + 60, cY + 15, 42, Math.PI * 1.45, Math.PI * 0.35);
  ctx.lineTo(cX + 90, cY + 50);
  ctx.quadraticCurveTo(cX + 90, cY + 70, cX + 65, cY + 70);
  ctx.lineTo(cX - 75, cY + 70);
  ctx.quadraticCurveTo(cX - 95, cY + 70, cX - 95, cY + 50);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Lightning Bolt
  ctx.save();
  ctx.fillStyle = '#fde047';
  ctx.shadowColor = '#eab308';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(cX - 10, cY + 55);
  ctx.lineTo(cX + 12, cY + 55);
  ctx.lineTo(cX - 4, cY + 95);
  ctx.lineTo(cX + 18, cY + 95);
  ctx.lineTo(cX - 15, cY + 145);
  ctx.lineTo(cX - 5, cY + 105);
  ctx.lineTo(cX - 22, cY + 105);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(publicDir, 'feature-graphic.png'), buffer);
  fs.writeFileSync(path.join(distDir, 'feature-graphic.png'), buffer);
  console.log('✓ Generated feature-graphic.png (1024x500)');
  return buffer;
}

// -------------------------------------------------------------
// BASE PHONE FRAMEWORK (1080 x 1920)
// -------------------------------------------------------------
function createBasePhoneCanvas(topTitle, badgeText, badgeColor = '#38bdf8') {
  const width = 1080;
  const height = 1920;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Modern midnight-blue / slate gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#050c18');
  bgGrad.addColorStop(0.2, '#09152b');
  bgGrad.addColorStop(0.6, '#0f2442');
  bgGrad.addColorStop(1, '#060e1d');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Phone Status Bar mockup
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '600 24px sans-serif';
  ctx.fillText('09:41', 80, 65);
  ctx.textAlign = 'right';
  ctx.fillText('5G  •  100% 🔋', width - 80, 65);
  ctx.textAlign = 'left';

  // App Top Bar Mockup
  ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
  drawRoundedRect(ctx, 60, 95, width - 120, 90, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('🌦️ Clima PRO - ScienceBit', 95, 150);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('📍 Goiânia, GO', width - 95, 150);
  ctx.textAlign = 'left';

  // Hero Presentation Header
  ctx.save();
  ctx.textAlign = 'center';

  // Pill badge
  ctx.fillStyle = `${badgeColor}22`;
  ctx.strokeStyle = badgeColor;
  ctx.lineWidth = 2;
  const badgeW = 380;
  drawRoundedRect(ctx, (width - badgeW) / 2, 220, badgeW, 46, 23);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = badgeColor;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(badgeText, width / 2, 251);

  // Main Screen Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 50px sans-serif';
  ctx.fillText(topTitle, width / 2, 335);
  ctx.restore();

  return { canvas, ctx, width, height };
}

// -------------------------------------------------------------
// SCREENSHOT 1: Previsão Hiperlocal & IA 14 Dias
// -------------------------------------------------------------
function generateScreenshot1() {
  const { canvas, ctx, width } = createBasePhoneCanvas(
    'Previsão Hiperlocal & IA 14 Dias',
    '⚡ PREVISÃO EM TEMPO REAL',
    '#38bdf8'
  );

  // Card 1: Main Current Weather Card
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 390, width - 120, 620, 32);
  ctx.fill();
  ctx.stroke();

  // Location & Day
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('📍 Goiânia, Goiás • Quarta-feira', width / 2, 460);

  // Big Temperature
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 130px sans-serif';
  ctx.fillText('28°C', width / 2, 600);

  // Weather description with icon
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText('☀️ Ensolarado & Parcialmente Nublado', width / 2, 675);

  // Thermal feel and min/max
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 26px sans-serif';
  ctx.fillText('Sensação 30°C  •  Mín 21°C  •  Máx 32°C', width / 2, 740);

  // Mini metrics grid (Umidade, Vento, UV, Pressão)
  const metrics = [
    { label: '💧 Umidade', val: '64%' },
    { label: '💨 Vento', val: '14 km/h' },
    { label: '☀️ Índice UV', val: '7 (Alto)' },
    { label: '🧭 Pressão', val: '1013 hPa' }
  ];

  let mX = 95;
  for (const m of metrics) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
    drawRoundedRect(ctx, mX, 790, 200, 150, 20);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px sans-serif';
    ctx.fillText(m.label, mX + 100, 840);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(m.val, mX + 100, 895);
    mX += 225;
  }
  ctx.restore();

  // Card 2: NEW PRO Intelligence - 14-Day AI Forecast
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 1045, width - 120, 770, 32);
  ctx.fill();
  ctx.stroke();

  // Header of card 2
  ctx.fillStyle = '#c084fc';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('🤖 Inteligência Preditiva IA: Próximos 14 Dias', 100, 1115);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('Análise de redes neurais sobre múltiplos modelos globais (GFS / ECMWF)', 100, 1160);

  // 4 Daily AI Outlook Rows
  const days = [
    { d: 'Amanhã (Qui)', t: '22° / 31°', c: '⛅ Ensolarado', prob: '10% Chuva', bar: 0.1, color: '#38bdf8' },
    { d: 'Sexta-feira', t: '20° / 29°', c: '🌧️ Pancadas à tarde', prob: '70% Chuva', bar: 0.7, color: '#eab308' },
    { d: 'Sábado', t: '19° / 27°', c: '⛈️ Tempestade moderada', prob: '85% Chuva', bar: 0.85, color: '#ef4444' },
    { d: 'Domingo', t: '21° / 30°', c: '🌤️ Aberturas de sol', prob: '25% Chuva', bar: 0.25, color: '#10b981' }
  ];

  let rY = 1205;
  for (const item of days) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.6)';
    drawRoundedRect(ctx, 95, rY, width - 190, 110, 18);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(item.d, 125, rY + 45);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '500 22px sans-serif';
    ctx.fillText(item.c, 125, rY + 85);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText(item.t, width - 125, rY + 45);

    ctx.fillStyle = item.color;
    ctx.font = '600 20px sans-serif';
    ctx.fillText(item.prob, width - 125, rY + 85);
    ctx.textAlign = 'left';

    rY += 130;
  }

  // AI confidence footer
  ctx.fillStyle = 'rgba(168, 85, 247, 0.15)';
  drawRoundedRect(ctx, 95, 1725, width - 190, 65, 16);
  ctx.fill();
  ctx.fillStyle = '#c084fc';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ Precisão Preditiva: 94.8% • Calibrado para o Centro-Oeste', width / 2, 1765);
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(publicDir, 'screenshot-1.png'), buffer);
  fs.writeFileSync(path.join(distDir, 'screenshot-1.png'), buffer);
  console.log('✓ Generated screenshot-1.png (1080x1920)');
  return buffer;
}

// -------------------------------------------------------------
// SCREENSHOT 2: Radar Doppler & Raios ao Vivo (PRO)
// -------------------------------------------------------------
function generateScreenshot2() {
  const { canvas, ctx, width } = createBasePhoneCanvas(
    'Radar Doppler & Raios ao Vivo',
    '⚡ CAMADA PRO ATIVA',
    '#f59e0b'
  );

  // Big Radar Frame Card
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 390, width - 120, 1425, 32);
  ctx.fill();
  ctx.stroke();

  // Layer buttons
  const layers = [
    { name: '🌧️ Chuva', active: false },
    { name: '☁️ Nuvens', active: false },
    { name: '💨 Vento', active: false },
    { name: '⚡ Raios (PRO)', active: true }
  ];

  let lX = 95;
  for (const lay of layers) {
    if (lay.active) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
    } else {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
      ctx.lineWidth = 1;
    }
    drawRoundedRect(ctx, lX, 435, 215, 55, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = lay.active ? '#fbbf24' : '#94a3b8';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(lay.name, lX + 107, 470);
    lX += 230;
  }
  ctx.textAlign = 'left';

  // Radar circular scope canvas
  const scX = width / 2;
  const scY = 960;
  const scR = 410;

  ctx.fillStyle = '#060f1e';
  ctx.beginPath();
  ctx.arc(scX, scY, scR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Radar range rings
  for (let r = 100; r <= 380; r += 90) {
    ctx.beginPath();
    ctx.arc(scX, scY, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.stroke();

    ctx.fillStyle = 'rgba(148, 163, 184, 0.7)';
    ctx.font = '500 16px sans-serif';
    ctx.fillText(`${r / 10}km`, scX + r - 35, scY - 8);
  }

  // Crosshairs
  ctx.beginPath();
  ctx.moveTo(scX - scR, scY);
  ctx.lineTo(scX + scR, scY);
  ctx.moveTo(scX, scY - scR);
  ctx.lineTo(scX, scY + scR);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.stroke();

  // Radar storm precipitation blob
  const stormGrad = ctx.createRadialGradient(scX + 130, scY - 90, 10, scX + 130, scY - 90, 200);
  stormGrad.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
  stormGrad.addColorStop(0.3, 'rgba(249, 115, 22, 0.75)');
  stormGrad.addColorStop(0.6, 'rgba(234, 179, 8, 0.65)');
  stormGrad.addColorStop(0.85, 'rgba(34, 197, 94, 0.45)');
  stormGrad.addColorStop(1, 'rgba(34, 197, 94, 0)');
  ctx.fillStyle = stormGrad;
  ctx.beginPath();
  ctx.arc(scX + 130, scY - 90, 200, 0, Math.PI * 2);
  ctx.fill();

  // Lightning strikes simulation
  const strikes = [
    { x: scX + 110, y: scY - 120, label: '⚡ 2s atrás' },
    { x: scX + 170, y: scY - 70, label: '⚡ 8s atrás' },
    { x: scX + 90, y: scY - 40, label: '⚡ 15s atrás' }
  ];

  for (const s of strikes) {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(s.label, s.x + 18, s.y + 6);
    ctx.restore();
  }

  // User location marker in center
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(scX, scY, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Radar Legend Bar
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  drawRoundedRect(ctx, 95, 1420, width - 190, 80, 20);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 22px sans-serif';
  ctx.fillText('🟢 Fraca (10 dBZ)   🟡 Moderada (35 dBZ)   🔴 Severa (55 dBZ)   ⚡ Raios', width / 2, 1468);

  // Pro Detection Banner
  ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 95, 1530, width - 190, 250, 24);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('⚡ 14 Descargas Elétricas Detectadas', 135, 1595);

  ctx.fillStyle = '#ffffff';
  ctx.font = '500 23px sans-serif';
  ctx.fillText('Célula convectiva em aproximação a 14.8 km rumo Noroeste.', 135, 1645);
  ctx.fillText('Tempo estimado de chegada das rajadas: 22 minutos.', 135, 1685);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('📡 Sensor Doppler NOAA & Rede Brasil de Raios Integrada', 135, 1740);
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(publicDir, 'screenshot-2.png'), buffer);
  fs.writeFileSync(path.join(distDir, 'screenshot-2.png'), buffer);
  console.log('✓ Generated screenshot-2.png (1080x1920)');
  return buffer;
}

// -------------------------------------------------------------
// SCREENSHOT 3: Índice Agro & Pulverização + Lavagem
// -------------------------------------------------------------
function generateScreenshot3() {
  const { canvas, ctx, width } = createBasePhoneCanvas(
    'Índice Agro & Pulverização',
    '🌱 AGRONEGÓCIO & ATIVIDADES',
    '#10b981'
  );

  // Agro Card
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 390, width - 120, 680, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('🌱 Indicador Agronômico & Pulverização', 105, 460);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('Condições micrometeorológicas calculadas para lavoura e defensivos', 105, 505);

  // Status Badge
  ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 105, 540, width - 210, 110, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('✅ CONDIÇÃO IDEAL PARA PULVERIZAÇÃO', 145, 605);

  // Agro 3 Parameters
  const agroParams = [
    { title: '💨 Vento Atual', val: '11 km/h', ok: 'Ideal (3-15 km/h)' },
    { title: '💧 Umidade Rel.', val: '65%', ok: 'Ideal (> 55%)' },
    { title: '🌡️ Temperatura', val: '24°C', ok: 'Ideal (< 30°C)' }
  ];

  let aX = 105;
  for (const p of agroParams) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
    drawRoundedRect(ctx, aX, 680, 275, 170, 20);
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 20px sans-serif';
    ctx.fillText(p.title, aX + 25, 725);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(p.val, aX + 25, 780);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(p.ok, aX + 25, 825);

    aX += 300;
  }

  // Agro Delta T / Inversion alert
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('🌾 Janela recomendada: Próximas 5 horas livres de deriva térmica.', 105, 895);
  ctx.fillText('🚜 Sem risco de lavagem por chuva nas próximas 18 horas.', 105, 935);
  ctx.restore();

  // Outdoor & Car Wash Card
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 1100, width - 120, 715, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('🚗 Índice de Lavagem de Carro & Ar Livre', 105, 1170);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('Score preditivo para planejamento doméstico e atividades externas', 105, 1215);

  // Big Score Gauge
  ctx.fillStyle = 'rgba(30, 41, 59, 0.7)';
  drawRoundedRect(ctx, 105, 1255, width - 210, 230, 24);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 100px sans-serif';
  ctx.fillText('94', 160, 1395);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('/100', 290, 1395);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('Excelente para Lavar o Carro!', 410, 1335);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('Zero probabilidade de chuva nas próximas 48 horas.', 410, 1375);
  ctx.fillText('Veículo permanecerá limpo e seco.', 410, 1410);

  // Outdoor activity pills
  const activities = [
    { name: '👕 Secagem de Roupas', note: 'Ultrarrápida (UV 7 e Vento ideal)' },
    { name: '🏃 Corrida & Caminhada', note: 'Excelente até as 10h e após as 17h' },
    { name: '🚴 Ciclismo & Esportes', note: 'Asfalto 100% seco e boa aderência' }
  ];

  let actY = 1520;
  for (const act of activities) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    drawRoundedRect(ctx, 105, actY, width - 210, 75, 16);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(act.name, 135, actY + 45);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#38bdf8';
    ctx.font = '500 20px sans-serif';
    ctx.fillText(act.note, width - 135, actY + 45);
    ctx.textAlign = 'left';

    actY += 90;
  }
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(publicDir, 'screenshot-3.png'), buffer);
  fs.writeFileSync(path.join(distDir, 'screenshot-3.png'), buffer);
  console.log('✓ Generated screenshot-3.png (1080x1920)');
  return buffer;
}

// -------------------------------------------------------------
// SCREENSHOT 4: Sirene de Tempestade & Alertas Severos
// -------------------------------------------------------------
function generateScreenshot4() {
  const { canvas, ctx, width } = createBasePhoneCanvas(
    'Sirene & Alertas Severos',
    '🚨 SEGURANÇA E DEFESA CIVIL',
    '#ef4444'
  );

  // Severe Alert Emergency Card
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 390, width - 120, 740, 32);
  ctx.fill();
  ctx.stroke();

  // Pulsing emergency header banner
  ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 95, 435, width - 190, 110, 20);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 32px sans-serif';
  ctx.fillText('⚠️ ALERTA VERMELHO: TEMPESTADE SEVERA', 135, 502);

  // Alert description text
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('Rajadas de Vento > 65 km/h & Granizo', 105, 595);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 24px sans-serif';
  ctx.fillText('Frente fria convectiva avançando com alta intensidade sobre', 105, 645);
  ctx.fillText('a Região Metropolitana. Risco de queda de galhos e destelhamentos.', 105, 685);

  // Severe Storm Siren Feature Box
  ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
  drawRoundedRect(ctx, 95, 740, width - 190, 220, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
  ctx.stroke();

  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('🔊 Sirene de Tempestade Integrada', 135, 805);

  ctx.fillStyle = '#ffffff';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('Sintetizador WebAudio que dispara alerta sonoro mesmo com a tela', 135, 855);
  ctx.fillText('bloqueada quando raios atingirem o raio de proximidade.', 135, 895);

  // Siren Play Button Simulation
  ctx.fillStyle = '#ef4444';
  drawRoundedRect(ctx, 95, 990, width - 190, 95, 24);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔊 Testar Sirene de Emergência (PRO)', width / 2, 1048);
  ctx.textAlign = 'left';
  ctx.restore();

  // WhatsApp Instant Report Card
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 60, 1165, width - 120, 650, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('📱 Boletim Instantâneo para Mensagens', 105, 1235);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 22px sans-serif';
  ctx.fillText('Compartilhe boletins meteorológicos formatados com 1 toque', 105, 1280);

  // Message Preview Box
  ctx.fillStyle = '#0f2f24';
  drawRoundedRect(ctx, 105, 1320, width - 210, 340, 24);
  ctx.fill();
  ctx.strokeStyle = '#10b981';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 22px monospace';
  ctx.fillText('🌦️ *BOLETIM CLIMA PRO - SCIENCEBIT*', 140, 1375);
  ctx.fillText('📍 *Goiânia, GO* • Atualizado agora', 140, 1415);
  ctx.fillText('🌡️ Temp: 28°C (Sensação: 30°C)', 140, 1455);
  ctx.fillText('⚠️ *Alerta:* Pancadas fortes previstas às 16:30h', 140, 1495);
  ctx.fillText('⚡ Raios detectados a 14km da região', 140, 1535);
  ctx.fillText('📲 Compartilhado via Clima PRO - ScienceBit', 140, 1575);

  // WhatsApp Button
  ctx.fillStyle = '#10b981';
  drawRoundedRect(ctx, 105, 1690, width - 210, 90, 24);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Enviar para Contatos & Grupos', width / 2, 1746);
  ctx.restore();

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(publicDir, 'screenshot-4.png'), buffer);
  fs.writeFileSync(path.join(distDir, 'screenshot-4.png'), buffer);
  console.log('✓ Generated screenshot-4.png (1080x1920)');
  return buffer;
}

// -------------------------------------------------------------
// 3. ZIP PACKAGING FOR GOOGLE PLAY STORE
// -------------------------------------------------------------
async function packagePlayStoreAssetsZip() {
  const zip = new JSZip();

  const files = [
    { name: 'screenshot-1.png', desc: '1. Previsão Hiperlocal & Inteligência IA 14 Dias (1080x1920)' },
    { name: 'screenshot-2.png', desc: '2. Radar Doppler & Raios ao Vivo PRO (1080x1920)' },
    { name: 'screenshot-3.png', desc: '3. Índice Agro & Pulverização + Lavagem de Carro (1080x1920)' },
    { name: 'screenshot-4.png', desc: '4. Sirene de Tempestade & Alertas Severos + WhatsApp (1080x1920)' },
    { name: 'feature-graphic.png', desc: '5. Gráfico de Recursos Oficial Google Play Store (1024x500)' },
    { name: 'icon-512.png', desc: '6. Ícone em Alta Resolução (512x512)' }
  ];

  for (const f of files) {
    const fPath = path.join(publicDir, f.name);
    if (fs.existsSync(fPath)) {
      zip.file(f.name, fs.readFileSync(fPath));
    }
  }

  // Include Instructions Text
  const readme = `FOTOS E ATIVOS PARA O GOOGLE PLAY STORE
===================================================
Aplicativo: Clima PRO - ScienceBit (com.sciencebit.climaradarpro)
Desenvolvedor: Wilton de Paula Soares Junior / ScienceBit
Data de Atualização: ${new Date().toLocaleDateString('pt-BR')}

COMO FAZER O UPLOAD NO GOOGLE PLAY CONSOLE:
---------------------------------------------------
1. Acesse https://play.google.com/console
2. Selecione seu aplicativo 'Clima PRO - ScienceBit'.
3. No menu lateral, acesse: Presença na loja > Página "Detalhes do app" principal.
4. Em 'Recursos gráficos':
   - Ícone do app: envie o 'icon-512.png' (512x512).
   - Gráfico de recursos: envie o 'feature-graphic.png' (1024x500).
   - Capturas de tela de smartphones: envie as fotos na ordem recomendada:
     * screenshot-1.png (Previsão Hiperlocal & IA 14 Dias)
     * screenshot-2.png (Mapa de Chuvas & Raios ao Vivo PRO)
     * screenshot-3.png (Índice Agro & Pulverização + Lavagem)
     * screenshot-4.png (Sirene de Tempestade & Boletins)
5. Salve as alterações e envie para análise.
===================================================
`;
  zip.file('LEIA-ME_PLAY_STORE.txt', readme);

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const outPub = path.join(publicDir, 'play-store-assets-pt.zip');
  const outDist = path.join(distDir, 'play-store-assets-pt.zip');
  fs.writeFileSync(outPub, zipBuffer);
  fs.writeFileSync(outDist, zipBuffer);
  console.log(`✓ Created play-store-assets-pt.zip (${zipBuffer.length} bytes) in public and dist`);
}

async function main() {
  console.log('Generating updated Play Store marketing assets...');
  generateFeatureGraphic();
  generateScreenshot1();
  generateScreenshot2();
  generateScreenshot3();
  generateScreenshot4();
  await packagePlayStoreAssetsZip();
  console.log('All Play Store assets generated successfully!');
}

main().catch(console.error);
