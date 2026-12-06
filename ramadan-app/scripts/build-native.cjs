const esbuild = require('esbuild');
const path = require('path');
esbuild.build({
  entryPoints: [path.resolve(__dirname, '..', 'native-notifications-entry.js')],
  bundle: true,
  platform: 'browser',
  format: 'iife',
  target: ['es2020'],
  outfile: path.resolve(__dirname, '..', 'native-notifications.bundle.js')
}).catch(() => process.exit(1));
