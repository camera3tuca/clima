const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

async function createZip() {
  const zip = new JSZip();
  const distDir = path.join(__dirname, '..', 'dist');

  function addFolder(dirPath, zipFolder) {
    const items = fs.readdirSync(dirPath);
    for (const item of items) {
      if (item.endsWith('.zip') || item.endsWith('.tar.gz')) continue;
      // Do not include Play Store promotional screenshots and feature graphics in the app runtime zip
      if (item.startsWith('screenshot') || item.startsWith('feature-graphic')) continue;
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        const subFolder = zipFolder.folder(item);
        addFolder(fullPath, subFolder);
      } else {
        zipFolder.file(item, fs.readFileSync(fullPath));
      }
    }
  }

  addFolder(distDir, zip);

  const content = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 },
  });

  const outPath = path.join(__dirname, '..', 'public', 'clima-radar-html5.zip');
  fs.writeFileSync(outPath, content);
  console.log('Successfully created public/clima-radar-html5.zip (' + content.length + ' bytes)');
}

createZip().catch(console.error);
