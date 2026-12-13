// v3.30.0 balance checks (B1-B8 of the v3.29.0 audit). Every scenario runs the real game update with scripted keys.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/balance-v3300');fs.mkdirSync(out,{recursive:true});
const p=await b.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const report=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;game.awaitStart=false;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const step=(n,keys={},just={})=>{const s=game.street;for(let i=0;i<n;i++){input.keys=keys;input.just=i===0?just:{};s.update();}};
  const fresh=(hero,stage)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const room=(s,area)=>{s.area=area;s.wave=0;s.enemies=[];s.props=[];s.items=[];s.locked=true;s.wait=-1e9;s.metroEvent=null;s.bossIntro=0;
    s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;};
  const dummy=(s,kind,x)=>{const e=s.spawnEnemy(kind,x,550);e.cooldown=1e9;e.hp=e.maxHp=1e6;return e;};
  const dash=()=>{step(1,{KeyD:1},{KeyD:1});step(1);step(1,{KeyD:1},{KeyD:1});step(8,{KeyD:1});};
  const dive=()=>{dash();step(1,{KeyD:1,KeyK:1},{KeyK:1});step(12,{KeyD:1});step(1,{KeyJ:1},{KeyJ:1});};
  const land=()=>{const pl=game.street.player;for(let i=0;i<200&&(pl.z>0||!STREET.ready(pl));i++)step(1);};

  // B1 — dive kick: cooldown, short invulnerability, no invulnerability stripping, no knock on an armored boss.
  { const s=fresh(1,0);room(s,0);const pl=s.player;pl.invuln=0;
    dive();check(!!pl.diveKick&&pl.invuln===STREET.dive.invuln,'B1 dive is invulnerable for its first frames only',pl.invuln);
    land();check(pl.diveCooldown>0&&pl.diveCooldown<=STREET.dive.cooldown,'B1 landing starts the cooldown',pl.diveCooldown);
    pl.x=s.areaData().left+300;dive();check(!pl.diveKick&&!!pl.attack,'B1 during the cooldown the same input is a jump kick');
    land();step(STREET.dive.cooldown);pl.x=s.areaData().left+300;dive();check(!!pl.diveKick,'B1 dive is back after the cooldown');land();
    const t=fresh(1,0);room(t,0);const e=dummy(t,'punk',t.player.x+330);e.invuln=1e6;dive();land();
    check(e.hp===e.maxHp&&e.invuln>0,'B1 dive no longer strips invulnerability',e.maxHp-e.hp);
    const u=fresh(1,3);room(u,4);const boss=u.spawnEnemy('boss',u.player.x+330,550);boss.hp=boss.maxHp=1e6;boss.cooldown=1e9;check(boss.armored,'B1 stage 4 boss is armored');
    dive();let moved=false;for(let i=0;i<60;i++){boss.state='SLAM';boss.f=30;step(1);if(boss.z>0||boss.state==='HIT_AIR'||boss.state==='HIT_STAND')moved=true;boss.state='SLAM';}
    check(boss.hp<boss.maxHp&&!moved,'B1 a slamming boss takes dive damage but is not knocked',{lost:boss.maxHp-boss.hp,moved}); }

  // B2 — bosses: quick answer after getting up, longer throw immunity, working armor.
  { const s=fresh(1,0);room(s,4);const boss=s.spawnEnemy('boss',s.player.x+300,550),mook=s.spawnEnemy('punk',s.player.x+500,550);s.player.invuln=1e6;
    for(const e of [boss,mook]){e.hp=e.maxHp=1e6;e.pose('WAKEUP');e.f=13;}s.updateActor(boss);s.updateActor(mook);
    check(boss.state==='IDLE'&&boss.cooldown===12&&mook.cooldown===32,'B2 boss is ready 12 frames after getting up',{boss:boss.cooldown,mook:mook.cooldown});
    s.enemies=[];const b2=s.spawnEnemy('boss',s.player.x+60,550);b2.hp=b2.maxHp=1e6;b2.cooldown=1e9;s.player.invuln=1e6;
    s.beginGrab(b2);check(!!s.grapple,'B2 boss can be grabbed');s.throwHeld(1);
    let up=-1;for(let i=0;i<400&&up<0;i++){step(1);if(STREET.ready(b2)&&b2.z===0&&i>10)up=i;}
    check(up>0&&b2.bossGrabImmune>0,'B2 boss is still throw-immune when it stands up',{up,immune:b2.bossGrabImmune});
    b2.invuln=0;b2.x=s.player.x+60;check(!s.grabbable(104),'B2 no instant re-throw');
    const u=fresh(1,3);room(u,4);const a=u.spawnEnemy('boss',u.player.x+300,550);a.hp=a.maxHp=1e6;
    const lose=(state,source)=>{a.invuln=0;a.z=0;a.pose(state);a.windup=999;const hp=a.hp;u.hurt(a,100,1,false,source);return hp-a.hp;};
    check(lose('WINDUP','strike')===70&&lose('CHARGE','blade')===70&&lose('SLAM','upper')===70,'B2 armor takes 30 % off ordinary blows during his attacks');
    check(lose('WINDUP','break')===100,'B2 the crowbar ignores the armor');
    check(lose('IDLE','strike')===100,'B2 no armor outside his attacks');
    const v=fresh(1,0);room(v,4);const plain=v.spawnEnemy('boss',v.player.x+300,550);plain.hp=1e6;plain.pose('WINDUP');plain.windup=999;const hp=plain.hp;v.hurt(plain,100,1,false,'strike');
    check(hp-plain.hp===100,'B2 other bosses are not armored'); }

  // B3 — stage 4 ration crates, stage 5 clock.
  { const s=fresh(1,3);const r1=s.props.find(q=>q.id==='ration1'),r2=s.props.find(q=>q.id==='ration2');
    check(r1&&r1.loot==='food'&&r1.x>s.stage.areas[1].left&&r1.x<s.stage.areas[1].right,'B3 ration crate in car 1');
    check(r2&&r2.loot==='ramen'&&r2.x>s.stage.areas[2].left&&r2.x<s.stage.areas[2].right,'B3 ration crate in car 2');
    check(!fresh(1,0).props.some(q=>String(q.id).startsWith('ration')),'B3 other stages unchanged');
    const l=fresh(1,4);check(!!l.lift&&l.timer===180*60,'B3 stage 5 starts with 180 s');
    l.intro=0;l.enemies=[];l.wave=2;l.timer=20*60;l.spawnWave();check(l.timer===90*60,'B3 a new wave restores the clock to 90 s',l.timer/60);
    l.enemies=[];l.wave=3;l.timer=150*60;l.spawnWave();check(l.timer===150*60,'B3 a longer clock is kept'); }

  // B4 — twins: the free twin attacks alone when the partner is pinned.
  { const s=fresh(1,2);room(s,4);s.spawnWave();s.bossIntro=0;check(s.twins.length===2,'B4 twins spawned');
    const [luka,misha]=['luka','misha'].map(n=>s.twins.find(e=>e.twin===n)),pl=s.player;pl.invuln=1e6;s.twinNext=1e9;
    luka.x=pl.x+80;misha.x=pl.x+320;misha.cooldown=0;let rescue=-1;
    for(let i=0;i<200&&rescue<0;i++){luka.pose('KNOCKDOWN');luka.hp=luka.maxHp;pl.invuln=1e6;step(1);if(misha.state==='TWIN_WINDUP')rescue=i;}
    check(rescue>=STREET.twinRescue-5&&rescue<=STREET.twinRescue+20&&misha.twinPattern===-1,'B4 free twin attacks alone after two seconds',{rescue,pattern:misha.twinPattern});
    const t=fresh(1,2);room(t,4);t.spawnWave();t.bossIntro=0;t.twinNext=1e9;t.player.invuln=1e6;let solo=false;
    for(let i=0;i<300;i++){t.player.invuln=1e6;step(1);if(t.twins.some(e=>e.state==='TWIN_WINDUP'))solo=true;}
    check(!solo,'B4 no solo attack while neither twin is pinned'); }

  // B5 — weapons knock down on the third hit only; katana finisher.
  { for(const w of ['pipe','bat','knife','katana','crowbar']){
      const s=fresh(1,0);room(s,0);const pl=s.player,e=dummy(s,'punk',pl.x+70);s.equipWeapon({type:w});pl.invuln=1e6;
      const states=[],lost=[];
      for(let n=0;n<3;n++){const hp=e.hp;step(1,{KeyJ:1},{KeyJ:1});let st=null;for(let i=0;i<40&&pl.attack;i++){step(1);if(st===null&&e.hp<hp)st=e.state;}states.push(st);lost.push(hp-e.hp);}
      check(states[0]==='HIT_STAND'&&states[1]==='HIT_STAND'&&states[2]==='HIT_AIR','B5 '+w+': stagger, stagger, knockdown',states);
      if(w==='katana')check(lost[2]===Math.round(68*pl.power+84)&&lost[0]===Math.round(30*pl.power+56),'B5 katana third hit carries the finisher',lost); } }

  // B6 — durability only for weapon blows; a swapped weapon is laid down, not destroyed.
  { const s=fresh(1,0);room(s,0);const pl=s.player,e=dummy(s,'punk',pl.x+260);s.equipWeapon({type:'pipe'});pl.invuln=1e6;
    dash();step(1,{KeyD:1,KeyI:1},{KeyI:1});check(pl.attack&&pl.attack.slide,'B6 slide started');for(let i=0;i<40&&pl.attack;i++)step(1);
    check(e.hp<e.maxHp&&pl.weapon===8,'B6 a slide that hits does not wear the weapon',{lost:e.maxHp-e.hp,weapon:pl.weapon});
    land();e.pose('IDLE');e.z=0;e.invuln=0;e.x=pl.x+70;pl.facing=1;step(1,{KeyJ:1},{KeyJ:1});for(let i=0;i<40&&pl.attack;i++)step(1);
    check(pl.weapon===7,'B6 a weapon blow wears it by one',pl.weapon);
    s.enemies=[];land();s.items.push({type:'katana',x:pl.x,y:pl.y,age:0});step(1,{KeyJ:1},{KeyJ:1});
    const laid=s.items.find(it=>it.type==='pipe');
    check(pl.weaponType==='katana'&&laid&&laid.uses===7&&laid.dropped,'B6 swapping lays the old weapon down with its hits',{type:pl.weaponType,laid});
    for(let i=0;i<40&&pl.attack;i++)step(1);step(1,{KeyJ:1},{KeyJ:1});
    check(pl.weaponType==='katana'&&s.items.includes(laid)&&pl.attack&&pl.attack.weaponStyle,'B6 attack next to the laid weapon attacks, no swap back');
    for(let i=0;i<40&&pl.attack;i++)step(1);pl.weapon=0;pl.weaponType=null;step(3,{KeyD:1});step(6,{KeyA:1});
    check(pl.weapon===0&&s.items.includes(laid),'B6 walking over the laid weapon does not equip it (v3.36.0)',pl.weapon);
    pl.x=laid.x;pl.y=laid.y;step(1);step(1,{KeyJ:1},{KeyJ:1}); // v3.36.0 [ITEM-287] weapons are lifted with the attack button
    check(pl.weaponType==='pipe'&&pl.weapon===7,'B6 the laid weapon is picked up again with free hands',{type:pl.weaponType,uses:pl.weapon}); }

  // B7 — Ayame's fans: a light pass out, a knockdown pass back, about 100 in total.
  { const s=fresh(4,0);room(s,0);const pl=s.player;check(pl.data.id==='ayame','B7 hero is Ayame');const e=dummy(s,'punk',pl.x+180);pl.invuln=1e6;
    step(1,{KeyU:1},{KeyU:1});let outState=null;for(let i=0;i<24;i++){step(1);if(e.hp<e.maxHp&&!outState)outState=e.state;}
    const outLost=e.maxHp-e.hp;check(outState==='HIT_STAND'&&outLost>0,'B7 outward pass staggers',{outState,outLost});
    let back=null;for(let i=0;i<60;i++){step(1);if(e.state==='HIT_AIR'&&!back)back=i;}
    const total=e.maxHp-e.hp;check(back!==null&&total>=Math.round(75*pl.power)&&total<=Math.round(110*pl.power),'B7 return pass knocks down; total near the other heroes',{total,power:pl.power}); }

  // B8 — the burst needs the life it costs; the slide passes under charges and projectiles.
  { const s=fresh(1,0);room(s,0);const pl=s.player,e=dummy(s,'punk',pl.x+70),cost=s.burstCost();
    pl.hp=cost;step(1,{KeyL:1},{KeyL:1});check(pl.state!=='BURST'&&pl.cooldown===0&&e.hp===e.maxHp,'B8 no burst without the life to pay for it',pl.state);
    step(70);pl.hp=cost+1;pl.invuln=0;step(1,{KeyL:1},{KeyL:1});check(pl.state==='BURST'&&pl.hp===1&&e.hp<e.maxHp,'B8 burst with just enough life',{state:pl.state,hp:pl.hp});
    const t=fresh(1,0);room(t,0);const q=t.player;dash();step(1,{KeyD:1,KeyI:1},{KeyI:1});step(13);q.invuln=0;const hp=q.hp;
    check(!!q.attack&&q.attack.slide&&!t.hurt(q,50,1,true,'charge')&&!t.hurt(q,32,1,true,'twinRing')&&q.hp===hp,'B8 slide passes under a charge and a ring');
    check(t.hurt(q,50,1,true,'boss')&&q.hp<hp,'B8 a slam still hits a sliding hero'); }

  return {version:STREET.version,checks};
});
assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
