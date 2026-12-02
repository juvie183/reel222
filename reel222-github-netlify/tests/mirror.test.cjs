const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const {browserCommand,url}=require('../scripts/start-mirror.cjs');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('mirror launch uses loopback and requests big-screen mode',()=>{assert.equal(url,'http://localhost:3000/?bigscreen=1');assert.match(read('scripts/start-mirror.cjs'),/--hostname', HOST/);});
test('launcher passes fixed URL as a separate argument on each OS',()=>{for(const os of ['win32','darwin','linux'])assert.equal(browserCommand(os)[1].at(-1),url);});
test('TV guide and display mode are connected to the layout',()=>{assert.match(read('app/layout.tsx'),/<BigScreen\s*\/>/);assert.match(read('components/BigScreen.tsx'),/href="\/big-screen"/);assert.match(read('app/big-screen/page.tsx'),/Duplicate/);assert.match(read('app/globals.css'),/body\[data-big-screen=true\]/);});
test('Windows launcher installs dependencies and calls mirror script',()=>{assert.match(read('START-REEL-MIRROR.bat'),/npm install/);assert.match(read('START-REEL-MIRROR.bat'),/npm run mirror/);});
