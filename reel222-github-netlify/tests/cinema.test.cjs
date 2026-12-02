const {test}=require('node:test'); const assert=require('node:assert/strict');const {voiceCommand,parseCaptions,recapContext}=require('./compiled/lib/cinema.js');
test('exact English voice commands',()=>{assert.equal(voiceCommand('Continue!'),'play');assert.equal(voiceCommand('REEL pause'),'pause');assert.equal(voiceCommand('unmute'),'unmute');assert.equal(voiceCommand('skip forward'),'forward');assert.equal(voiceCommand('do not continue'),null);assert.equal(voiceCommand('constructor'),null);});
const srt='1\n00:00:01,000 --> 00:00:03,000\nHello there.\n\n2\n00:00:04,000 --> 00:00:08,000\nFuture secret.';
test('SRT future dialogue excluded even mid cue',()=>{const cues=parseCaptions(srt);assert.equal(cues.length,2);assert.match(recapContext(cues,5,''),/Hello/);assert.doesNotMatch(recapContext(cues,5,''),/Future secret/);});
test('VTT timestamps and markup',()=>{const cues=parseCaptions('WEBVTT\n\n00:01.000 --> 00:03.500 align:start\n<i>Hi</i>\n\nNOTE internal\n00:04.000 --> 00:05.000\nIgnore');assert.deepEqual(cues,[{start:1,end:3.5,text:'Hi'}]);});
test('notes fallback and context length cap',()=>{assert.equal(recapContext([],0,'Saved note'),'Saved note');assert.equal(recapContext([],0,'x'.repeat(4000)).length,2600);});
test('invalid timestamps rejected',()=>assert.deepEqual(parseCaptions('1\n00:03.000 --> 00:01.000\nNo'),[]));

test('NOVA voice actions match exact phrases',()=>{assert.equal(voiceCommand('NOVA'),'nova');assert.equal(voiceCommand('REEL show cast'),'cast');assert.equal(voiceCommand('skip intro'),'intro');assert.equal(voiceCommand('do not skip intro'),null);});
