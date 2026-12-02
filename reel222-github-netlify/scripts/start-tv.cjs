'use strict';
const { networkInterfaces } = require('node:os');
const { spawn } = require('node:child_process');
const { existsSync } = require('node:fs');
const { join } = require('node:path');
const root = join(__dirname, '..');
function privateIPv4(ip) {
  if (typeof ip !== 'string' || !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip)) return false;
  const a = ip.split('.').map(Number);
  return a.length === 4 && a.every(n => Number.isInteger(n) && n >= 0 && n <= 255) && (a[0] === 10 || (a[0] === 172 && a[1] >= 16 && a[1] <= 31) || (a[0] === 192 && a[1] === 168));
}
function addresses(interfaces = networkInterfaces()) {
  return Object.entries(interfaces).flatMap(([name, list]) => (list || []).filter(x => !x.internal && (x.family === 'IPv4' || x.family === 4) && privateIPv4(x.address)).map(x => ({ name, ip: x.address })));
}
function launch() {
  const mode = process.argv.includes('--dev') ? 'dev' : 'start';
  const ips = addresses();
  if (mode === 'start' && !existsSync(join(root, '.next', 'BUILD_ID'))) { console.error('No production build. Run npm run build first, or npm run tv:dev.'); process.exitCode = 1; return; }
  let next;
  try { next = require.resolve('next/dist/bin/next', { paths: [root] }); } catch { console.error('Next.js is not installed. Run npm install first.'); process.exitCode = 1; return; }
  console.log('\nREEL — home network mode\nKeep this window open. On your TV, enter one of these addresses after Next reports Ready:\n');
  for (const {name,ip} of ips) console.log(`  ${name}: http://${ip}:3000\n  Connection test: http://${ip}:3000/tv-check.html`);
  if (!ips.length) console.log('No private IPv4 address detected. Check Wi-Fi/Ethernet and your computer network settings.');
  console.log('\nChoose your Wi-Fi/Ethernet adapter, not VPN or virtual adapters. Allow Node.js on private networks only. Do not forward port 3000 to the internet.\n');
  const child = spawn(process.execPath, [next, mode, '--hostname', '0.0.0.0', '--port', '3000'], { cwd: root, stdio:'inherit', env:{...process.env, REEL_DEV_LAN_HOSTS:ips.map(x=>x.ip).join(',')} });
  child.on('error', e => { console.error('Could not start REEL:', e.message); process.exitCode = 1; });
  child.on('exit', code => { process.exitCode = code ?? 1; });
  for (const sig of ['SIGINT','SIGTERM']) process.once(sig, () => { child.kill(sig); });
}
if (require.main === module) launch();
module.exports = { addresses, privateIPv4 };
