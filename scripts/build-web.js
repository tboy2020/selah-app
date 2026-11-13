// Build www/index.html from src/selah-template.html + the word banks, and stage kjv.json.
// Run: npm run build:web   (then `npx cap sync` to push into the native projects)
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

const tpl = fs.readFileSync(path.join(root, 'src/selah-template.html'), 'utf8');
const themes = fs.readFileSync(path.join(root, 'src/selah-themes.json'), 'utf8');
const attrs = fs.readFileSync(path.join(root, 'src/selah-attrs.json'), 'utf8');

// function replacers so a stray `$` in the data is never treated as a replacement token
const html = tpl.replace('__THEMES__', () => themes).replace('__ATTRS__', () => attrs);

if (html.indexOf('__THEMES__') !== -1 || html.indexOf('__ATTRS__') !== -1) {
  throw new Error('Placeholder still present after replace — check src/selah-template.html');
}

fs.mkdirSync(path.join(root, 'www'), { recursive: true });
fs.writeFileSync(path.join(root, 'www/index.html'), html);
fs.copyFileSync(path.join(root, 'src/kjv.json'), path.join(root, 'www/kjv.json'));

console.log('built www/index.html (' + html.length + ' bytes) + staged kjv.json');
