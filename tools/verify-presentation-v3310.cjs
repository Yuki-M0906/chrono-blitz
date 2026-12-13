// v3.31.0 presentation checks (C1-C9 of the v3.29.0 audit), with screenshots in verification/presentation-v3310/.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/presentation-v3310');fs.mkdirSync(out,{recursive:true});
const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;game.awaitStart=false;
  window.T={
    step(n,keys={},just={}){const s=game.street;for(let i=0;i<n;i++){input.keys=keys;input.just=i===0?just:{};s.update();}},
    fresh(hero,stage){input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;},
    room(s,area){s.area=area;s.wave=0;s.enemies=[];s.props=[];s.items=[];s.locked=true;s.wait=-1e9;s.metroEvent=null;s.bossIntro=0;
      s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;},
    dash(){T.step(1,{KeyD:1},{KeyD:1});T.step(1);T.step(1,{KeyD:1},{KeyD:1});T.step(8,{KeyD:1});},
    // The hero alone on a transparent canvas, feet at (260,420).
    body(actor){const cv=document.createElement('canvas');cv.width=520;cv.height=480;const c=cv.getContext('2d',{willReadFrequently:true});
      const x=actor.x,y=actor.y;actor.x=260;actor.y=420;actor.render(c);actor.x=x;actor.y=y;return c.getImageData(0,0,520,480).data;},
    opaque(d){let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>170)n++;return n;},
    same(a,b){for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true;}
  };});
