// Build www/ from src/selah-template.html + the word banks, and stage kjv.json + PWA assets.
// Run: npm run build:web   (then `npx cap sync` to push into the native projects)
//
// The template is Artifact-style (content only — its <title>/<style> sit at the top of <body>,
// exactly as the claude.ai Artifact host expects). For the standalone / home-screen web app we
// wrap that same content in a real HTML document with a proper <head> (viewport + PWA tags) and
// register a service worker — WITHOUT touching the template, so the Artifact source stays identical.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const tpl = fs.readFileSync(path.join(root, 'src/selah-template.html'), 'utf8');
const themes = fs.readFileSync(path.join(root, 'src/selah-themes.json'), 'utf8');
const attrs = fs.readFileSync(path.join(root, 'src/selah-attrs.json'), 'utf8');

// function replacers so a stray `$` in the data is never treated as a replacement token
const inner = tpl.replace('__THEMES__', () => themes).replace('__ATTRS__', () => attrs);

if (inner.indexOf('__THEMES__') !== -1 || inner.indexOf('__ATTRS__') !== -1) {
  throw new Error('Placeholder still present after replace — check src/selah-template.html');
}

const HEAD = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no">
<title>Selah</title>
<meta name="description" content="A quiet place to meet God in His Word.">
<meta name="theme-color" content="#0a0b12">
<link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="Selah">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
</head>
<body>`;

// Service worker registration — WEB ONLY (skipped inside the Capacitor native app).
const SW_REGISTER = `
<script>
(function(){try{
  var native=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
  if(!native&&'serviceWorker' in navigator){
    window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
  }
}catch(e){}})();
</script>`;

const doc = HEAD + '\n' + inner + '\n' + SW_REGISTER + '\n</body>\n</html>\n';

fs.mkdirSync(path.join(root, 'www'), { recursive: true });
fs.writeFileSync(path.join(root, 'www/index.html'), doc);
fs.copyFileSync(path.join(root, 'src/kjv.json'), path.join(root, 'www/kjv.json'));

// Copy PWA static assets (manifest, service worker, icons) into www/
const pwaDir = path.join(root, 'src/pwa');
const pwaFiles = fs.readdirSync(pwaDir);
for (const f of pwaFiles) {
  fs.copyFileSync(path.join(pwaDir, f), path.join(root, 'www', f));
}

console.log('built www/index.html (' + doc.length + ' bytes) + kjv.json + ' + pwaFiles.length + ' PWA assets (' + pwaFiles.join(', ') + ')');
