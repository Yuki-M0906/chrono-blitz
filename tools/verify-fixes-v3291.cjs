// v3.29.1 regression checks: the seven defects found by the v3.29.0 audit of NEON UPRISING.
// Every scenario runs the real game update, frame by frame, with scripted keys.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/fixes-v3291');fs.mkdirSync(out,{recursive:true});
const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const report=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;game.awaitStart=false;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const step=(n,keys={},just={})=>{const s=game.street;for(let i=0;i<n;i++){input.keys=keys;input.just=i===0?just:{};s.update();}};
  const fresh=(hero,stage)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const room=(s,area)=>{s.area=area;s.wave=0;s.enemies=[];s.props=[];s.items=[];s.locked=true;s.metroEvent=null;s.bossIntro=0;
    s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;};
  const dummy=(s,kind,x)=>{const e=s.spawnEnemy(kind,x,550);e.cooldown=1e9;e.hp=e.maxHp=1e6;return e;};
  const dash=()=>{step(1,{KeyD:1},{KeyD:1});step(1);step(1,{KeyD:1},{KeyD:1});step(8,{KeyD:1});};

  // A1 — stage 4: walking back never leaves the picture.
  { const s=fresh(1,3);room(s,1);const pl=s.player,e=dummy(s,'metro0',s.areaData().left+1500);
    step(400,{KeyD:1});const cam=s.camera;check(cam>s.areaData().left+100,'A1 camera followed the hero to the right',cam);
    e.x=s.areaData().left+60;step(500,{KeyA:1});
    check(s.camera===cam,'A1 camera does not scroll back');
    check(pl.x-s.camera>=40,'A1 hero stays on screen when walking back',pl.x-s.camera);
    check(e.x-s.camera>=40,'A1 enemies are kept on screen too',e.x-s.camera); }

  // A2 — a hit during the rising move ends the move; a lethal one kills.
  { const s=fresh(1,0);room(s,0);const pl=s.player;dummy(s,'punk',pl.x+60);
    s.startRising();step(30);check(!!s.rising&&pl.z>0,'A2 rising move is running');
    pl.invuln=0;pl.hp=1;const lives=s.lives;check(s.hurt(pl,50,1,true),'A2 hit lands after the invulnerable part');
    check(!s.rising,'A2 hit cancels the rising move');
    step(60);check(pl.dead&&s.lives===lives-1,'A2 lethal hit kills the hero',{dead:pl.dead,state:pl.state,lives:s.lives});
    step(120);check(!pl.dead&&pl.hp===pl.maxHp,'A2 hero respawns afterwards');
    s.startRising();step(30);pl.invuln=0;s.hurt(pl,10,1,false);step(120);
    check(!s.rising&&!pl.dead&&pl.z===0&&STREET.ready(pl),'A2 light hit: hero lands and regains control',{state:pl.state,z:pl.z}); }

  // A3 — dash, then jump and attack together: the dive kick, not the burst.
  { const s=fresh(1,0);room(s,0);const pl=s.player;
    dash();check(pl.state==='STREET_DASH','A3 hero is dashing');
    const hp=pl.hp;step(1,{KeyD:1,KeyK:1,KeyJ:1},{KeyK:1,KeyJ:1});
    check(pl.state==='JUMP'&&pl.cooldown===0&&pl.hp===hp,'A3 chord while dashing jumps, no burst',{state:pl.state,cooldown:pl.cooldown});
    let started=-1;for(let i=0;i<30&&started<0;i++){step(1,{KeyD:1,KeyK:1,KeyJ:1});if(pl.diveKick)started=i;}
    check(started>=0&&pl.z>=100,'A3 dive kick starts by itself with room to dive',{started,z:pl.z});
    step(120);check(pl.z===0&&!pl.diveKick&&!pl.diveBuffer,'A3 dive lands cleanly');
    dash();step(1,{KeyD:1,KeyK:1},{KeyK:1});step(12,{KeyD:1});step(1,{KeyJ:1},{KeyJ:1});check(!!pl.diveKick,'A3 dash, K, then J still works');
    step(120);step(1,{KeyK:1,KeyJ:1},{KeyK:1,KeyJ:1});check(pl.state==='BURST','A3 standing chord is still the burst',pl.state);
    const s2=fresh(1,0);room(s2,0);dash();step(1,{KeyD:1,KeyJ:1},{KeyJ:1});check(s2.player.attack&&s2.player.attack.dash,'A3 dash + J alone is still the dash attack'); }

  // A4 — sparks keep ageing in the boss finale and in subway events.
  { const s=fresh(1,0);room(s,4);const pl=s.player,boss=s.spawnEnemy('boss',pl.x+70,550);boss.hp=5;boss.cooldown=1e9;boss.enraged=true;s.bossPhase=2;/* v3.37.0: already transformed */
    step(1,{KeyJ:1},{KeyJ:1});step(12);check(!!s.finale&&s.hitSparks.length>0,'A4 finale starts with a spark on screen',{finale:!!s.finale,sparks:s.hitSparks.length});
    step(170);/* v3.37.0: the finale sets off its own blasts until frame 96, aged at quarter speed (gone by 160) */check(s.hitSparks.length===0&&s.shockwaves.length===0,'A4 sparks are gone 170 frames into the finale',s.hitSparks.map(h=>h.age));
    const m=fresh(1,3);room(m,1);m.locked=false;m.spawnHitSpark(m.player.x,400);m.shockwaves.push({x:m.player.x,y:550,r:10,maxR:100,age:0,maxAge:18,color:'#fff'});
    m.beginMetroEvent('passage');step(30);check(!!m.metroEvent&&m.hitSparks.length===0&&m.shockwaves.length===0,'A4 sparks age during a subway event'); }

  // A5 — a dive kick or stomp cut off by a room change leaves nothing behind.
  { const jump=s=>{const pl=s.player;s.enemies=[];step(1,{KeyK:1},{KeyK:1});let apex=0,air=0;for(let i=0;i<200;i++){step(1);if(pl.z>0){air++;apex=Math.max(apex,pl.z);}}return {apex:Math.round(apex),air,shock:s.shockwaves.length};};
    const ref=fresh(1,3);room(ref,1);const normal=jump(ref);
    for(const move of ['dive','stomp']){
      const s=fresh(1,3);room(s,1);s.locked=false;const pl=s.player;
      if(move==='dive'){dash();step(1,{KeyD:1,KeyK:1},{KeyK:1});step(12,{KeyD:1});step(1,{KeyJ:1},{KeyJ:1});check(!!pl.diveKick&&pl.z>0,'A5 dive kick in flight');}
      else{step(1,{KeyK:1},{KeyK:1});step(10);step(1,{KeyS:1,KeyJ:1},{KeyJ:1});check(pl.airStomp&&pl.z>0,'A5 stomp in flight');}
      s.beginMetroEvent('passage');
      check(!pl.diveKick&&!pl.airStomp&&!pl.dashJump&&!pl.airAttacked&&pl.airX===0,'A5 '+move+' flags cleared when the event begins');
      let n=0;while(s.metroEvent&&n++<900)step(1);check(!s.metroEvent&&s.area===2,'A5 event runs to the next room');
      room(s,2);const next=jump(s);
      check(next.apex===normal.apex&&next.air===normal.air,'A5 next jump after a cut-off '+move+' is a normal jump',{next,normal}); }
    const d=fresh(1,2);room(d,0);d.locked=false;d.gate=d.areaData().right+300;d.player.x=d.areaData().right-100;d.player.hp=0;d.kill(d.player);
    step(60);check(!d.metroEvent,'A5 no room change over a fallen hero');
    step(120);check(!!d.metroEvent||d.area===1,'A5 room change starts once the hero is up',{event:!!d.metroEvent,dead:d.player.dead}); }

  // A6 — bonus round: every hero's EX reaches the car, and nothing piles up.
  { const names=[];
    for(let hero=0;hero<6;hero++){
      const s=fresh(hero,'bonus');check(!!s.bonus,'A6 bonus round started');const pl=s.player;names.push(pl.data.id);
      pl.x=330;pl.y=547;pl.facing=1;pl.exCooldown=0;step(2);
      const hp=s.bonus.hp;step(1,{KeyU:1},{KeyU:1});step(70);
      check(s.bonus.hp<hp,'A6 EX of '+pl.data.id+' damages the car',{before:hp,after:s.bonus.hp});
      step(120);check(s.heroProjectiles.length===0,'A6 projectiles of '+pl.data.id+' expire',s.heroProjectiles.length);
      check(s.particles.length===0&&s.popups.length===0&&s.shockwaves.length===0&&s.hitSparks.length===0,'A6 effects of '+pl.data.id+' expire',
        {particles:s.particles.length,popups:s.popups.length,shock:s.shockwaves.length,sparks:s.hitSparks.length});
    }
    check(new Set(names).size===6,'A6 all six heroes covered'); }

  // A7 — a stage is never cleared by a fallen hero.
  { for(const lives of [3,1]){
      const s=fresh(1,0);room(s,4);const pl=s.player,boss=s.spawnEnemy('boss',pl.x+300,550);boss.cooldown=1e9;s.lives=lives;
      pl.hp=0;s.kill(pl);check(pl.dead&&s.lives===lives-1,'A7 hero down, lives '+lives);
      step(20);boss.invuln=0;s.hurt(boss,1e6,1,true,'dash');
      check(!!s.finale&&!pl.dead&&s.lives===Math.max(1,lives-1),'A7 hero is up for the finale (lives '+lives+')',{finale:!!s.finale,dead:pl.dead,lives:s.lives});
      let n=0;while(!s.result&&n++<3000)step(1);
      check(s.result==='clear'&&!pl.dead&&pl.state==='VICTORY'&&s.lives>=1,'A7 clear with a standing hero (lives '+lives+')',{result:s.result,state:pl.state,lives:s.lives}); }
    const s=fresh(1,0);room(s,0);s.player.hp=0;s.kill(s.player);s.finish(true);
    check(!s.player.dead&&s.lives>=1,'A7 any clear revives a fallen hero'); }

  return {version:STREET.version,checks};
});
// Picture proof for the bonus round: a hero projectile is now drawn there.
await p.evaluate(()=>{game.startStreet(0,'bonus');const s=game.street;s.intro=0;const pl=s.player;pl.x=250;pl.y=547;pl.facing=1;
  input.keys={KeyU:1};input.just={KeyU:1};s.update();input.keys={};input.just={};for(let i=0;i<5;i++)s.update();game.draw();});
await p.locator('#gameCanvas').screenshot({path:path.join(out,'bonus-ex.png')});
assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