const shot=async name=>{await p.evaluate(()=>game.draw());await p.locator('#gameCanvas').screenshot({path:path.join(out,name+'.png')});};
const checks=[];
const run=async(name,fn)=>{const r=await p.evaluate(fn);for(const [ok,label,detail] of r){if(!ok)throw Error(label+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(label);}};

// C1 — the briefing stays six seconds and can be skipped.
await run('C1',()=>{const r=[];input.keys={};input.just={};game.startStreet(1,0);const s=game.street;
  r.push([s.intro===STREET.introFrames&&STREET.introFrames>=330,'C1 briefing lasts about six seconds',s.intro]);
  T.step(10);T.step(1,{},{Enter:1});r.push([s.intro>300,'C1 no skip in the first frames',s.intro]);
  T.step(20);T.step(1,{},{Space:1});T.step(2);r.push([s.intro<=0,'C1 Enter / Space skips the briefing',s.intro]);
  game.startStreet(1,0);T.step(STREET.introFrames+2);r.push([game.street.intro<=0&&game.street.tick>0,'C1 briefing ends by itself']);
  game.startStreet(1,0);T.step(60);return r;});
await shot('c1-briefing');

// C2 — a boss entrance can be skipped after one second.
await run('C2',()=>{const r=[];for(const stage of [0,2]){const s=T.fresh(1,stage);T.room(s,4);s.spawnWave();const total=s.bossIntro;
    r.push([total>60,'C2 boss entrance runs (stage '+(stage+1)+')',total]);
    T.step(30);T.step(1,{},{Enter:1});r.push([s.bossIntro>0,'C2 no skip in the first second (stage '+(stage+1)+')']);
    T.step(40);T.step(1,{},{Enter:1});r.push([s.bossIntro===0&&s.bossIntroAge===0,'C2 Enter skips the entrance (stage '+(stage+1)+')',s.bossIntro]);
    const tick=s.tick;T.step(5);r.push([s.tick>tick,'C2 the fight starts at once (stage '+(stage+1)+')']); }
  const s=T.fresh(1,0);T.room(s,4);s.spawnWave();const total=s.bossIntro;T.step(total-1,{KeyJ:1},{KeyJ:1});
  r.push([s.bossIntro===1,'C2 the attack button does not skip']);T.step(70);return r;});
await p.evaluate(()=>{const s=T.fresh(1,0);T.room(s,4);s.spawnWave();T.step(80);});
await shot('c2-boss-skip-hint');

// C3 — the radio line no longer covers the front lane.
await run('C3',()=>{const r=[];const s=T.fresh(1,0);T.room(s,1);const c=document.getElementById('gameCanvas').getContext('2d');
  const band=(y,h)=>{game.draw();return c.getImageData(0,y,1280,h).data;};
  const lane0=band(540,100),top0=band(206,32);s.triggerStoryRadio(1);s.storyBanner.age=40;const lane1=band(540,100),top1=band(206,32);
  r.push([!!s.storyBanner,'C3 radio line shown']);r.push([T.same(lane0,lane1),'C3 front lane is not covered']);r.push([!T.same(top0,top1),'C3 line is drawn above the heads']);return r;});
await shot('c3-radio');

// C4 — later waves walk in from outside the picture.
await run('C4',()=>{const r=[];const s=T.fresh(1,0);T.room(s,0);s.player.invuln=1e6;s.wave=1;s.wait=0;s.spawnWave();
  const es=s.enemies.slice();r.push([es.length>0&&es.every(e=>e.entering&&(e.x<s.camera||e.x>s.camera+1280)),'C4 second wave starts outside the picture',es.map(e=>Math.round(e.x-s.camera))]);
  window.__c4=es;T.step(18);return r;});
await shot('c4-walking-in');
await run('C4b',()=>{const r=[];const s=game.street,es=window.__c4;let acted=false;
  for(let i=0;i<150;i++){s.player.invuln=1e6;T.step(1);if(es.some(e=>e.entering&&e.state!=='WALK_F'&&e.state!=='IDLE'))acted=true;}
  r.push([!acted,'C4 no attack while walking in']);
  r.push([es.every(e=>!e.entering&&e.x>=s.camera+40&&e.x<=s.camera+1280),'C4 everyone arrives inside the picture',es.map(e=>Math.round(e.x-s.camera))]);
  const t=T.fresh(1,0);T.room(t,0);t.wave=1;t.spawnWave();const e=t.enemies[0];t.hurt(e,10,1,true);T.step(2);
  r.push([!e.entering&&e.state==='HIT_AIR','C4 a hit ends the walk-in',e.state]);
  const u=T.fresh(1,0);T.room(u,0);u.spawnWave();r.push([u.enemies.every(e=>!e.entering),'C4 the first wave is placed as before']);
  const v=T.fresh(1,0);T.room(v,4);v.spawnWave();r.push([v.enemies.filter(e=>e.kind==='boss').every(e=>!e.entering),'C4 bosses keep their entrance']);return r;});

// C5 — the dive flame is behind the hero.
await run('C5',()=>{const r=[];const s=T.fresh(1,0);T.room(s,0);const pl=s.player;
  T.dash();T.step(1,{KeyD:1,KeyK:1},{KeyK:1});T.step(12,{KeyD:1});T.step(1,{KeyJ:1},{KeyJ:1});T.step(4);
  r.push([!!pl.diveKick,'C5 dive kick in flight']);
  pl.invuln=0;pl.flashTimer=0;const lit=T.body(pl);pl.drawDiveFlame=()=>{};const plain=T.body(pl);delete pl.drawDiveFlame; // v3.48.0: same pose, flame off
  // Where the plain body is solid, the flame must change almost nothing (it is behind). The foot glow is excluded.
  let n=0,diff=0;for(let y=0;y<480;y++)for(let x=0;x<520;x++){const i=(y*520+x)*4;if(plain[i+3]<250)continue;if(Math.hypot(x-(260+pl.facing*60),y-(420-pl.z-46))<56)continue;n++;diff+=Math.abs(lit[i]-plain[i])+Math.abs(lit[i+1]-plain[i+1])+Math.abs(lit[i+2]-plain[i+2]);}
  r.push([n>3000&&diff/n<6,'C5 flame does not cover the body',{pixels:n,mean:diff/n}]);
  const seen=d=>{let k=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)k++;return k;};r.push([seen(lit)>seen(plain)+1500,'C5 flame is still there, behind',[seen(lit),seen(plain)]]);
  const before=s.particles.length;T.step(2);r.push([s.particles.length-before<=3,'C5 half the sparks',s.particles.length-before]);return r;});
