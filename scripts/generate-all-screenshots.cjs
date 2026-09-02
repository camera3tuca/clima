const fs = require('fs');
const path = require('path');
const { createCanvas } = require('canvas');

// Generate 4 Phone Screenshots (1080x1920)
function generatePhoneScreenshot(outputPath, screenTitle, badge, tempText, conditionText, colorTheme, highlightMode) {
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
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Clima & Radar PRO', 60, 90);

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
    ctx.fillText('📍 São Paulo, SP', width / 2, 420);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 125px sans-serif';
    ctx.fillText(tempText, width / 2, 570);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(conditionText, width / 2, 650);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 28px sans-serif';
    ctx.fillText('Sensação 26°C  •  Min 19°C  •  Max 29°C', width / 2, 730);

    // Mini Stats Box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.beginPath();
    ctx.roundRect(110, 770, width - 220, 130, 24);
    ctx.fill();
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 28px sans-serif';
    ctx.fillText('💧 68% Umidade   💨 15 km/h Vento   ☀️ UV 6', width / 2, 845);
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
    ctx.fillText('Previsão Horária & Tendência 24h', 120, 1060);

    const hours = [
      { h: 'Agora', t: '25°', ic: '☀️' },
      { h: '18:00', t: '24°', ic: '⛅' },
      { h: '19:00', t: '22°', ic: '🌧️' },
      { h: '20:00', t: '21°', ic: '🌧️' },
      { h: '21:00', t: '20°', ic: '☁️' }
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
    ctx.fillText('📈 Curva Térmica e Variação Barométrica', width / 2, 1720);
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
    ctx.fillText('Radar Meteorológico Doppler ao Vivo', 120, 420);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Camadas: Chuva, Nuvens, Vento e Pressão', 120, 465);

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
    ctx.fillText('🟢 Fraca   🟡 Moderada   🔴 Forte / Tempestade', width / 2, 1555);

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
    ctx.fillText('Satélite Orbital & Análise Atmosférica', 120, 420);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Imagens em tempo real dos sensores espaciais NOAA/GOES', 120, 465);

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
    ctx.fillText('🛰️ Resolução HD • Atualização a cada 10 min', width / 2, 1555);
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
    ctx.fillText('Alertas Meteorológicos & Boletim', 120, 420);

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
    ctx.fillText('⚠️ Alerta de Tempestade Severa', 150, 560);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('Rajadas de vento de até 65 km/h e precipitação intensa', 150, 610);
    ctx.fillText('previstas para as próximas 3 horas.', 150, 650);

    // Alert Banner 2 (Qualidade do ar)
    ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 750, width - 220, 200, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#eab308';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('💨 Qualidade do Ar: Moderada (AQI 54)', 150, 820);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 24px sans-serif';
    ctx.fillText('Condições favoráveis para atividades ao ar livre.', 150, 875);

    // WhatsApp Sharing Box
    ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(110, 990, width - 220, 620, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText('📱 Boletim Instantâneo para WhatsApp', 150, 1070);

    ctx.fillStyle = '#ffffff';
    ctx.font = '500 26px sans-serif';
    ctx.fillText('Gere e compartilhe com 1 clique previsões', 150, 1140);
    ctx.fillText('formatadas com emojis para grupos e contatos.', 150, 1190);

    // Fake share button
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect(150, 1420, width - 300, 90, 24);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Compartilhar Previsão no WhatsApp', width / 2, 1475);
    ctx.restore();
  }

  const buffer = canvas.toBuffer('image/png');
  fs.writeFileSync(outputPath, buffer);
  console.log(`Generated Screenshot: ${outputPath}`);
}

const publicDir = path.join(__dirname, '..', 'public');
generatePhoneScreenshot(path.join(publicDir, 'screenshot-1.png'), 'Previsão Hiperlocal & 24 Horas', 'TEMPO REAL', '25°C', 'Ensolarado com Nuvens', ['#0369a1', '#075985'], 'main');
generatePhoneScreenshot(path.join(publicDir, 'screenshot-2.png'), 'Radar Doppler & Chuva ao Vivo', 'RADAR AO VIVO', '22°C', 'Chuva Moderada', ['#1e293b', '#0f172a'], 'radar');
generatePhoneScreenshot(path.join(publicDir, 'screenshot-3.png'), 'Satélite Orbital de Alta Definição', 'SATÉLITE HD', '26°C', 'Nuvens Espparsas', ['#0c4a6e', '#0369a1'], 'satellite');
generatePhoneScreenshot(path.join(publicDir, 'screenshot-4.png'), 'Alertas & Boletim WhatsApp', 'ALERTAS PRO', '24°C', 'Atenção Tempestade', ['#334155', '#1e293b'], 'alerts');

// Also update base64 in src/lib/iconData.ts
const iconBase64 = fs.readFileSync('public/icon-512.png').toString('base64');
const featureGraphicBase64 = fs.readFileSync('public/feature-graphic.png').toString('base64');
const ss1Base64 = fs.readFileSync('public/screenshot-1.png').toString('base64');
const ss2Base64 = fs.readFileSync('public/screenshot-2.png').toString('base64');
const ss3Base64 = fs.readFileSync('public/screenshot-3.png').toString('base64');
const ss4Base64 = fs.readFileSync('public/screenshot-4.png').toString('base64');
const scienceBitLogoBase64 = fs.existsSync('public/sciencebit-logo.png') 
  ? fs.readFileSync('public/sciencebit-logo.png').toString('base64') 
  : '';
const scienceBitLogoWhiteBase64 = fs.existsSync('public/sciencebit-logo-white.png') 
  ? fs.readFileSync('public/sciencebit-logo-white.png').toString('base64') 
  : '';

const content = `export const ICON_512_BASE64 = "data:image/png;base64,${iconBase64}";
export const FEATURE_GRAPHIC_BASE64 = "data:image/png;base64,${featureGraphicBase64}";
export const SCREENSHOT_1_BASE64 = "data:image/png;base64,${ss1Base64}";
export const SCREENSHOT_2_BASE64 = "data:image/png;base64,${ss2Base64}";
export const SCREENSHOT_3_BASE64 = "data:image/png;base64,${ss3Base64}";
export const SCREENSHOT_4_BASE64 = "data:image/png;base64,${ss4Base64}";
export const SCIENCEBIT_LOGO_BASE64 = "data:image/png;base64,${scienceBitLogoBase64}";
export const SCIENCEBIT_LOGO_WHITE_BASE64 = "data:image/png;base64,${scienceBitLogoWhiteBase64}";
`;

const libDir = path.join(__dirname, '..', 'src', 'lib');
if (!fs.existsSync(libDir)) {
  fs.mkdirSync(libDir, { recursive: true });
}
fs.writeFileSync(path.join(libDir, 'iconData.ts'), content);
console.log('Updated src/lib/iconData.ts with all 4 screenshots!');
