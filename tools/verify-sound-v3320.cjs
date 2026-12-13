// v3.32.0 sound checks (D1, D2 of the v3.29.0 audit). Runs with a real, running audio context (muted output).
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--autoplay-policy=no-user-gesture-required']});
try{
const out=path.resolve('verification/sound-v3320');fs.mkdirSync(out,{recursive:true});
const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
await p.evaluate(async()=>{await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);});
await p.mouse.click(640,360);await p.keyboard.press('Enter');await p.waitForTimeout(800);
const report=await p.evaluate(async()=>{
  window.requestAnimationFrame=()=>0; // the game is stepped by hand from here on
  await new Promise(r=>setTimeout(r,80));
  if(sound.ctx.state!=='running')await sound.ctx.resume();
  await fighterVoice.ready;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const step=(n,keys={},just={})=>{const s=game.street;for(let i=0;i<n;i++){input.keys=keys;input.just=i===0?just:{};s.update();}};
  const fresh=(hero,stage)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const room=(s,area)=>{s.area=area;s.wave=0;s.enemies=[];s.props=[];s.items=[];s.locked=true;s.wait=-1e9;s.metroEvent=null;s.bossIntro=0;
    s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;};
  check(sound.ctx.state==='running'&&MetroSound.ready(),'audio context is running',sound.ctx.state);
  sound.playBGM=()=>{};try{sound.stopBGM&&sound.stopBGM();}catch(e){}
  const listen=(node,ms)=>{const an=sound.ctx.createAnalyser();an.fftSize=2048;node.connect(an);const buf=new Float32Array(2048);
    return (async()=>{let peak=0;const end=performance.now()+ms;while(performance.now()<end){an.getFloatTimeDomainData(buf);for(const v of buf)peak=Math.max(peak,Math.abs(v));await wait(15);}node.disconnect(an);return peak;})();};

  // ---- D1: KO screams of ordinary enemies
  fighterVoice.debug=true;
  const cries=()=>fighterVoice.history.filter(h=>h.cry);
  const quiet=async()=>{fighterVoice.stopAll();fighterVoice.history.length=0;await wait(80);};
  const ko=s=>{const e=s.spawnEnemy('punk',s.player.x+200,550);e.hp=1;e.invuln=0;s.hurt(e,50,1,true);return e;};
  { const s=fresh(1,0);room(s,0);await quiet();
    const peak=listen(fighterVoice.gain,500);ko(s);ko(s);ko(s);
    const h=cries();check(h.length===3&&fighterVoice.cries.size===3,'D1 three enemies down together: three screams',{played:h.length,sounding:fighterVoice.cries.size});
    check(new Set(h.map(x=>x.key)).size===3,'D1 three different clips',h.map(x=>x.key));
    const gaps=[h[1].time-h[0].time,h[2].time-h[1].time];check(gaps.every(g=>g>=.049&&g<=.06),'D1 screams that begin together are spread 0.05 s apart',gaps);
    ko(s);check(cries().length===3&&fighterVoice.cries.size===3,'D1 a fourth scream is dropped, the three keep sounding');
    check(await peak>.02,'D1 the screams are audible on the voice bus');
    const bossId=s.stage.boss;check(fighterVoice.play(bossId,'intro',1,150),'D1 a boss line starts on the enemy channel');
    await wait(60);check(fighterVoice.cries.size>0&&fighterVoice.channels.has(1),'D1 the boss line does not cut the screams',{cries:fighterVoice.cries.size});
    fighterVoice.stopAll();await wait(60);check(fighterVoice.cries.size===0,'D1 stopAll silences the screams too'); }
  { const s=fresh(1,0);room(s,0);await quiet();
    ko(s);await wait(300);const first=[...fighterVoice.cries][0];ko(s);
    check(cries().length===2,'D1 a second KO 0.3 s later is heard (it used to be silent for 0.8 s)',cries().length);
    const long=fighterVoice.buffers.get(cries()[0].key).duration>.45;
    check(!long||fighterVoice.cries.has(first),'D1 the first scream is not cut by the second');
    await quiet();const a=fighterVoice.playCry('mook_m',4,0),b2=fighterVoice.playCry('mook_m',4,0);
    check(a==='mook_m-ko0'&&b2==='mook_m-ko1','D1 the same clip is not started twice in a row',[a,b2]);
    await quiet();const f=[0,1,2,3].map(()=>fighterVoice.playCry('mook_f',3,0));
    check(f.slice(0,3).every(Boolean)&&new Set(f.slice(0,3)).size===3&&f[3]===false,'D1 female screams: three clips, then the pool is full',f);
    await quiet();const heroLine=fighterVoice.play(s.player.data.id,'light0',0,30);fighterVoice.playCry('mook_m',4,0);await wait(40);
    check(heroLine&&fighterVoice.channels.has(0)&&fighterVoice.cries.size===1,'D1 the hero keeps talking over a scream');await quiet(); }

  // ---- D2: pause during a subway event
  const names=()=>MetroSound.log.slice();
  const pauseResume=async s=>{game.togglePause();const paused=MetroSound.active.size;await wait(120);const mark=MetroSound.log.length;game.togglePause();return {paused,replayed:MetroSound.log.slice(mark),sounding:MetroSound.active.size};};
  { const s=fresh(1,3);room(s,2);s.locked=false;s.beginMetroEvent('stop');const e=s.metroEvent;step(e.brakeAt+40);
    check(MetroSound.active.size>0,'D2 emergency brake is sounding');
    const peak=listen(sound.seGain,600);const r=await pauseResume(s);
    check(r.paused===0,'D2 pause silences the event sounds');
    check(r.replayed.includes('screech')&&r.replayed.includes('rumble')&&r.sounding>0,'D2 brake screech and rumble return after the pause',r);
    check(await peak>.02,'D2 they are audible on the sound-effect bus');
    step(e.stopAt-e.f+5);await wait(60);const r2=await pauseResume(s);check(r2.replayed.length===0,'D2 nothing is replayed once the train has stopped',r2.replayed); }
  { const s=fresh(1,3);room(s,0);s.locked=false;s.beginMetroEvent('arrival');const e=s.metroEvent;
    step(e.enter+100);let r=await pauseResume(s);check(r.replayed.join()==='rumble,screech','D2 arrival: rumble and brakes return',r.replayed);
    step(e.openAt-e.f+5);r=await pauseResume(s);check(r.replayed.length===0,'D2 arrival: silence while the train stands',r.replayed);
    step(e.departAt-e.f+12);r=await pauseResume(s);check(r.replayed.join()==='motor,rumble','D2 departure: motor and rumble return',r.replayed);
    step(e.cut-e.f-8);r=await pauseResume(s);check(r.replayed.length===0,'D2 no replay for a sound with a few frames left',r.replayed); }
  { const s=fresh(1,0);room(s,0);const r=await pauseResume(s);check(r.replayed.length===0&&s.resumeMetroSound().length===0,'D2 nothing to replay outside the events'); }
  MetroSound.stopAll();fighterVoice.stopAll();
  return {version:STREET.version,checks};
});
assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
