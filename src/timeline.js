const number = n => Number.isFinite(n) && n >= 0 && n <= 86400;
function clean(text, limit = 32) {
  if (typeof text !== 'string' || !text.trim() || text.length > limit ||
      /[{}\\\x00-\x1f]/.test(text)) throw Error('Invalid or oversized text: max ' + limit);
  return text.trim();
}

function interval(item, duration, previous) {
  if (!number(item.start) || !number(item.end) || item.end > duration ||
      item.end - item.start < 0.01999 || item.start < previous)
    throw Error('Times must be ordered, non-overlapping and inside the timeline');
}

function seconds(stamp) {
  const m = /^(\d{2}):([0-5]\d):([0-5]\d)[,.](\d{3})$/.exec(stamp);
  if (!m) throw Error('Invalid SRT timestamp');
  return +m[1]*3600 + +m[2]*60 + +m[3] + +m[4]/1000;
}

export function parseSrt(input) {
  if (!input.trim()) return [];
  return input.trim().replace(/\r\n?/g,'\n').split(/\n[ \t]*\n/).map(block => {
    const [id, timing, ...lines] = block.split('\n');
    if (!/^\d+$/.test(id) || !timing || !lines.length || lines.length > 2)
      throw Error('Expected numbered SRT cues with one or two lines');
    const times = timing.trim().split(/\s+-->\s+/);
    if (times.length !== 2) throw Error('Invalid SRT time range');
    return {start:seconds(times[0]), end:seconds(times[1]), lines:lines.map(s=>clean(s,36))};
  });
}

export function clock(s) {
  const ticks = Math.round(s*100);
  const pad = n => String(n).padStart(2,'0');
  return Math.floor(ticks/360000)+':'+pad(Math.floor(ticks/6000)%60)+':'+
    pad(Math.floor(ticks/100)%60)+'.'+pad(ticks%100);
}

const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
ScaledBorderAndShadow: yes
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Main,Arial,60,&H00FFFFFF,&H00FFFFFF,&H000E0B07,&H80000000,-1,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;

export function compile(story, cues = [], video = false) {
  const {duration, scenes} = story;
  if (!number(duration) || duration < 1 || !Array.isArray(scenes) || !scenes.length)
    throw Error('Expected duration in seconds and at least one scene');
  const events = [header];
  const white='F8FAFF', mint='66F2CA', gold='FFD158';
  const color = hex => '\\c&H'+hex.slice(4)+hex.slice(2,4)+hex.slice(0,2)+'&';
  function layer(range, text, tags, z=1) {
    events.push('Dialogue: '+z+','+clock(range.start)+','+clock(range.end)+
      ',Main,,0,0,0,,{'+tags+'}'+text);
  }
  function rect(range,x,y,w,h,c,extra='') {
    layer(range,'m 0 0 l '+w+' 0 '+w+' '+h+' 0 '+h+' 0 0',
      '\\pos('+x+','+y+')\\p1'+color(c)+extra,0);
  }
  function title(range,y,size,c,value,delay=0) {
    const text=clean(value);
    const fit=Math.min(size,Math.floor(1450/text.length));
    layer(range,text,'\\move(80,'+(y+36)+',80,'+y+','+delay+','+(delay+330)+')'+
      '\\fs'+fit+color(c)+'\\fad(120,100)');
  }
  const all={start:0,end:duration};
  if (video) rect(all,0,0,1080,630,'071527','\\alpha&H30&');
  rect(all,80,215,60,10,mint);
  layer(all,clean(story.brand,24),'\\pos(165,195)\\fs45\\fsp3'+color(white));
  let last=0;
  for (const scene of scenes) {
    interval(scene,duration,last);
    last=scene.end;
    if (scene.end-scene.start<1) throw Error('Scenes must last at least one second');
    title(scene,video?270:370,43,gold,scene.label);
    title(scene,video?335:475,video?110:149,white,scene.title);
    title(scene,video?450:620,video?110:149,mint,scene.accent,80);
    if (scene.values !== undefined) {
      const a=scene.values;
      if (!Array.isArray(a) || a.length!==3 || !a.every(n=>Number.isInteger(n)&&n>=0&&n<=9999))
        throw Error('Provide three integer values from 0 to 9999');
      const max=Math.max(1,...a);
      if (video) rect(scene,45,955,930,315,'071527','\\alpha&H28&');
      a.forEach((v,i)=>{
        const y=(video?1000:930)+i*(video?90:115);
        const d=90*i;
        rect(scene,80,y,665,42,'213C50');
        if(v) rect(scene,80,y,Math.round(665*v/max)||1,42,[mint,gold,white][i],
          '\\fscx0\\t('+d+','+(d+570)+',0.65,\\fscx100)');
        layer(scene,String(v),'\\an9\\pos(915,'+(y-12)+')\\fs64'+color(white));
      });
    }
  }
  last=0;
  for (const cue of cues) {
    interval(cue,duration,last);
    last=cue.end;
    const lines=cue.lines.map(s=>clean(s,36));
    const size=Math.min(62,Math.floor(1490/Math.max(...lines.map(s=>s.length))));
    layer(cue,lines.join('\\N'),'\\an2\\pos(520,1440)\\bord5\\fs'+size+'\\fad(50,50)',2);
  }
  return events.join('\n')+'\n';
}