await shot('c5-dive');

// C6 — gauges for EX, burst and dive kick; next 1UP beside the score.
await run('C6',()=>{const r=[];const s=T.fresh(1,0);T.room(s,0);const pl=s.player,g=()=>s.hudGauges().map(x=>x.left<=0);
  r.push([g().every(Boolean),'C6 all three gauges ready at the start']);
  T.step(1,{KeyU:1},{KeyU:1});r.push([g().join()==='false,true,true','C6 EX gauge empties after the EX move',g()]);T.step(100);
  T.step(1,{KeyL:1},{KeyL:1});r.push([g().join()==='true,false,true','C6 burst gauge empties after the burst',g()]);T.step(90);
  pl.hp=s.burstCost();r.push([g()[1]===false,'C6 burst gauge is dark without the life to pay']);pl.hp=pl.maxHp;
  T.dash();T.step(1,{KeyD:1,KeyK:1},{KeyK:1});T.step(12,{KeyD:1});T.step(1,{KeyJ:1},{KeyJ:1});for(let i=0;i<120&&(pl.z>0||!STREET.ready(pl));i++)T.step(1);
  r.push([g().join()==='true,true,false','C6 dive gauge empties after the dive kick',g()]);T.step(STREET.dive.cooldown);r.push([g()[2],'C6 dive gauge refills']);
  T.dash();T.step(1,{KeyD:1,KeyK:1},{KeyK:1});T.step(12,{KeyD:1});T.step(1,{KeyJ:1},{KeyJ:1});for(let i=0;i<120&&(pl.z>0||!STREET.ready(pl));i++)T.step(1);pl.exCooldown=50;T.step(8);return r;});
await shot('c6-gauges');

// C7 — weapon pictures.
await run('C7',()=>{const r=[];
  // Ayame's attack figure against her armed idle: now in line with the other five.
  const ratio=hero=>{const s=T.fresh(hero,0);T.room(s,0);const pl=s.player;s.equipWeapon({type:'katana'});T.step(2);const idle=T.opaque(T.body(pl));
    T.step(1,{KeyJ:1},{KeyJ:1});T.step(2);return T.opaque(T.body(pl))/idle;};
  const all=[0,1,2,3,4,5].map(ratio);r.push([all[4]>=1.15&&all[4]<=1.6,'C7 AYAME attack figure is no longer smaller than her idle',all.map(x=>+x.toFixed(2))]);
  // No floating weapon where there is no weapon art.
  for(const state of ['HOLD','SP_1','CROUCH','BURST']){const s=T.fresh(0,0);T.room(s,0);const pl=s.player;pl.pose(state);pl.f=6;
    const bare=T.body(pl);pl.weapon=5;pl.weaponType='katana';const armed=T.body(pl);r.push([T.same(bare,armed),'C7 no second weapon over '+state]);}
  // Armed walk: three cells, one full stride in the time of the eight unarmed cells.
  const s=T.fresh(1,0);T.room(s,0);const pl=s.player;s.equipWeapon({type:'pipe'});pl.state='WALK_F';pl.walkBack=false;
  const at=g=>{pl.gait=g;return T.body(pl);},hold=BeltArt.strideHold;
  // v3.35.0 A hero with a holdwalk sheet (eight armed cells) changes cell every hold, like the unarmed walk.
  const eight=BeltArt.weaponWalkSheets.has(pl.data.id),span=eight?1:2;
  r.push([T.same(at(0),at(hold*span-1))&&!T.same(at(0),at(hold*span)),'C7 armed walk: each cell lasts '+(eight?'one hold (eight cells)':'two holds')]);
  r.push([T.same(at(0),at(hold*8))&&(eight?!T.same(at(hold*2),at(hold*6)):T.same(at(hold*2),at(hold*6))),'C7 armed walk: the cycle is as long as the unarmed stride']);return r;});
