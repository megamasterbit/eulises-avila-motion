import test from 'node:test';
import assert from 'node:assert/strict';
import {clock,parseSrt,compile} from '../src/timeline.js';

const scene={start:0,end:2,label:'DEMO',title:'One',accent:'Two',values:[0,2,4]};
const story={brand:'Example',duration:2,scenes:[scene]};
const srt='1\r\n00:00:00,150 --> 00:00:01,900\r\n¡Hola!\r\n¿Qué tal?';

test('centiseconds roll over without invalid timestamps',()=>{
  assert.equal(clock(59.999),'0:01:00.00');
  assert.equal(clock(3661.02),'1:01:01.02');
});
test('Spanish captions with BOM, Windows newlines and two lines',()=>{
  const cues=parseSrt('\ufeff'+srt);
  assert.equal(cues[0].start,0.15);
  assert.ok(compile(story,cues).includes('¡Hola!\\N¿Qué tal?'));
});
test('bad times and subtitle overrides are rejected',()=>{
  for (const value of ['00:66:00,000','invalid']) assert.throws(()=>parseSrt(srt.replace('00:00:00,150',value)));
  assert.throws(()=>parseSrt(srt.replace('¡Hola!','{\\pos(0,0)}')));
  assert.throws(()=>compile(story,parseSrt(srt+'\n\n'+srt)));
});
test('reject invalid scenes before rendering',()=>{
  for(const patch of [{end:5},{start:-1},{values:[1,2]},{values:[1,2,-1]},{title:'bad\nline'}])
    assert.throws(()=>compile({...story,scenes:[{...scene,...patch}]}));
  assert.throws(()=>compile({...story,scenes:[scene,scene]}));
});
test('data bars are optional and support zero',()=>{
  assert.ok(!compile({...story,scenes:[{...scene,values:[0,0,0]}]}).includes('NaN'));
  assert.ok(!compile({...story,scenes:[{...scene,values:undefined}]}).includes('fscx'));
});
