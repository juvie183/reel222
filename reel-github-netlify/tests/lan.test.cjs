const test = require('node:test');
const assert = require('node:assert/strict');
const {addresses,privateIPv4}=require('../scripts/start-tv.cjs');
test('private LAN IPs recognized',()=>{for(const ip of ['192.168.1.8','10.0.0.1','172.16.2.1','172.31.0.9']) assert.equal(privateIPv4(ip),true);for(const ip of ['127.0.0.1','8.8.8.8','172.32.0.1','192.168.999.1','::1']) assert.equal(privateIPv4(ip),false);});
test('launcher excludes loopback and public interfaces',()=>{assert.deepEqual(addresses({WiFi:[{family:'IPv4',internal:false,address:'192.168.1.8'}],Loop:[{family:'IPv4',internal:true,address:'127.0.0.1'}],Public:[{family:4,internal:false,address:'8.8.8.8'}]}),[{name:'WiFi',ip:'192.168.1.8'}]);});
test('diagnostic page does not require Next client code or an external host',()=>{const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../public/tv-check.html'),'utf8');assert.match(html,/SUCCESS: Your TV can reach/);assert.match(html,/href="\/"/);assert.doesNotMatch(html,/https?:\/\/|_next\//);});
