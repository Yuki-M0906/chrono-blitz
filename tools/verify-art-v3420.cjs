// v3.42.0 [TEST-334] Stage 6 painted cells delivered for PRISON-V3411-ART-BRIEF.md: knockdown, melee, the shanker's
// and the chain brute's own sheets, and the six-cell walk that follows the distance walked.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/art-v3420');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const r=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  const fails=[],R={},shots={};
  const check=(ok,name,detail)=>{if(!ok)fails.push(name+(detail!==undefined?' '+JSON.stringify(detail):''));};
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;fighterVoice.playCry=()=>false;
  game.awaitStart=false;
  const snap=(name,q=.84)=>{game.draw();shots[name]=canvas.toDataURL('image/jpeg',q).split(',')[1];};
  input.keys={};input.just={};game.startStreet(0,5);const s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];s.props=[];
  check(STREET.version===document.childNodes[1].nodeValue?.match(/Version: (\d+\.\d+\.\d+)/)?.[1],'document and engine version agree',STREET.version);

  // 1. The twenty sheets are in the build.
  const bodies=['guard','inmate','robot','warden','luka','misha','shanker','chainbrute'];
  const size=(k,w,h)=>{const im=BeltArt.prisonSheets.get(k);check(im&&im.naturalWidth===w&&im.naturalHeight===h,'sheet '+k,im?[im.naturalWidth,im.naturalHeight]:null);};
  for(const k of bodies){size('down-'+k,1152,384);size('walk-'+k,1152,768);}
  size('melee-robot',1152,384);size('melee-warden',1152,384);size('shanker',1152,768);size('chainbrute',1152,768);
  R.sheets=BeltArt.prisonSheets.size;check(R.sheets===123,'123 prison sheets (26 of v3.42.0 + 24 of v3.45.0 + 34 of v3.46.0 + 39 of v3.47.0)',R.sheets);
  check(bodies.every(k=>BeltArt.prisonStride[k]>100),'every body has a stride');

  // 2. Which sheet and cell each state shows.
  const kinds=['guard','enforcer','inmate','shanker','chainbrute','automaton','gunbot','heavybot','bg_luka','bg_misha','boss'];
  const body={guard:'guard',enforcer:'enforcer',inmate:'inmate',shanker:'shanker',chainbrute:'chainbrute',automaton:'robot',gunbot:'gunbot',heavybot:'heavybot',bg_luka:'luka',bg_misha:'misha',boss:'warden'};
  const es=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205+(i>=6?100:0),i<6?520:640)]));
  const pose=(e,state,f=0,extra={})=>{e.state=state;e.f=f;e.z=0;e.plan=null;e.walkBack=false;e.dead=false;e.flashTimer=0;Object.assign(e,extra);return BeltArt.prisonCell(e);};
  for(const k of kinds){const e=es[k],bk=body[k];
    let c=pose(e,'IDLE');check(c.sheet==='idle-'+bk&&[0,1,2].includes(c.idx),k+' idle (v3.45.0: the breathing sheet of the same body)',c);
    c=pose(e,'HIT_AIR',3,{z:60});check(c.sheet==='down-'+bk&&c.idx===0,k+' in the air',c);
    c=pose(e,'KNOCKDOWN',6);check(c.sheet==='down-'+bk&&c.idx===1&&!c.lie&&!c.rot,k+' lying is a painted cell, not a rotation',c);
    c=pose(e,'DEAD',5);check(c.sheet==='down-'+bk&&c.idx===1,k+' dead',c);
    c=pose(e,'WAKEUP',5);check(c.sheet==='getup-'+bk&&c.idx===2&&c.squash===1,k+' getting up is a painted cell, not a squash (v3.46.0: the getting-up sheet)',c);
    c=pose(e,'HIT_STAND',2);check(c.sheet==='hit-'+bk&&c.idx===0,k+' recoil (v3.46.0: the hit sheet)',c);}
  {const e=es.automaton;const seq=[2,10,24].map(f=>pose(e,'ATK_H',f));
    check(seq.every(c=>c.sheet==='melee-robot')&&seq.map(c=>c.idx).join()==='0,1,2','a punching robot: windup, hit, recovery',seq.map(c=>[c.sheet,c.idx]));
    const shot=pose(es.gunbot,'ATK_H',8,{plan:'robot_shot'});check(shot.sheet==='shoot-gunbot'&&shot.idx===1,'a shooting robot shows the firing cell (v3.45.0: shoot-robot, v3.47.0: shoot-gunbot)',shot);}
  {const e=es.boss;const seq=[5,24,44].map(f=>pose(e,'SLAM',f,{plan:'slam'}));
    check(seq.every(c=>c.sheet==='melee-warden'&&c.scale===BeltArt.prisonMeleeScale.warden)&&seq.map(c=>c.idx).join()==='0,1,2','the warden\'s slam: raise, slam, recovery',seq.map(c=>[c.sheet,c.idx,c.scale]));
    const call=pose(e,'SLAM',10,{plan:'summon_robots'});check(call.sheet==='summon-warden'&&call.idx===2,'the summon points forward (v3.46.0: summon-warden)',call);
    const fire=pose(e,'GATLING_FIRE',3);check(fire.sheet==='fire-warden','the gatling uses its firing sheet (v3.45.0)',fire);}
  {const c=pose(es.shanker,'ATK_H',8);check(c.sheet==='attack-shanker'&&c.idx===2,'the shanker strikes from its own sheet (v3.46.0: attack-shanker)',c);}

  // 3. Walk: six cells, tied to the distance walked.
  for(const k of kinds){const e=es[k],bk=body[k],hold=BeltArt.prisonStride[bk]*BeltArt.prisonScale(e,bk)/3,seen=[];
    for(let n=0;n<6;n++){const c=pose(e,'WALK_F',0,{gait:(n+0.5)*hold/e.speed});seen.push(c.idx);check(c.sheet==='walk-'+bk,k+' walks from the walk sheet',c.sheet);}
    check(seen.join()==='0,1,2,3,4,5',k+' one cell per third of a stride',seen);
    const back=[0,1,2,3,4,5].map(n=>pose(e,'WALK_F',0,{gait:(n+0.5)*hold/e.speed,walkBack:true}).idx);
    check(back.join()==='0,5,4,3,2,1',k+' walks backwards in reverse',back);
    // the same distance at another speed shows the same cell
    const sp=e.speed,d=hold*2.5;const a1=pose(e,'WALK_F',0,{gait:d/sp}).idx;e.speed=sp*1.7;const a2=pose(e,'WALK_F',0,{gait:d/e.speed}).idx;e.speed=sp;
    check(a1===2&&a2===2,k+' cell depends on distance, not on speed',[a1,a2]);
    const run=[0,4,8,12,16,20].map(t=>{e.animTick=t;return pose(e,'CHARGE',0).idx;});e.animTick=0;
    check(new Set(run).size===6,k+' charge cycles the six cells',run);}
  R.cyclePx=Object.fromEntries(kinds.map(k=>[k,Math.round(BeltArt.prisonStride[body[k]]*BeltArt.prisonScale(es[k],body[k])*2)]));

  // 4. What is actually painted: bounding box of one actor on an empty canvas (origin = feet).
  const pad=document.createElement('canvas');pad.width=700;pad.height=520;const g=pad.getContext('2d',{willReadFrequently:true});
  const box=(e)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,700,520);g.translate(350,440);e.facing=1;const ok=BeltArt.drawPrisonSheet(e,g);g.setTransform(1,0,0,1,0,0);
    const d=g.getImageData(0,0,700,520).data;let x0=700,x1=-1,y0=520,y1=-1;
    for(let y=0;y<520;y++)for(let x=0;x<700;x++)if(d[(y*700+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    return {ok,w:x1-x0+1,h:y1-y0+1,left:x0-350,right:x1-350,top:y0-440,bottom:y1-440};};
  R.box={};
  for(const k of kinds){const e=es[k];
    pose(e,'IDLE');const idle=box(e);
    pose(e,'KNOCKDOWN',5);const lie=box(e);
    pose(e,'WAKEUP',5);const up=box(e);
    pose(e,'HIT_AIR',3);const air=box(e);
    const hs=[0,3].map(n=>{pose(e,'WALK_F',0,{gait:(n+0.5)*BeltArt.prisonStride[body[k]]*BeltArt.prisonScale(e,body[k])/3/e.speed});return box(e).h;});
    R.box[k]={idle:[idle.w,idle.h],lie:[lie.w,lie.h],up:up.h,walk:hs};
    check(idle.ok&&Math.abs(idle.bottom)<=2,k+' stands on the floor line',idle.bottom);
    check(lie.w>lie.h*1.5&&lie.h<idle.h*0.62,k+' lies flat',[lie.w,lie.h,idle.h]);
    check(lie.bottom>=6&&lie.bottom<=12,k+' lies across its shadow (v3.44.0: BeltArt.prisonLieDrop below the sole line)',lie.bottom);
    check(lie.left<0&&lie.right>0&&Math.abs((lie.left+lie.right)/2)<28,k+' lies centred on its position',[lie.left,lie.right]);
    check(up.h>lie.h&&up.h<idle.h*0.93&&Math.abs(up.bottom)<=2,k+' gets up through a crouch',[lie.h,up.h,idle.h]);
    check(Math.abs(air.bottom)<=(['enforcer','gunbot','heavybot'].includes(k)?22:2)&&air.h>lie.h,k+' airborne cell',[air.h,air.bottom]) /* v3.47.0: the three bodies of prison-v3470 are painted 28 px above the sole line in the air */;
    check(hs.every(h=>Math.abs(h-idle.h)<idle.h*0.09),k+' walks at its standing height',[hs,idle.h]);}
  {const e=es.boss;pose(e,'IDLE');const idle=box(e);pose(e,'SLAM',44,{plan:'slam'});const rec=box(e);pose(e,'SLAM',24,{plan:'slam'});const hit=box(e);
    R.wardenSlam={idle:idle.h,hit:hit.h,recover:rec.h};
    check(rec.h>idle.h*0.8&&rec.h<idle.h*1.05,'the warden keeps his size in the slam sheet',[rec.h,idle.h]);
    check(Math.abs(hit.bottom)<=2&&Math.abs(rec.bottom)<=2,'the slam cells stand on the floor line',[hit.bottom,rec.bottom]);}
  {const e=es.automaton;pose(e,'IDLE');const idle=box(e);pose(e,'ATK_H',10);const hit=box(e);
    check(hit.right>idle.right+15&&Math.abs(hit.h-idle.h)<idle.h*0.08,'the robot\'s punch reaches forward at the same size',[hit.right,idle.right,hit.h,idle.h]);}

  // 5. Colour variants cover the new sheets; the shanker and the chain brute no longer need one.
  {const raw=BeltArt.prisonSheets.get('down-robot');
    check(BeltArt.prisonVariant('heavybot',raw,':down-robot')!==raw,'the heavy robot is recoloured in the knockdown sheet too');
    check(BeltArt.prisonVariant('automaton',raw,':down-robot')===raw,'the plain robot is not');
    check(BeltArt.prisonVariant('heavybot',BeltArt.prisonSheets.get('walk-robot'),':walk-robot')!==BeltArt.prisonVariant('heavybot',raw,':down-robot'),'one copy per sheet');
    check(BeltArt.prisonBodyKey(es.shanker)==='shanker'&&BeltArt.prisonBodyKey(es.chainbrute)==='chainbrute'&&BeltArt.prisonBodyKey(es.inmate)==='inmate','bodies of their own');}

  // 6. Without the new sheets the v3.41.1 stand-ins still work.
  {const keep=new Map(BeltArt.prisonSheets);for(const k of [...BeltArt.prisonSheets.keys()])if(/^(down|walk|melee|idle|burn|shoot|fire|wreck|defeat|fx|attack|hit|getup|aim|summon|enrage)-|^(shanker|chainbrute|warden-p2)$/.test(k))BeltArt.prisonSheets.delete(k);
    let c=pose(es.guard,'KNOCKDOWN',5);check(c.sheet==='guard'&&c.idx===5&&c.lie>0,'fallback: lying by rotation',c);
    c=pose(es.shanker,'IDLE');check(c.sheet==='inmate','fallback: the shanker is a recoloured inmate',c);
    c=pose(es.automaton,'ATK_H',8);check(c.sheet==='robot'&&c.idx===3,'fallback: the robot punches with the aiming cell',c);
    c=pose(es.guard,'WALK_F',0,{gait:8});check(c.sheet==='guard'&&[0,1,2].includes(c.idx),'fallback: two-cell walk',c);
    check(box(es.shanker).ok,'fallback draws');
    for(const [k,v] of keep)BeltArt.prisonSheets.set(k,v);}

  // Pictures for the eye.
  const all=Object.values(es);s.player.x=s.camera-400;
  const set=(fn)=>all.forEach(e=>{e.z=0;e.dead=false;e.plan=null;e.walkBack=false;e.facing=-1;fn(e);});
  set(e=>{e.state='KNOCKDOWN';e.f=5;});snap('lying');
  set(e=>{e.state='WAKEUP';e.f=5;});snap('getting-up');
  set(e=>{e.state='HIT_AIR';e.f=3;e.z=70;});snap('airborne');
  set(e=>{e.state='WALK_F';e.gait=20;});snap('walk');
  set(e=>{if(e.warden){e.state='SLAM';e.f=24;e.plan='slam';}else{e.state='ATK_H';e.f=10;}});snap('strike');
  return {fails,R,shots};
});
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
if(errors.length)r.fails.push('page errors '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({passed:!r.fails.length,fails:r.fails,results:r.R,shots:Object.keys(r.shots)},null,2)+'\n');
console.log(JSON.stringify(r.R));
if(r.fails.length){console.error('FAIL\n'+r.fails.join('\n'));process.exit(1);}
console.log('verify-art-v3420: all checks passed');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
