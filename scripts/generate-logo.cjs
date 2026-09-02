const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

function createLogoSvg(theme = 'light') {
  const textColor = theme === 'white' ? '#FFFFFF' : '#0F172A';
  const blueColor = '#0062FF';
  const subtextColor = theme === 'white' ? '#E2E8F0' : '#1E293B';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200" width="600" height="200" fill="none">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@700;800;900&amp;display=swap');
      .title-science {
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-weight: 900;
        font-size: 72px;
        fill: ${textColor};
        letter-spacing: -1px;
      }
      .title-bit {
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-weight: 900;
        font-size: 72px;
        fill: ${blueColor};
        letter-spacing: -1px;
      }
      .subtitle {
        font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        font-weight: 800;
        font-size: 20px;
        letter-spacing: 8px;
        fill: ${subtextColor};
      }
    </style>
  </defs>

  <!-- Group centered -->
  <g transform="translate(300, 85)" text-anchor="middle">
    <!-- ScienceBit Text -->
    <text y="0">
      <tspan class="title-science">Science</tspan><tspan class="title-bit">Bit</tspan>
    </text>

    <!-- Subtitle: — COMPUTER — -->
    <!-- Left Blue Line -->
    <line x1="-165" y1="42" x2="-95" y2="42" stroke="${blueColor}" stroke-width="4.5" stroke-linecap="round" />
    
    <!-- COMPUTER text -->
    <text x="4" y="49" class="subtitle">COMPUTER</text>

    <!-- Right Blue Line -->
    <line x1="105" y1="42" x2="175" y2="42" stroke="${blueColor}" stroke-width="4.5" stroke-linecap="round" />
  </g>
</svg>`;
}

async function run() {
  const publicDir = path.join(__dirname, '..', 'public');
  
  // 1. Generate SVGs
  const svgLight = createLogoSvg('light');
  const svgWhite = createLogoSvg('white');

  fs.writeFileSync(path.join(publicDir, 'sciencebit-logo.svg'), svgLight);
  fs.writeFileSync(path.join(publicDir, 'sciencebit-logo-white.svg'), svgWhite);
  console.log('SVGs created successfully.');

  // 2. Generate Transparent PNGs using sharp
  await sharp(Buffer.from(svgLight))
    .resize(1200, 400)
    .png({ quality: 100 })
    .toFile(path.join(publicDir, 'sciencebit-logo.png'));

  await sharp(Buffer.from(svgWhite))
    .resize(1200, 400)
    .png({ quality: 100 })
    .toFile(path.join(publicDir, 'sciencebit-logo-white.png'));

  console.log('PNGs created with real transparent background.');
}

run().catch(console.error);
