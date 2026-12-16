const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

async function packageGoogleAdsZip() {
  const zip = new JSZip();
  const publicDir = path.join(__dirname, '..', 'public');

  const landscapePath = path.join(publicDir, 'google-ads-landscape-1200x628.png');
  const squarePath = path.join(publicDir, 'google-ads-square-1200x1200.png');
  const portraitPath = path.join(publicDir, 'screenshot-1.png');
  const iconPath = path.join(publicDir, 'icon-512.png');

  if (fs.existsSync(landscapePath)) {
    zip.file('1_google_ads_paisagem_1200x628.png', fs.readFileSync(landscapePath));
  }
  if (fs.existsSync(squarePath)) {
    zip.file('2_google_ads_quadrado_1200x1200.png', fs.readFileSync(squarePath));
  }
  if (fs.existsSync(portraitPath)) {
    zip.file('3_google_ads_retrato_1080x1920.png', fs.readFileSync(portraitPath));
  }
  if (fs.existsSync(iconPath)) {
    zip.file('4_icone_app_512x512.png', fs.readFileSync(iconPath));
  }

  // Text file with copy-paste headlines and descriptions
  const textContent = `=====================================================
GOOGLE ADS - RECURSOS PARA CAMPANHA DE APPS (UAC)
App: Clima & Radar PRO (Weather & Radar PRO)
Desenvolvedor: ScienceBit
=====================================================

--- TÍTULOS EM PORTUGUÊS (Máx. 30 caracteres cada) ---
1. Clima e Radar em Tempo Real [28 caracteres]
2. Previsão do Tempo Exata [23 caracteres]
3. Radar de Chuva ao Vivo [22 caracteres]
4. Vai Chover Hoje? Veja Já [24 caracteres]
5. Alertas de Tempestade HD [24 caracteres]

--- DESCRIÇÕES EM PORTUGUÊS (Máx. 90 caracteres cada) ---
1. Veja previsão do tempo precisa, radar de chuva ao vivo e alertas de tempestade. Baixe grátis! [89 caracteres]
2. Acompanhe nuvens de chuva em tempo real com radar Doppler e gráficos de temperatura 24h. [88 caracteres]
3. Previsão hiperlocal para sua cidade: sensação térmica, vento, índice UV e alertas ao vivo. [89 caracteres]
4. Não seja pego pela chuva! Radar meteorológico HD em tempo real e boletim para WhatsApp. [87 caracteres]
5. Informações meteorológicas confiáveis para planejar o seu dia com total segurança. Instale! [90 caracteres]

--- HEADLINES IN ENGLISH (Max. 30 chars each) ---
1. Weather & Radar Live Doppler [28 chars]
2. Accurate Weather Forecast [25 chars]
3. Live Rain Radar & Alerts [24 chars]
4. Hyperlocal Weather Today [24 chars]
5. Storm Tracker & Rain Map [24 chars]

--- DESCRIPTIONS IN ENGLISH (Max. 90 chars each) ---
1. Get pinpoint accurate forecasts, live Doppler rain radar, and storm alerts. Download now! [89 chars]
2. Track rain and storms in real time with interactive HD Doppler radar maps and 24h graphs. [89 chars]
3. Hyperlocal weather for your city: real-time temperature, wind, UV index & severe alerts. [88 chars]
4. Never get caught in the rain! Live weather radar and shareable bulletins for your family. [89 chars]
5. Accurate forecasts, live Doppler radar, and storm alerts to plan your day. Install now! [87 chars]

--- IMAGENS INCLUSAS NESTE PACOTE ---
- 1_google_ads_paisagem_1200x628.png (Proporção 1.91:1 - Horizontal / Paisagem)
- 2_google_ads_quadrado_1200x1200.png (Proporção 1:1 - Quadrado)
- 3_google_ads_retrato_1080x1920.png (Proporção 9:16 - Retrato / Stories)
- 4_icone_app_512x512.png (Ícone 512x512 em alta definição)
`;

  zip.file('titulos_e_descricoes_google_ads.txt', textContent);

  const content = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const outZip = path.join(publicDir, 'google-ads-assets.zip');
  fs.writeFileSync(outZip, content);
  console.log(`Generated google-ads-assets.zip: ${(content.length / 1024).toFixed(1)} KB`);

  // Also copy to dist if dist exists
  const distDir = path.join(__dirname, '..', 'dist');
  if (fs.existsSync(distDir)) {
    fs.copyFileSync(outZip, path.join(distDir, 'google-ads-assets.zip'));
  }
}

packageGoogleAdsZip();
