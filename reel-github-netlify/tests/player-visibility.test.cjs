const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const component = fs.readFileSync(path.join(__dirname,'../components/MediaPlayer.tsx'),'utf8');
test('old direct-only preference cannot hide configured external sources',()=>{
  assert.doesNotMatch(component,/directOnly|reel\.player\.clean-mode\.v2/);
  assert.match(component,/\.\.\.sources\]\.filter\(s => !hidden\.includes\(s\.id\)\)/);
  assert.match(component,/visible\.map\(/);
});
test('external playback and trailers retain the sandbox',()=>{
  const frames = component.match(/<iframe\b[^>]*>/g) || [];
  assert.equal(frames.length,2);
  assert.ok(frames.every(frame=>frame.includes('sandbox={PLAYER_SANDBOX}')));
});
test('manual restore, local video and NOVA remain present',()=>{
  assert.match(component,/onClick=\{restoreSources\}/);
  assert.match(component,/openLocalVideo\(/);
  assert.match(component,/<CinemaIntelligence\b/);
  assert.match(component,/const availableTrailer = trailer;/);
});
