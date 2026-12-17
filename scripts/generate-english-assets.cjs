const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');
const archiver = require('archiver');

// ==========================================
// 1. FEATURE GRAPHIC BANNER (1024 x 500 px) - ENGLISH
// ==========================================
function generateFeatureGraphicEn(outputPath) {
  const width = 1024;
  const height = 500;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background Gradient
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
  ctx.save();
  ctx.font = 'bold 48px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Clima PRO - ScienceBit', 64, 180);

  // Subtitle / Tagline
  ctx.font = '500 24px sans-serif';
  ctx.fillStyle = '#bae6fd';
  ctx.fillText('Hyperlocal Forecast, Live Maps & Storm Alerts', 66, 230);

  // Feature Badges
  const badges = ['🛰️ HD Satellite', '⚡ Real-Time Alerts', '📊 24h Trends', '📱 Instant Reports'];
  let badgeX = 66;
  ctx.font = '600 15px sans-serif';
  for (const b of badges) {
    const textWidth = ctx.measureText(b).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(badgeX, 280, textWidth + 28, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f0f9ff';
    ctx.fillText(b, badgeX + 14, 305);
    badgeX += textWidth + 30;
  }
  ctx.restore();

  // Right Side: 3D Weather Icon Composition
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

  // 3D Cloud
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
  cloudGrad.addColorStop(0.7, '#e2e8f0');
  cloudGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = cloudGrad;
  ctx.fill();
  ctx.restore();

  // Rain Drops
  ctx.fillStyle = '#38bdf8';
  for (let i = 0; i < 4; i++) {
    const rx = cX - 50 + i * 36;
    const ry = cY + 110 + (i % 2) * 14;
    ctx.beginPath();
    ctx.ellipse(rx, ry, 5, 12, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated English Feature Graphic: ${outputPath}`);
}

// ==========================================
// 2. PHONE SCREENSHOTS (1080 x 1920 px) - ENGLISH
// ==========================================
function generatePhoneScreenshotEn(outputPath, screenTitle, badge, tempText, conditionText, colorTheme, highlightMode) {
  const width = 1080;
  const height = 1920;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#091224');
  bgGrad.addColorStop(0.35, colorTheme[0]);
  bgGrad.addColorStop(1, colorTheme[1]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Status / Top Mockup Bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(0, 0, width, 140);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('Clima PRO - ScienceBit', 60, 90);

  // Feature Badge & Title
  ctx.save();
  ctx.textAlign = 'center';
  
  // Pill badge
  ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 180, 180, 360, 48, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(badge, width / 2, 212);

  // Main Screen Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(screenTitle, width / 2, 290);
  ctx.restore();

  if (highlightMode === 'main') {
    // Weather Main Card Box
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(70, 340, width - 140, 600, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('📍 New York, NY', width / 2, 420);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 125px sans-serif';
    ctx.fillText(tempText, width / 2, 570);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(conditionText, width / 2, 650);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 28px sans-serif';
    ctx.fillText('Feels like 75°F  •  Low 64°F  •  High 78°F', width / 2, 730);

    // Mini Stats Box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.beginPath();
    ctx.roundRect(110, 770, width - 220, 130, 24);
    ctx.fill();
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 28px sans-serif';
    ctx.fillText('💧 64% Humidity   💨 9 mph Wind   ☀️ UV Index 6', width / 2, 845);
    ctx.restore();

    // Secondary Card (Hourly Forecast)
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(70, 980, width - 140, 840, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('Hourly Forecast & 24h Trend', 120, 1060);

    const hours = [
      { h: 'Now', t: '74°', ic: '☀️' },
      { h: '2 PM', t: '76°', ic: '⛅' },
      { h: '5 PM', t: '72°', ic: '🌧️' },
      { h: '8 PM', t: '68°', ic: '🌧️' },
      { h: '11 PM', t: '65°', ic: '☁️' }
    ];

    let hX = 115;
    for (const item of hours) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.beginPath();
      ctx.roundRect(hX, 1100, 150, 200, 20);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(item.h, hX + 75, 1145);

      ctx.font = '40px sans-serif';
      ctx.fillText(item.ic, hX + 75, 1210);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(item.t, hX + 75, 1270);

      hX += 170;
    }

    // Interactive chart simulation
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(110, 1340, width - 220, 430, 24);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(150, 1620);
    ctx.bezierCurveTo(350, 1480, 600, 1550, 750, 1420);
    ctx.lineTo(930, 1500);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('📈 Temperature & Barometric Pressure Trend', width / 2, 1720);
    ctx.restore();

  } else if (highlightMode === 'radar') {
    // Radar Mockup Screen
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(70, 340, width - 140, 1480, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('Live Doppler Weather Radar', 120, 420);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Layers: Precipitation, Clouds, Wind & Storm Tracking', 120, 465);

    // Big Radar Box
    const rBoxX = 110;
    const rBoxY = 510;
    const rBoxW = width - 220;
    const rBoxH = 1120;
    ctx.fillStyle = '#0a101f';
    ctx.beginPath();
    ctx.roundRect(rBoxX, rBoxY, rBoxW, rBoxH, 28);
    ctx.fill();

    // Radar Center & Rings
    const rcX = rBoxX + rBoxW / 2;
    const rcY = rBoxY + rBoxH / 2;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 3;
    for (let r = 100; r <= 420; r += 100) {
      ctx.beginPath();
      ctx.arc(rcX, rcY, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Storm Precipitation Echoes
    const stormGrad1 = ctx.createRadialGradient(rcX + 120, rcY - 80, 20, rcX + 120, rcY - 80, 220);
    stormGrad1.addColorStop(0, 'rgba(239, 68, 68, 0.85)');
    stormGrad1.addColorStop(0.35, 'rgba(234, 179, 8, 0.75)');
    stormGrad1.addColorStop(0.7, 'rgba(34, 197, 94, 0.55)');
    stormGrad1.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = stormGrad1;
    ctx.beginPath();
    ctx.arc(rcX + 120, rcY - 80, 220, 0, Math.PI * 2);
    ctx.fill();

    // Radar legend
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(140, 1500, width - 280, 90, 20);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🟢 Light Rain   🟡 Moderate   🔴 Heavy / Severe Storm', width / 2, 1555);

    // Live Tag
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(150, 410, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

  } else if (highlightMode === 'satellite') {
    // Satellite Screen Mockup
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(70, 340, width - 140, 1480, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('High-Definition Orbital Satellite', 120, 420);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Real-time imagery from NOAA/GOES space sensors', 120, 465);

    // Satellite Canvas Box
    ctx.fillStyle = '#061325';
    ctx.beginPath();
    ctx.roundRect(110, 510, width - 220, 1120, 28);
    ctx.fill();

    // Visual globe curvature
    const gX = width / 2;
    const gY = 1070;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(gX, gY, 360, 0, Math.PI * 2);
    ctx.stroke();

    // Cloud covers
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath();
    ctx.arc(gX - 100, gY - 60, 140, 0, Math.PI * 2);
    ctx.arc(gX + 110, gY + 40, 160, 0, Math.PI * 2);
    ctx.fill();

    // Satellite info footer
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(140, 1500, width - 280, 90, 20);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🛰️ HD Resolution • Updated Every 10 min', width / 2, 1555);
    ctx.restore();

  } else if (highlightMode === 'alerts') {
    // Alertas e Boletim WhatsApp
    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(70, 340, width - 140, 1480, 36);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 38px sans-serif';
    ctx.fillText('Severe Alerts & Weather Bulletins', 120, 420);

    // Alert Banner 1
    ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 490, width - 220, 220, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('⚠️ Severe Thunderstorm Warning', 150, 560);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('Wind gusts up to 55 mph and intense localized rainfall', 150, 610);
    ctx.fillText('expected within next 3 hours.', 150, 650);

    // Alert Banner 2 (Air Quality)
    ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 750, width - 220, 200, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#eab308';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('💨 Air Quality: Moderate (AQI 52)', 150, 820);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('Favorable conditions for outdoor exercise and activities.', 150, 875);

    // WhatsApp / Sharing Box
    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 990, width - 220, 620, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('📱 Instant Weather Bulletins & Sharing', 150, 1070);

    ctx.fillStyle = '#ffffff';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Generate and share 1-click formatted weather forecasts', 150, 1140);
    ctx.fillText('with emojis for messaging apps, social networks, and contacts.', 150, 1190);

    // Share button
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect(150, 1420, width - 300, 90, 24);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Share Weather Bulletin Now', width / 2, 1475);
    ctx.restore();
  }

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated English Screenshot: ${outputPath}`);
}

async function main() {
  const publicDir = path.join(__dirname, '..', 'public');
  
  // 1. Generate English Feature Graphic
  generateFeatureGraphicEn(path.join(publicDir, 'feature-graphic-en.png'));

  // 2. Generate 4 English Phone Screenshots (1080x1920)
  generatePhoneScreenshotEn(
    path.join(publicDir, 'screenshot-1-en.png'), 
    'Hyperlocal & 24-Hour Forecast', 
    'REAL-TIME', 
    '74°F', 
    'Sunny with Scattered Clouds', 
    ['#0369a1', '#075985'], 
    'main'
  );

  generatePhoneScreenshotEn(
    path.join(publicDir, 'screenshot-2-en.png'), 
    'Live Doppler Radar & Precipitation', 
    'LIVE RADAR', 
    '72°F', 
    'Moderate Rain Showers', 
    ['#1e293b', '#0f172a'], 
    'radar'
  );

  generatePhoneScreenshotEn(
    path.join(publicDir, 'screenshot-3-en.png'), 
    'High-Definition Orbital Satellite', 
    'HD SATELLITE', 
    '76°F', 
    'Scattered Cloud Cover', 
    ['#0c4a6e', '#0369a1'], 
    'satellite'
  );

  generatePhoneScreenshotEn(
    path.join(publicDir, 'screenshot-4-en.png'), 
    'Severe Alerts & Weather Bulletins', 
    'PRO ALERTS', 
    '73°F', 
    'Storm Warning Active', 
    ['#334155', '#1e293b'], 
    'alerts'
  );

  // 3. Create zip package for English Play Store assets using JSZip
  const JSZip = require('jszip');
  const zip = new JSZip();

  const filesToAdd = [
    { name: 'feature-graphic-en.png', path: path.join(publicDir, 'feature-graphic-en.png') },
    { name: 'screenshot-1-en.png', path: path.join(publicDir, 'screenshot-1-en.png') },
    { name: 'screenshot-2-en.png', path: path.join(publicDir, 'screenshot-2-en.png') },
    { name: 'screenshot-3-en.png', path: path.join(publicDir, 'screenshot-3-en.png') },
    { name: 'screenshot-4-en.png', path: path.join(publicDir, 'screenshot-4-en.png') },
    { name: 'app-icon-512.png', path: path.join(publicDir, 'icon-512.png') },
    { name: 'sciencebit-logo-white.png', path: path.join(publicDir, 'sciencebit-logo-white.png') }
  ];

  for (const item of filesToAdd) {
    if (fs.existsSync(item.path)) {
      zip.file(item.name, fs.readFileSync(item.path));
    }
  }

  const zipBuffer = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  const distDir = path.join(__dirname, '..', 'dist');
  if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

  const zipPath = path.join(publicDir, 'play-store-assets-en.zip');
  fs.writeFileSync(zipPath, zipBuffer);
  fs.writeFileSync(path.join(distDir, 'play-store-assets-en.zip'), zipBuffer);

  // Sync EN png files to dist as well
  for (const fname of ['feature-graphic-en.png', 'screenshot-1-en.png', 'screenshot-2-en.png', 'screenshot-3-en.png', 'screenshot-4-en.png']) {
    const src = path.join(publicDir, fname);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(distDir, fname));
    }
  }
  console.log(`Created English Assets Zip: ${zipPath} (${zipBuffer.length} bytes)`);

  // 4. Keep src/lib/iconData.ts complete with both PT and EN zips
  const libDir = path.join(__dirname, '..', 'src', 'lib');
  const iconDataContent = `// Image asset URLs served directly from /public
export const ICON_512_BASE64 = '/icon-512.png';
export const FEATURE_GRAPHIC_BASE64 = '/feature-graphic.png';
export const FEATURE_GRAPHIC_EN_BASE64 = '/feature-graphic-en.png';

export const SCREENSHOT_1_BASE64 = '/screenshot-1.png';
export const SCREENSHOT_2_BASE64 = '/screenshot-2.png';
export const SCREENSHOT_3_BASE64 = '/screenshot-3.png';
export const SCREENSHOT_4_BASE64 = '/screenshot-4.png';

export const SCREENSHOT_1_EN_BASE64 = '/screenshot-1-en.png';
export const SCREENSHOT_2_EN_BASE64 = '/screenshot-2-en.png';
export const SCREENSHOT_3_EN_BASE64 = '/screenshot-3-en.png';
export const SCREENSHOT_4_EN_BASE64 = '/screenshot-4-en.png';

export const SCIENCEBIT_LOGO_BASE64 = '/sciencebit-logo.png';
export const SCIENCEBIT_LOGO_WHITE_BASE64 = '/sciencebit-logo-white.png';

export const PLAY_STORE_ASSETS_EN_ZIP = '/play-store-assets-en.zip';
export const PLAY_STORE_ASSETS_PT_ZIP = '/play-store-assets-pt.zip';
`;

  fs.writeFileSync(path.join(libDir, 'iconData.ts'), iconDataContent);
  console.log('Updated src/lib/iconData.ts with PT and EN assets!');
}

main().catch(err => {
  console.error('Error generating English assets:', err);
  process.exit(1);
});
