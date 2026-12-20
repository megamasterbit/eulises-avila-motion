#!/usr/bin/env node
import {spawnSync} from 'node:child_process';
import {existsSync,copyFileSync,constants} from 'node:fs';
import {readFileSync, writeFileSync, mkdtempSync, rmSync, rmdirSync, realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join,extname} from 'node:path';
import {compile,parseSrt} from '../src/timeline.js';

const usage='eulises-avila-motion STORY.json OUTPUT.mp4 [--srt captions.srt] [--video clip.mp4]';
function main(args) {
  if (args.length===1 && args[0]==='--help') return console.log(usage);
  const [storyFile,output,...rest]=args;
  if (!output || extname(output).toLowerCase()!=='.mp4') throw Error(usage);
  if (existsSync(output)) throw Error('Output already exists. Choose a new path.');
  const paths=new Map();
  for (let i=0;i<rest.length;i+=2) {
    if (!['--video','--srt'].includes(rest[i]) || paths.has(rest[i]) || !rest[i+1])
      throw Error(usage);
    paths.set(rest[i],realpathSync(rest[i+1]));
  }
  const story=JSON.parse(readFileSync(storyFile,'utf8').replace(/^\uFEFF/,''));
  const cues=paths.has('--srt')?parseSrt(readFileSync(paths.get('--srt'),'utf8')):[];
  const video=paths.get('--video');
  const script=compile(story,cues,Boolean(video));
  const dir=mkdtempSync(join(tmpdir(),'eulises-avila-motion-'));
  try {
    writeFileSync(join(dir,'motion.ass'),script);
    const input=video?['-i',video]:['-f','lavfi','-i','color=c=0x081627:s=1080x1920:r=30'];
    const result=spawnSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-n',
      ...input,'-map','0:v:0','-map','0:a:0?','-map_metadata','-1','-map_chapters','-1',
      '-t',String(story.duration),'-vf',
      'fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,ass=motion.ass',
      '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',
      '-c:a','aac','-b:a','192k','-movflags','+faststart','result.mp4'],
      {stdio:'inherit',cwd:dir});
    if(result.error) throw result.error;
    if(result.status!==0) throw Error('FFmpeg render failed. Check the input and choose a new output path.');
    copyFileSync(join(dir,'result.mp4'),resolve(output),constants.COPYFILE_EXCL);
    console.log('Rendered '+output);
  } finally {
    rmSync(join(dir,'result.mp4'),{force:true});
    rmSync(join(dir,'motion.ass'),{force:true});
    // Only remove the empty temporary directory created for this job.
    rmdirSync(dir);
  }
}
try { main(process.argv.slice(2)); }
catch(e) {console.error(e.message); process.exitCode=1;}
