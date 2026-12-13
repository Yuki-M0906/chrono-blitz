// SoundEngine integration. Headless Chrome with actual Web Audio nodes, no system playback.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||path.join(require('node:os').homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe'),args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling']});
try{
const page=await b.newPage({viewport:{width:1440,height:900}});page.setDefaultTimeout(180000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const report=await page.evaluate(async()=>{
  await Promise.all([BeltArt.ready,FighterSprites.ready,StageArt.ready]);
  const ok=(pass,label)=>{if(!pass)throw Error(label);};
  const wait=n=>new Promise(r=>setTimeout(r,n));
  game.awaitStart=false;input.keys={};input.just={};sound.init();await sound.ctx.resume();await fighterVoice.ready;
  game.openHub();game.startStreet(3,7);
  const s=game.street,x=s.eclipse,voice=fighterVoice,ctx=sound.ctx;
  const clips=Array.from(voice.buffers.keys()).filter(k=>k.startsWith('sun-'));
  ok(clips.length===19&&!voice.errors.length,'clips loaded '+clips.length);
  const extra=Array.from(voice.buffers.keys()).filter(k=>k.startsWith('rq-'));
  ok(extra.length===17,'requiem clips '+extra.length);clips.push(...extra);
  const calls=[];
  for(const key of clips){
    const buf=voice.buffers.get(key),a=buf.getChannelData(0);
    ok(buf.duration>.25&&a.some(v=>Math.abs(v)>.1),'signal '+key);
    if(key.startsWith('rq-'))Requiem.say(key.slice(3));else LastAct.speak(key.slice(4));
    ok(voice.channels.get(1)?.key===key,'voice dispatch '+key);calls.push(key);
  }
  voice.stopAll();
  x.change('gallery');ensureBGM();
  ok(sound.currentTrack===-1&&s.currentTrack()===-1&&!sound.timer,'hallway silence');
  const rms={};
  for(const n of [0,1,3,4,5,2]){
    x.musicAt(n);
    const tap=ctx.createAnalyser();tap.fftSize=4096;
    sound.musicBus.connect(tap);
    const data=new Float32Array(tap.fftSize);
    let best=0;
    for(let j=0;j<8;j++){
      await wait(95);tap.getFloatTimeDomainData(data);
      best=Math.max(best,Math.sqrt(data.reduce((v,x)=>v+x*x,0)/data.length));
    }
    rms[sound.currentTrack]=+best.toFixed(4);
    ok(sound.currentTrack===400+n&&best>.0001&&sound.step>1,'music '+n+' '+best);
    sound.musicBus.disconnect(tap);tap.disconnect();
  }
  x.musicAt(-1);ensureBGM();
  ok(sound.currentTrack===-1&&!sound.timer,'final silence');
  await ctx.close();
  return {clips:calls.length,total:voice.buffers.size,rms};
});
if(errors.length)throw Error(errors.join('\n'));
console.log('PASS SUNRISE audio',report);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
