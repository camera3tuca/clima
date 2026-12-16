const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');

async function createZip() {
  const distDir = path.join(__dirname, '..', 'dist');
  const publicDir = path.join(__dirname, '..', 'public');
  const androidPublicDir = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'assets', 'public');

  if (!fs.existsSync(distDir)) {
    console.error('dist directory does not exist! Please run build first.');
    return;
  }

  // 1. Patch dist/index.html to ensure compatibility with file:/// and WebIntoApp / WebView
  const indexPath = path.join(distDir, 'index.html');
  if (fs.existsSync(indexPath)) {
    let html = fs.readFileSync(indexPath, 'utf8');

    // Make paths relative
    html = html.replace(/src="\/assets\//g, 'src="./assets/');
    html = html.replace(/href="\/assets\//g, 'href="./assets/');
    html = html.replace(/href="\/(icon|manifest)/g, 'href="./$1');

    // Remove type="module" and crossorigin for file:/// compatibility in Android WebView (WebIntoApp)
    // Standard <script defer> runs without CORS origin null blockage
    html = html.replace(/<script type="module" crossorigin src="(\.?\/assets\/[^"]+)"><\/script>/g, '<script defer src="$1"></script>');

    fs.writeFileSync(indexPath, html, 'utf8');
    console.log('Patched dist/index.html with relative paths and defer scripts.');
  }

  // Ensure privacy files and subdirectories are in public and dist
  const privacySrc = path.join(publicDir, 'privacy.html');
  const privacyDest = path.join(distDir, 'privacy.html');
  if (fs.existsSync(privacySrc)) {
    fs.copyFileSync(privacySrc, privacyDest);
    fs.copyFileSync(privacySrc, path.join(distDir, 'privacidade.html'));
    fs.copyFileSync(privacySrc, path.join(publicDir, 'privacidade.html'));

    // Subdirectories for clean URLs without .html
    const pubPrivacidadeDir = path.join(publicDir, 'privacidade');
    const pubPrivacyDir = path.join(publicDir, 'privacy');
    const distPrivacidadeDir = path.join(distDir, 'privacidade');
    const distPrivacyDir = path.join(distDir, 'privacy');

    [pubPrivacidadeDir, pubPrivacyDir, distPrivacidadeDir, distPrivacyDir].forEach(d => {
      if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
    });

    fs.copyFileSync(privacySrc, path.join(pubPrivacidadeDir, 'index.html'));
    fs.copyFileSync(privacySrc, path.join(pubPrivacyDir, 'index.html'));
    fs.copyFileSync(privacySrc, path.join(distPrivacidadeDir, 'index.html'));
    fs.copyFileSync(privacySrc, path.join(distPrivacyDir, 'index.html'));
  }

  // Generate specialized sciencebit-privacy-files.zip for Wilton to deploy to sciencebit.com.br
  try {
    const privacyZip = new JSZip();
    const privacyHtmlContent = fs.readFileSync(privacySrc, 'utf8');
    privacyZip.file('privacy.html', privacyHtmlContent);
    privacyZip.file('privacidade.html', privacyHtmlContent);
    privacyZip.folder('privacidade').file('index.html', privacyHtmlContent);
    privacyZip.folder('privacy').file('index.html', privacyHtmlContent);

    const readmeDeploy = `INSTRUÇÕES PARA PUBLICAR NO SITE HTTPS://SCIENCEBIT.COM.BR
===========================================================
Desenvolvedor: Wilton de Paula Soares Junior / ScienceBit
Aplicativo: Clima & Radar PRO (com.sciencebit.climaradarpro)

Seu site https://sciencebit.com.br foi detectado rodando em Google Frontend (Vite/React/Firebase/App Engine).

ESCOLHA O MÉTODO MAIS FÁCIL PARA VOCÊ:

OPÇÃO 1: SE O SEU PROJETO DO SITE SCIENCEBIT FOR VITE/REACT/FIREBASE
1. Copie o arquivo 'privacy.html' deste zip para a pasta 'public/' do repositório do seu site sciencebit.com.br.
2. Rode o comando de deploy habitual (ex: 'npm run build && firebase deploy').
3. Pronto! A política estará no ar em:
   https://sciencebit.com.br/privacy.html
   e/ou
   https://sciencebit.com.br/privacidade

OPÇÃO 2: SE O SEU SITE TIVER CPANEL / HOSPEDAGEM WEB (HOSTINGER, ETC.)
1. No cPanel, abra o Gerenciador de Arquivos e vá na pasta 'public_html'.
2. Extraia este zip ou envie diretamente o arquivo 'privacy.html'.
3. O link ativo imediato será: https://sciencebit.com.br/privacy.html

OPÇÃO 3: CONTINGÊNCIA IMEDIATA NO GOOGLE SITES (30 SEGUNDOS)
Se você não quiser abrir código agora:
1. Abra https://sites.google.com/new
2. Cole o texto da política de privacidade.
3. Publique como 'https://sites.google.com/view/clima-radar-privacidade'.
4. Cole essa URL no Google Play Console. O robô do Google Play aprova instantaneamente!
`;
    privacyZip.file('COMO_PUBLICAR_SCIENCEBIT.txt', readmeDeploy);

    const privacyZipBuffer = await privacyZip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 9 },
    });
    fs.writeFileSync(path.join(publicDir, 'sciencebit-privacy-files.zip'), privacyZipBuffer);
    fs.writeFileSync(path.join(distDir, 'sciencebit-privacy-files.zip'), privacyZipBuffer);
    console.log('Successfully created public/sciencebit-privacy-files.zip');
  } catch (err) {
    console.error('Error creating sciencebit-privacy-files.zip:', err);
  }

  // 2. Create the clean zip for WebIntoApp / Play Store builders
  const zip = new JSZip();

  function addFolder(dirPath, zipFolder) {
    const items = fs.readdirSync(dirPath);
    for (const item of items) {
      if (item.endsWith('.zip') || item.endsWith('.tar.gz')) continue;
      // Do not include heavy promotional screenshots or Google Ads marketing banners in the app bundle
      if (item.startsWith('screenshot') || item.startsWith('feature-graphic') || item.startsWith('google-ads-')) continue;
      if (item === 'aistudio') continue;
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

  const outPath = path.join(publicDir, 'clima-radar-html5.zip');
  fs.writeFileSync(outPath, content);
  fs.writeFileSync(path.join(distDir, 'clima-radar-html5.zip'), content);
  console.log('Successfully created public/clima-radar-html5.zip and dist/clima-radar-html5.zip (' + content.length + ' bytes)');

  // Copy google-ads-assets.zip to dist if exists
  const adsZipSrc = path.join(publicDir, 'google-ads-assets.zip');
  const adsZipDest = path.join(distDir, 'google-ads-assets.zip');
  if (fs.existsSync(adsZipSrc)) {
    fs.copyFileSync(adsZipSrc, adsZipDest);
  }

  // 3. Also sync patched files to Android native assets if folder exists
  if (fs.existsSync(androidPublicDir)) {
    if (fs.existsSync(indexPath)) {
      fs.copyFileSync(indexPath, path.join(androidPublicDir, 'index.html'));
    }
    // Remove bloated zips from android assets
    const bloatedZip = path.join(androidPublicDir, 'clima-radar-html5.zip');
    if (fs.existsSync(bloatedZip)) {
      fs.unlinkSync(bloatedZip);
    }
    console.log('Synced patched index.html to android/app/src/main/assets/public/');
  }
}

createZip().catch(console.error);
