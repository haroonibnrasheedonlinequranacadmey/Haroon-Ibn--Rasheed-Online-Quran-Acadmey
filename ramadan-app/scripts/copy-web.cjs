const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'www');
const files = ['index.html','ramadan-world.js','ramadan-world-plus.js','ramadan-world.css','app.css','reminders.js','push.js','native-notifications.bundle.js','account.js','supabase-config.js','ramadan-icon.svg','manifest.webmanifest','sw.js'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of files) {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) throw new Error('Required app file is missing: ' + file);
  fs.copyFileSync(source, path.join(out, file));
}
const assets = path.join(root, 'assets');
if (fs.existsSync(assets)) fs.cpSync(assets, path.join(out, 'assets'), { recursive: true });
console.log('Prepared Android web assets in www/');
