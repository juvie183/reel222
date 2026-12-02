'use strict';
const { spawn } = require('node:child_process');
const http = require('node:http');
const net = require('node:net');
const { join } = require('node:path');
const root = join(__dirname, '..');
const HOST = '127.0.0.1';
const PORT = 3000;
const url = `http://localhost:${PORT}/?bigscreen=1`;
function portFree() {
  return new Promise(resolve => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(PORT, HOST, () => server.close(() => resolve(true)));
  });
}
function ready() {
  return new Promise(resolve => {
    const req = http.get(`http://${HOST}:${PORT}/tv-check.html`, { timeout: 1500 }, res => {
      let text = ''; res.setEncoding('utf8'); res.on('data', chunk => { if (text.length < 20000) text += chunk; });
      res.on('end', () => resolve(res.statusCode === 200 && text.includes('SUCCESS: Your TV can reach')));
      res.on('error', () => resolve(false));
    });
    req.on('timeout', () => req.destroy()); req.on('error', () => resolve(false));
  });
}
function browserCommand(platform = process.platform) {
  if (platform === 'win32') return ['rundll32.exe', ['url.dll,FileProtocolHandler', url]];
  if (platform === 'darwin') return ['open', [url]];
  return ['xdg-open', [url]];
}
async function launch() {
  let next;
  try { next = require.resolve('next/dist/bin/next', { paths: [root] }); } catch { console.error('Run npm install first.'); process.exitCode = 1; return; }
  if (!(await portFree())) { console.error('Port 3000 is already occupied. Close the old REEL terminal and try again.'); process.exitCode = 1; return; }
  console.log(`\nREEL — Screen mirroring mode\nOpen ${url}\nOn Windows press Win+K, choose your LG TV, then Win+P > Duplicate.\nIf wireless display is unavailable, use HDMI.\nKeep this terminal open. REEL listens on this computer only.\n`);
  const child = spawn(process.execPath, [next, 'dev', '--hostname', HOST, '--port', String(PORT)], { cwd: root, stdio: 'inherit' });
  let stopped = false;
  child.on('error', e => { stopped = true; console.error(e.message); process.exitCode = 1; });
  child.on('exit', code => { stopped = true; process.exitCode = code ?? 1; });
  for (const sig of ['SIGINT','SIGTERM']) process.once(sig, () => { stopped = true; child.kill(sig); });
  for (let i = 0; i < 120 && !stopped; i++) {
    if (await ready() && !stopped) {
      const [command,args] = browserCommand();
      const browser = spawn(command,args,{stdio:'ignore', detached:true});
      browser.on('error', () => console.log(`Open manually: ${url}`)); browser.unref();
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  if (!stopped) console.log(`Browser was not opened automatically. After Next reports Ready, open ${url}`);
}
if (require.main === module) launch().catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { browserCommand, url };
