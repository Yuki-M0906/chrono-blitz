// v3.38.1: the boss overhaul of v3.37.0, the subway overhaul of v3.38.0 and the audit fixes of v3.38.1.
//   A  [BOSS-289] [METRO-292]  the new pictures are loaded and cut up
//   P  [BOSS-290]              boss entrance banner, phase 2 (once, frozen, reinforcements), background blend
//   M  [BOSS-291] [BOSS-296]   order of the boss moves; a move that cannot reach the hero gives up its turn
//   S  [BOSS-295]              a super-move banner stops the fight until it is gone
//   H  [BOSS-291]              every new hazard: hits where it should, once, and can be avoided
//   C  [BOSS-297]              craters: capped, none in stage 3, acid green in stage 5
//   T  [BOSS-291]              the twins' second phase and their super move
//   V  [PERF-298]              stage 5: phase 2, storm colours made once, no canvas filter per frame
//   R  [METRO-293] [METRO-294] subway: boards, three cars, banners, cab effects, the parked train
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/climax-v3380');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const report=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;fighterVoice.playCry=()=>false;game.awaitStart=false;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const step=(n)=>{const s=game.street;for(let i=0;i<n;i++){input.keys={};input.just={};s.update();}};
  const fresh=(hero,stage=0)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const room=(s,area=4)=>{s.area=area;s.wave=0;s.enemies=[];s.items=[];s.props=[];s.locked=true;s.wait=-1e9;s.metroEvent=null;s.bossIntro=0;
    s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;};
  const turn=(s,e)=>{e.pose('IDLE');e.cooldown=0;s.bossSuperFreeze=0;s.bossCutIn=null;s.enemyAI(e);return e.plan;};

  // A — pictures
  for(const id of ['v3370-bg-p2-0','v3370-bg-p2-1','v3370-bg-p2-2','v3370-bg-p2-3','v3370-bg-p2-4','v3370-boss-fx','v3370-boss-cutins','v3380-train-midcar','v3380-metro-signage','v3380-metro-cutins'])
    check(BeltArt.images.get(id)?.naturalWidth>0,'A1 picture decoded '+id);
  check([0,1,2,3].every(i=>BeltArt.bossP2Boards.get(i)?.width>=1280),'A2 four phase-2 arena boards');
  check(BeltArt.bossFx3370.length===6&&BeltArt.bossFx3370.every(r=>r.w>40&&r.h>20),'A3 six boss effect cells',BeltArt.bossFx3370.length);
  check(BeltArt.metroMidFrames.length===2&&BeltArt.metroSignage.length===4,'A4 two subway cars and four signage cells');
  check(BeltArt.errors.length===0,'A5 no load errors',BeltArt.errors);

  // P — entrance banner and phase 2, stages 1, 2 and 4
  const ORDER={0:['mortar','charge','quake','slam'],1:['breath','meteors','slam','geyser','charge'],3:['crescent','slam','thunder','charge']};
  const SUPER={0:'super_voss',1:'super_maw',3:'super_oswald'};
  for(const st of [0,1,3]){
    let s=fresh(0,st);room(s);s.wait=0;s.spawnWave();
    check(s.bossIntro>0&&s.bossCutIn&&s.bossCutIn.stage===st,'P1 entrance banner, stage '+(st+1));
    s.bossIntroAge=STREET.bossIntroSkip+1;input.just={Enter:true};s.update();input.just={};
    check(s.bossIntro===0&&s.bossCutIn===null,'P2 skipping the entrance removes the banner, stage '+(st+1));
    s=fresh(0,st);room(s);const pl=s.player,boss=s.spawnEnemy('boss',pl.x+150,550);boss.cooldown=0;
    check(s.bossPhase===1&&s.bossPhaseBlend===0,'P3 starts in phase 1, stage '+(st+1));
    // M — order of the moves at close range, in the boss's lane
    const seen=[];for(let i=0;i<ORDER[st].length;i++)seen.push(turn(s,boss));
    check(seen.join()===ORDER[st].join(),'M1 phase-1 order, stage '+(st+1),seen);
    boss.bossTurn=0;boss.x=pl.x+500;const far=[];for(let i=0;i<8;i++)far.push(turn(s,boss));
    check(!far.includes('slam')&&far.length===8,'M2 no slam from 500 px away, stage '+(st+1),far);
    boss.bossTurn=0;boss.x=pl.x+150;boss.y=pl.y-100;const off=[];for(let i=0;i<8;i++)off.push(turn(s,boss));
    check(!off.some(m=>['slam','charge','breath'].includes(m)),'M3 no slam, charge or breath from two lanes away, stage '+(st+1),off);
    check(s.bossPlanReaches('slam',230,0)&&!s.bossPlanReaches('slam',231,0)&&s.bossPlanReaches('charge',600,65)&&!s.bossPlanReaches('charge',600,66)&&s.bossPlanReaches('mortar',900,300),'M4 reach rule limits');
    // phase 2
    boss.y=pl.y;boss.pose('IDLE');boss.cooldown=0;boss.hp=Math.round(boss.maxHp*.5);const before=s.alive().length,timer=s.timer;
    s.enemyAI(boss);
    check(s.bossPhase===2&&boss.enraged&&s.bossPhaseAnim===48,'P4 phase 2 begins under 55 %, stage '+(st+1),[s.bossPhase,s.bossPhaseAnim]);
    check(s.alive().length===before+2,'P5 two reinforcements, stage '+(st+1));
    check(s.bossCutIn&&s.bossCutIn.maxAge===48&&boss.invuln>=48,'P6 banner lasts exactly as long as the freeze; the boss cannot be hit, stage '+(st+1));
    const f0=boss.f,x0=pl.x;step(47);
    check(boss.f===f0&&s.timer===timer&&s.bossPhaseAnim===1,'P7 the fight and the clock stand still during the transformation, stage '+(st+1),[boss.f-f0,timer-s.timer]);
    step(1);check(s.bossPhaseAnim===0&&s.bossCutIn===null,'P8 banner gone when the fight resumes, stage '+(st+1));
    step(40);check(s.bossPhaseBlend===1,'P9 background fully blended, stage '+(st+1),s.bossPhaseBlend);
    const n=s.alive().length;boss.pose('IDLE');boss.cooldown=1e9;s.enemyAI(boss);check(s.bossPhase===2&&s.alive().length===n,'P10 phase 2 happens once, stage '+(st+1));
    // S — super move: the banner freezes the fight
    s.enemies=[boss];boss.bossTurn=0;boss.x=pl.x+200;boss.y=pl.y;pl.hp=pl.maxHp;pl.invuln=0;pl.pose('IDLE');const plan=turn(s,boss);
    check(plan===SUPER[st]&&boss.state==='WINDUP','S1 phase 2 opens with the super move, stage '+(st+1),plan);
    check(s.bossSuperFreeze===STREET.bossSuperFreeze&&s.bossCutIn&&s.bossCutIn.maxAge===STREET.bossSuperFreeze,'S2 banner and freeze have the same length, stage '+(st+1));
    const bf=boss.f,t2=s.timer;step(STREET.bossSuperFreeze-1);check(boss.f===bf&&s.timer===t2&&s.bossCutIn,'S3 nothing moves under the banner, stage '+(st+1),[boss.f-bf]);
    step(1);check(s.bossSuperFreeze===0&&s.bossCutIn===null,'S4 banner gone, stage '+(st+1));
    step(1);check(boss.state==='WINDUP'&&boss.f===bf+1&&boss.windup===56,'S5 the whole wind-up follows the banner, stage '+(st+1),[boss.state,boss.f-bf]);
    game.draw();
  }

  // H — hazards (driven through updateBossClimax alone, hero held in place)
  { const s=fresh(0,0);room(s);const pl=s.player,X=s.areaData().left+600;
    const trial=(spawn,n,px,py,pz=0)=>{s.bossHazards=[];s.bossBeams=[];pl.hp=pl.maxHp;pl.dead=false;pl.x=px;pl.y=py;spawn();let hits=0,hp=pl.hp;
      for(let i=0;i<n;i++){pl.z=pz;pl.invuln=0;if(pl.state!=='IDLE')pl.pose('IDLE');s.updateBossClimax();if(pl.hp<hp){hits++;hp=pl.hp;}}
      pl.z=0;return {lost:pl.maxHp-pl.hp,hits,left:s.bossHazards.length+s.bossBeams.length};};
    const same=(r,lost,hits)=>r.lost===lost&&r.hits===hits;
    const meteor=()=>s.spawnBossMeteorBarrage(1,1,X,550,'#ff5542',46,false);
    let r=trial(meteor,53,X,550);check(same(r,0,0),'H1 meteor does nothing before it lands',r);
    r=trial(meteor,120,X,550);check(same(r,46,1)&&r.left===0,'H1 meteor hits once on its mark and is removed',r);
    check(same(trial(meteor,120,X+200,550),0,0)&&same(trial(meteor,120,X,550,100),0,0),'H1 meteor misses beside its mark and a jumping hero');
    const quake=()=>s.spawnBossQuakeTriple(X-300,550,1,42);
    r=trial(quake,92,X,550);check(same(r,126,3),'H2 three quake waves, one hit each',r);
    check(same(trial(quake,92,X,550,60),0,0)&&same(trial(quake,92,X,450),0,0),'H2 quake is jumped over and misses the other lane');
    const geyser=()=>s.spawnBossGeysers(X-110,576,1,1,48);
    check(same(trial(geyser,33,X,550),0,0),'H3 geyser warns first');
    r=trial(geyser,70,X,550);check(same(r,48,1)&&r.left===0,'H3 geyser hits once',r);check(same(trial(geyser,70,X+100,550),0,0),'H3 geyser misses outside its ring');
    const bolt=dy=>()=>{s.spawnBossLightningPillars(1,X,'#ffd254',52);pl.y=s.bossHazards[0].y+dy;};
    r=trial(bolt(0),64,X,0);check(same(r,52,1)&&r.left===0,'H4 lightning hits once',r);check(same(trial(bolt(60),64,X,0),0,0)&&same(trial(bolt(0),35,X,0),0,0),'H4 lightning misses the next lane and warns first');
    const fan=()=>s.spawnBossCrescentFan(X-300,550,1,1,46);
    r=trial(fan,88,X,550);check(same(r,46,1),'H5 crescent hits once in its lane',r);check(same(trial(fan,88,X,450),0,0)&&same(trial(fan,88,X,550,120),0,0),'H5 crescent misses the other lane and a high jump');
    const wave=()=>s.spawnBossTsunami(550,1,46);
    check(same(trial(wave,29,s.backWall,550),0,0),'H6 tsunami warns first');
    r=trial(wave,146,s.backWall+500,550);check(same(r,46,1)&&r.left===0,'H6 tsunami hits once in its lane',r);check(same(trial(wave,146,s.backWall+500,440),0,0),'H6 tsunami misses the other lane');
    const beam=()=>s.bossBeams.push({x:s.backWall,y:550,dir:1,age:-10,maxAge:34,color:'#ff307a',core:'#fff',damage:54,hit:false,label:'twinCross'});
    check(same(trial(beam,10,X,550),0,0),'H7 beam warns first');
    r=trial(beam,46,X,550);check(same(r,54,1)&&r.left===0,'H7 beam hits once',r);check(same(trial(beam,46,X,640),0,0),'H7 beam misses the other lane');
    // drawing every hazard at every age raises nothing
    meteor();quake();geyser();bolt(0)();fan();wave();beam();pl.hp=pl.maxHp;for(let i=0;i<150;i++){pl.invuln=9;s.updateBossClimax();game.draw();}check(true,'H8 all hazards draw through their whole life');
    // the finale clears what is still in the air
    pl.invuln=0;pl.pose('IDLE');const boss=s.spawnEnemy('boss',pl.x+90,550);meteor();beam();s.hurt(boss,99999,1,true,'dash');
    check(s.finale&&s.bossHazards.length===0&&s.bossBeams.length===0&&s.bossCutIn===null,'H9 the finishing blow clears hazards, beams and banner');
    // C — craters
    const c0=fresh(0,0);room(c0);for(let i=0;i<12;i++)c0.addBossCrater(c0.player.x+i*20,550);check(c0.bossCraters.length===8,'C1 at most eight craters');
    for(let i=0;i<900;i++)c0.updateBossClimax();check(c0.bossCraters.length===0,'C2 craters fade away');
    const c2=fresh(0,2);room(c2);c2.addBossCrater(c2.player.x,550);c2.triggerBossPhase2(null);check(c2.bossCraters.length===0,'C3 no lava craters on the stage-3 terrace');
    const acid=BeltArt.acidCrater();check(acid&&acid.width>40,'C4 acid crater picture exists');
    const d=acid.getContext('2d').getImageData(0,0,acid.width,acid.height).data;let rr=0,gg=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>128){rr+=d[i];gg+=d[i+1];}
    check(gg>rr*1.1,'C5 the stage-5 crater is green, not red',[Math.round(rr/1e3),Math.round(gg/1e3)]);
  }

  // T — the twins
  { const s=fresh(0,2);room(s);const l=s.spawnEnemy('luka',s.player.x+250,550),m=s.spawnEnemy('misha',s.player.x+450,550);
    const go=()=>{for(const e of [l,m]){e.pose('IDLE');e.cooldown=0;}s.twinNext=0;s.bossPhaseAnim=0;s.bossSuperFreeze=0;s.coordinateTwins();return s.twinCall;};
    const first=[go(),go(),go(),go()];check(first.join()==='CROSS TIDE,PARASOL PINCER,CRIMSON TSUNAMI,CROWN BREAK','T1 phase-1 order of the joint attacks',first);
    check(s.bossPhase===1,'T2 still phase 1 at full life');
    l.hp=Math.round(l.maxHp*.5);m.hp=Math.round(m.maxHp*.5);s.twinNext=1e9;s.coordinateTwins();check(s.bossPhase===2&&s.bossPhaseAnim===48,'T3 phase 2 under 55 % of their joint life');
    s.twinRound=0;s.bossHazards=[];s.bossBeams=[];const second=[go(),go(),go(),go()];
    check(second.join()==='CROSS TIDE,CRIMSON TSUNAMI,PARASOL PINCER,TWIN ECLIPSE CROSS','T4 phase-2 order',second);
    check(s.bossSuperFreeze===STREET.bossSuperFreeze&&s.bossBeams.length===2&&s.bossHazards.some(h=>h.kind==='tsunami'),'T5 the twin super freezes the fight and launches two beams and a wave');
    const age=s.bossBeams[0].age;step(STREET.bossSuperFreeze);check(s.bossBeams[0].age===age,'T6 the beams wait for the banner');
    const s2=fresh(0,2);room(s2);const a=s2.spawnEnemy('luka',s2.player.x+250,550),b2=s2.spawnEnemy('misha',s2.player.x+450,550);s2.kill(a);s2.twinNext=1e9;s2.coordinateTwins();
    check(s2.bossPhase===2,'T7 losing one twin also starts phase 2');game.draw();
  }

  // V — stage 5
  { input.keys={};input.just={};game.startStreet(0,4);const s=game.street,pl=s.player;const run=n=>{for(let i=0;i<n;i++){input.keys={};input.just={};pl.hp=pl.maxHp;game.update();}};
    run(98);let n=0;while(!s.enemies.some(e=>e.alien)&&n++<40){for(const e of s.enemies)s.kill(e);run(75);}
    const boss=s.enemies.find(e=>e.alien);check(!!boss,'V1 the final boss arrives');
    let m=0;while(!s.bossCutIn&&m++<400)run(1);check(s.bossCutIn&&s.bossCutIn.stage===4,'V2 entrance banner of the final boss');
    run(200);game.draw();check(Skyhook.stormArt===null,'V3 no storm-coloured copies during phase 1');
    boss.hp=Math.round(boss.maxHp*.5);boss.invuln=0;n=0;while(s.bossPhase<2&&n++<600)run(1);check(s.bossPhase===2&&boss.enraged,'V4 phase 2 under 55 %',n);
    run(120);const filters=[],keep=Skyhook.drawLandmarks;Skyhook.drawLandmarks=function(c,h,images){filters.push(c.filter);return keep.call(this,c,h,images);};
    for(let i=0;i<5;i++)game.draw();Skyhook.drawLandmarks=keep;
    check(filters.length===5&&filters.every(f=>f==='none'),'V5 one landmark pass per frame at full blend, with no canvas filter',filters);
    check(Skyhook.stormArt&&Skyhook.stormArt.size>=3&&[...Skyhook.stormArt.keys()].every(id=>id.startsWith('ascent-')||id==='hoist-metal'||id==='skyhook-towers'),'V6 storm colours are made once and kept',Skyhook.stormArt&&[...Skyhook.stormArt.keys()]);
    const made=Skyhook.stormArt;game.draw();check(Skyhook.stormArt===made,'V7 the copies are reused');
    // phase-2 order: the super comes first and freezes the fight
    s.bossSuperFreeze=0;s.bossCutIn=null;const seen=new Set();let froze=false;for(let i=0;i<1500&&seen.size<6;i++){run(1);if(boss.plan)seen.add(boss.plan);if(s.bossSuperFreeze>0)froze=true;boss.hp=Math.max(boss.hp,Math.round(boss.maxHp*.4));}
    check(['supercell','laser','orbital','ram','tail','acid'].every(k=>seen.has(k)),'V8 all six phase-2 moves are used',[...seen]);check(froze,'V9 the final boss\'s super freezes the fight');
    check(s.bossCraters.length>0,'V10 craters on the hoist');game.draw();
    window.__shot=true;
  }
  return {version:STREET.version,checks};
});
await p.evaluate(()=>game.draw());await p.locator('#gameCanvas').screenshot({path:path.join(out,'stage5-phase2.png')});
// R — subway
const metro=await p.evaluate(()=>{
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const calls={};const spy=name=>{const keep=BeltArt[name];BeltArt[name]=function(...a){(calls[name]=calls[name]||[]).push(a);return keep.apply(this,a);};};
  ['drawMetroSignage','drawMetroCutIn','drawMetroPlatformSignage','drawMetroCabEffects','drawMetroParkedTrain'].forEach(spy);
  const mid=BeltArt.images.get('v3380-train-midcar');let cars=0;const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;proto.drawImage=function(img,...a){if(img===mid)cars++;return draw.call(this,img,...a);};
  const look=()=>{for(const k in calls)delete calls[k];cars=0;game.draw();return {cars,strip:calls.drawMetroCutIn?.[0]?.[1],cells:new Set((calls.drawMetroSignage||[]).map(a=>a[1])),n:name=>(calls[name]||[]).length};};
  const to=f=>{const s=game.street;let n=0;while(s.metroEvent&&s.metroEvent.f<f&&n++<3000)s.update();};
  input.keys={};input.just={};game.startStreet(0,3);let s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];
  let v=look();check(v.n('drawMetroPlatformSignage')===1&&v.cells.has(0),'R1 hanging boards on the platform');
  s.locked=false;s.player.x=s.areaData().left+900;s.player.y=550;s.beginMetroEvent('arrival');const e=s.metroEvent;
  to(30);v=look();check(v.strip===0,'R2 arrival banner',v.strip);
  to(e.stopAt+10);v=look();check(v.cars===1&&v.strip===undefined,'R3 the second car stands behind the lead car; banner gone at the stop',[v.cars,v.strip]);check(v.cells.has(2),'R4 brake steam after the stop');
  // The third car (v3.38.0 draws one) never comes into view: the screen fades before it reaches the platform.
  let most=0;for(let f=e.departAt;f<e.fade;f+=6){to(f);most=Math.max(most,look().cars);}check(most>=1,'R5 the train leaves with its second car in view',most);
  to(e.cut+10);check(s.area===1,'R5 the event still ends in the car');
  input.keys={};input.just={};game.startStreet(0,3);s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];s.locked=false;s.area=2;s.wave=0;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.camera=s.areaData().right-1280;s.player.x=s.areaData().right-480;s.player.y=550;
  s.beginMetroEvent('stop');const q=s.metroEvent;
  to(20);v=look();check(v.strip===1&&v.n('drawMetroCabEffects')===1,'R6 emergency-brake banner and cab effects',v.strip);
  to(q.stopAt+40);v=look();check(v.cells.has(1),'R7 the lit EXIT sign over the opened door');
  to(q.fade-10);v=look();check(v.strip===2,'R8 exit banner before the fade',v.strip);
  let n=0;while(s.metroEvent&&n++<2000)s.update();check(s.area===3,'R9 the event still ends on the tracks',s.area);
  v=look();check(v.n('drawMetroParkedTrain')===1&&v.cars===1,'R10 the halted car stays on the tracks of area 3',[v.n('drawMetroParkedTrain'),v.cars]);
  proto.drawImage=draw;
  return checks;});
report.checks.push(...metro);
assert.equal(report.version,fs.readFileSync('ai_studio_code.html','utf8').match(/^  Version: ([\d.]+)/m)[1]);
assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