await p.evaluate(()=>{const s=T.fresh(4,0);T.room(s,0);s.equipWeapon({type:'katana'});s.popups=[];const e=s.spawnEnemy('punk',s.player.x+120,550);e.cooldown=1e9;e.hp=e.maxHp=1e6;T.step(2);T.step(1,{KeyJ:1},{KeyJ:1});T.step(7);});
await shot('c7-ayame-attack');

// C8 — the hero is marked.
await run('C8',()=>{const r=[];const s=T.fresh(1,0);T.room(s,0);const pl=s.player,c=document.getElementById('gameCanvas').getContext('2d');
  const tag=()=>{game.draw();return c.getImageData(Math.round(pl.x-s.camera)-16,Math.round(pl.y)-245,32,20).data;};
  r.push([s.playerMarked(),'C8 hero is marked in play']);const on=tag();const f=s.playerMarked;s.playerMarked=()=>false;const off=tag();s.playerMarked=f;
  r.push([!T.same(on,off),'C8 1P tag is drawn above the head']);
  pl.hp=0;s.kill(pl);r.push([!s.playerMarked(),'C8 no mark on a fallen hero']);
  const t=T.fresh(1,0);t.spawnWave&&0;t.intro=0;t.enemies.forEach((e,i)=>{e.x=t.player.x+(i%2?70:-70)+i*12;e.y=t.player.y+(i%3-1)*26;e.cooldown=1e9;});T.step(2);return r;});
await shot('c8-crowd');

// C9 — Celine's Rose Eclair is rose, not fire.
await run('C9',()=>{const r=[];const s=T.fresh(5,0);T.room(s,0);const pl=s.player;r.push([pl.data.id==='celine','C9 hero is Celine']);
  const e=s.spawnEnemy('punk',pl.x+130,550);e.cooldown=1e9;e.hp=e.maxHp=1e6;T.step(1,{KeyU:1},{KeyU:1});
  r.push([!!pl.attack&&pl.attack.rose,'C9 Rose Eclair marked as rose']);T.step(8);
  r.push([e.hp<e.maxHp&&!(e.burnTicks>0),'C9 no fire on the enemy it hits',{lost:e.maxHp-e.hp,burn:e.burnTicks}]);
  const lit=T.body(pl);let red=0,orange=0;for(let i=0;i<lit.length;i+=4){if(lit[i+3]<60)continue;const R=lit[i],G=lit[i+1],B=lit[i+2];if(R>200&&B>G+25)red++;if(R>200&&G>B+60&&G<200)orange++;}
  r.push([red>400&&red>orange*3,'C9 the effect is rose-coloured',{rose:red,orange}]);
  const v=T.fresh(1,0);T.room(v,0);const q=v.spawnEnemy('punk',v.player.x+130,550);q.hp=q.maxHp=1e6;q.cooldown=1e9;T.dash();T.step(1,{KeyD:1,KeyJ:1},{KeyJ:1});T.step(14,{KeyD:1});
  r.push([q.burnTicks>0,'C9 the flame dash of the others still burns']);
  const s2=T.fresh(5,0);T.room(s2,0);const e2=s2.spawnEnemy('punk',s2.player.x+150,550);e2.cooldown=1e9;e2.hp=e2.maxHp=1e6;s2.popups=[];T.step(1,{KeyU:1},{KeyU:1});T.step(6);s2.popups=[];return r;});
await shot('c9-rose');

assert.deepEqual(errors,[]);
const version=await p.evaluate(()=>STREET.version);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({version,checks},null,2));
console.log({version,checks:checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
