import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,rmdirSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('render a local clip, retain audio and protect existing output',()=>{
  const dir=mkdtempSync(join(tmpdir(),'motion test '));
  const input=join(dir,'clip.mp4'),output=join(dir,'demo.mp4');
  try {
    execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','color=c=blue:s=320x240:r=30',
      '-f','lavfi','-i','sine=frequency=440','-t','1','-c:v','libx264','-c:a','aac',input]);
    const run=()=>execFileSync(process.execPath,['bin/motion.js','examples/story.json',
      output,'--srt','examples/demo.srt','--video',input],{stdio:'pipe'});
    run();
    const {streams}=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',output]));
    assert.deepEqual(streams.map(s=>s.codec_name),['h264','aac']);
    assert.deepEqual([streams[0].width,streams[0].height,streams[0].r_frame_rate],[1080,1920,'30/1']);
    const before=readFileSync(output);
    assert.throws(run);
    assert.deepEqual(readFileSync(output),before);
  } finally {
    for(const path of [input,output]) rmSync(path,{force:true});
    rmdirSync(dir);
  }
});
