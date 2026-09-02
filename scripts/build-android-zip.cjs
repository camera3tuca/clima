const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

async function createAndroidZip() {
  const zip = new JSZip();

  function addDirectoryToZip(dirPath, zipFolder) {
    const items = fs.readdirSync(dirPath);
    for (const item of items) {
      const fullPath = path.join(dirPath, item);
      const stat = fs.statSync(fullPath);

      // Skip gradle cache or build output
      if (item === '.gradle' || item === 'build' || item === '.idea') {
        continue;
      }

      if (stat.isDirectory()) {
        const subFolder = zipFolder.folder(item);
        addDirectoryToZip(fullPath, subFolder);
      } else {
        const fileData = fs.readFileSync(fullPath);
        zipFolder.file(item, fileData);
      }
    }
  }

  const androidDir = path.join(__dirname, '..', 'android');
  const capacitorConfig = path.join(__dirname, '..', 'capacitor.config.ts');
  const packageJson = path.join(__dirname, '..', 'package.json');

  if (fs.existsSync(androidDir)) {
    const androidFolder = zip.folder('android');
    addDirectoryToZip(androidDir, androidFolder);
  }

  if (fs.existsSync(capacitorConfig)) {
    zip.file('capacitor.config.ts', fs.readFileSync(capacitorConfig));
  }

  if (fs.existsSync(packageJson)) {
    zip.file('package.json', fs.readFileSync(packageJson));
  }

  const outputDir = path.join(__dirname, '..', 'public');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const content = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 9 }
  });

  const outputPath = path.join(outputDir, 'clima-radar-pro-android-studio.zip');
  fs.writeFileSync(outputPath, content);
  console.log(`Android Studio Project ZIP created successfully: ${(content.length / 1024 / 1024).toFixed(2)} MB`);
}

createAndroidZip().catch(console.error);
