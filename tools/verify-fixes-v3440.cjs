// v3.44.0 [TEST-347] Stage 6 overhaul: the cast keeps its own picture while burning, knockdown cells at the standing
// size, bodies resting on the floor, cut-ins at their own proportions, robots that recover after a shot, and the
// warden's barrage.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/fixes-v3440');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const r=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  const fails=[],R={},shots={};
  const check=(ok,name,detail)=>{if(!ok)fails.push(name+(detail!==undefined?' '+JSON.stringify(detail):''));};
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;fighterVoice.playCry=()=>false;
  for(const k of ['playGatling','playHit','playGrapple','playSwing','playRobotDeploy','playRobotDown','playCue','playFlame','playPrisonSiren'])sound[k]=()=>{};
  game.awaitStart=false;
  const snap=(name,q=.85)=>{game.draw();shots[name]=canvas.toDataURL('image/jpeg',q).split(',')[1];};
  const start=()=>{input.keys={};input.just={};game.startStreet(0,5);const s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];s.props=[];return s;};
  let s=start();
  // v4.0.1 [TEST-424] Compared as numbers, so 4.x and later pass too.
  {const [a,b]=STREET.version.split('.').map(Number);check(a>3||(a===3&&b>=44),'version 3.44.0 or later',STREET.version);}
  const kinds=['guard','enforcer','inmate','shanker','chainbrute','automaton','gunbot','heavybot','bg_luka','bg_misha','boss'];
  const body={guard:'guard',enforcer:'enforcer',inmate:'inmate',shanker:'shanker',chainbrute:'chainbrute',automaton:'robot',gunbot:'gunbot',heavybot:'heavybot',bg_luka:'luka',bg_misha:'misha',boss:'warden'};
  const es=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));
  const pose=(e,state,f=0,extra={})=>{e.state=state;e.f=f;e.z=0;e.plan=null;e.dead=false;e.flashTimer=0;e.burnTicks=0;e.blueBurnTicks=0;e.attack=null;Object.assign(e,extra);return BeltArt.prisonCell(e);};

  // 1. Burning: every Stage 6 body stays itself.
  const pad=document.createElement('canvas');pad.width=700;pad.height=520;const g=pad.getContext('2d',{willReadFrequently:true});
  const drawn=(e)=>{const log=[],orig=g.drawImage;g.drawImage=function(img){log.push(img);return orig.apply(this,arguments);};
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,700,520);const x=e.x,y=e.y;e.x=350;e.y=440;try{e.render(g);}finally{e.x=x;e.y=y;g.drawImage=orig;}g.setTransform(1,0,0,1,0,0);return log;};
  const own=(k)=>{const raw=BeltArt.prisonSheets.get('burn-'+body[k]);return [raw,BeltArt.prisonVariant(k,raw,':burn-'+body[k])];}; // v3.45.0: the scorched sheet of the same body
  for(const k of kinds)for(const fire of ['burnTicks','blueBurnTicks'])for(const st of ['KNOCKDOWN','HIT_AIR']){
    const e=es[k];pose(e,st,6,{[fire]:60,burnDirection:1});
    check(BeltArt.drawBurn(e,g)===false,k+' '+fire+' '+st+': the generic burn picture is not used');
    const imgs=drawn(e);check(imgs.length===1&&own(k).includes(imgs[0]),k+' '+fire+' '+st+': drawn from its own scorched knockdown sheet',imgs.length);}
  {const e=es.bg_luka;pose(e,'KNOCKDOWN',6);drawn(e);const plain=g.getImageData(0,0,700,520).data;pose(e,'KNOCKDOWN',6,{burnTicks:60});drawn(e);const hot=g.getImageData(0,0,700,520).data;
    let diff=0,lit=0;for(let i=0;i<plain.length;i+=4){if(Math.abs(plain[i]-hot[i])>24)diff++;if(hot[i]>200&&hot[i+2]<120&&hot[i+3]>60)lit++;}
    R.burn={changed:diff,flame:lit};check(diff>1500&&lit>200,'the burning body is scorched and has flames on it',R.burn);}
  // other stages keep their burn pictures
  {const s2=(input.keys={},game.startStreet(0,0),game.street);s2.intro=0;const m=s2.spawnEnemy(Object.keys(STREET.enemies)[0],300,560);m.state='KNOCKDOWN';m.f=6;m.burnTicks=60;m.burnDirection=1;
    check(!m.prisonRole&&BeltArt.drawBurn(m,g)===true,'stage 1 enemies still use the fire atlas');s=start();for(const k of kinds)es[k]=s.spawnEnemy(k,s.camera+200,560);}

  // 2. Size: the knockdown cells match the standing figure.
  const box=(e)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,700,520);g.translate(350,440);e.facing=1;BeltArt.drawPrisonSheet(e,g);g.setTransform(1,0,0,1,0,0);
    const d=g.getImageData(0,0,700,520).data;let x0=700,x1=-1,y0=520,y1=-1;
    for(let y=0;y<520;y++)for(let x=0;x<700;x++)if(d[(y*700+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    return {w:x1-x0+1,h:y1-y0+1,bottom:y1-440,diag:Math.hypot(x1-x0,y1-y0)};};
  R.size={};
  for(const k of kinds){const e=es[k];pose(e,'IDLE');const idle=box(e);pose(e,'HIT_AIR',4);const air=box(e);pose(e,'KNOCKDOWN',6);const lie=box(e);pose(e,'WAKEUP',6);const up=box(e);
    R.size[k]={idle:idle.h,air:air.h,lie:lie.w,up:up.h,drop:lie.bottom};
    check(air.h>idle.h*(['enforcer','gunbot','heavybot'].includes(k)?0.74:0.84)&&air.h<idle.h*1.16,k+' in the air is as big as standing',[air.h,idle.h]); /* v3.47.0: the three bodies of prison-v3470 fly flatter (same length lying: 217 px against 218 standing) */
    check(lie.w>idle.h*0.78&&lie.w<idle.h*1.16,k+' lying is as long as it is tall',[lie.w,idle.h]);
    check(up.h>idle.h*0.6&&up.h<idle.h*0.93,k+' getting up',[up.h,idle.h]);
    check(lie.bottom>=6&&lie.bottom<=12,k+' rests across its shadow, below the sole line',lie.bottom);
    check(Math.abs(idle.bottom)<=2&&Math.abs(up.bottom)<=2,k+' feet on the sole line',[idle.bottom,up.bottom]);}
  // the shadow of a lying body is long
  {const e=es.guard;const ell=[],orig=g.ellipse;g.ellipse=function(x,y,rx,ry){ell.push([rx,ry]);return orig.apply(this,arguments);};
    pose(e,'IDLE');const x=e.x,y=e.y;e.x=350;e.y=440;e.render(g);const stand=ell[0][0];ell.length=0;pose(e,'KNOCKDOWN',6);e.render(g);const flat=ell[0][0];g.ellipse=orig;e.x=x;e.y=y;g.setTransform(1,0,0,1,0,0);
    R.shadow={stand,flat};check(flat>stand*1.8,'a lying body has a long shadow',R.shadow);}

  // 3. Windup and shot cells.
  {let c=pose(es.automaton,'WINDUP',6,{plan:'punch'});check(c.sheet==='melee-robot'&&c.idx===0,'a robot about to punch raises its fist',c);
    c=pose(es.gunbot,'WINDUP',6,{plan:'robot_shot'});check(c.sheet==='shoot-gunbot'&&c.idx===0,'a robot about to shoot aims (v3.45.0: shoot-robot cell 0, v3.47.0: shoot-gunbot)',c);
    c=pose(es.boss,'WINDUP',6,{plan:'slam'});check(c.sheet==='melee-warden'&&c.idx===0,'the warden about to slam raises the gun',c);
    c=pose(es.boss,'WINDUP',6,{plan:'gatling_burst'});check(c.sheet==='warden'&&c.idx===3,'the warden about to fire aims',c);
    const seq=[1,3,13,25].map(f=>pose(es.gunbot,'ATK_H',f,{plan:'robot_shot'}).idx);check(seq.join()==='1,1,2,0','the shot fires, the gun comes back, then it stands (v3.45.0: shoot-robot 1, 2, then the base sheet)',seq);}

  // 4. A robot that fired goes on fighting.
  {s=start();const bot=s.spawnEnemy('gunbot',s.camera+300,560);s.player.x=s.camera+620;s.player.y=560;const states=[];
    for(let i=0;i<170;i++){s.player.hp=s.player.maxHp;s.player.invuln=0;s.update();states.push(bot.state);}
    const runs=[];for(const st of states){if(runs.length&&runs[runs.length-1][0]===st)runs[runs.length-1][1]++;else runs.push([st,1]);}
    R.robot=runs.map(x=>x.join('x')).join(',');
    const shots=runs.filter(x=>x[0]==='ATK_H');check(shots.length>=2&&shots.every(x=>x[1]<=36),'the gunbot fires, recovers and fires again',R.robot);}

  // 5. Cut-ins keep the proportions of the painting.
  for(const [stage,id] of [[5,'v3440-cutin-warden'],[6,'v3440-cutin-twins']]){s=start();const img=BeltArt.images.get(id),calls=[],orig=ctx.drawImage;
    ctx.drawImage=function(im,...a){if(im===img)calls.push(a);return orig.call(this,im,...a);};
    s.triggerBossCutIn(stage,'WARNING','TITLE','sub','#ff4455',110);s.bossCutIn.age=50;try{game.draw();}finally{ctx.drawImage=orig;}
    const a=calls[0]||[];R['cutin'+stage]=a;
    check(calls.length===1&&a.length===8&&Math.abs(a[6]/a[2]-a[7]/a[3])<0.01&&a[6]/a[2]<=1.01,'cut-in '+stage+' is not stretched or enlarged',a);
    check(a[1]>=0&&a[1]+a[3]<=img.height&&a[4]+a[6]>=1279,'cut-in '+stage+' band lies inside the painting and reaches the right edge',a);
    s.bossCutIn.age=50;snap('cutin-'+stage);}

  // 6. The warden's barrage.
  {s=start();const w=s.spawnEnemy('boss',s.camera+300,560);w.facing=1;s.player.x=s.camera+1000;s.player.y=600;w.plan='gatling_burst';w.gatlingShots=10;w.pose('GATLING_FIRE');
    let real=0,extra=0;for(let i=0;i<17;i++){w.f++;s.tick++;const n=s.prisonBullets.length,m=s.prisonTracers.length;s.enemyAI(w);real+=s.prisonBullets.length-n;extra+=s.prisonTracers.length-m;s.updatePrisonCombat();}
    R.barrage={real,extra,flash:w.muzzleFlash};check(real===4&&extra===8,'four rounds in 17 frames as before, two tracers more a round',R.barrage);
    check(s.prisonBullets.every(q=>!q.cosmetic)&&s.prisonTracers.every(q=>q.cosmetic),'tracers are kept apart from the real rounds');
    snap('gatling');
    // a tracer never hurts
    const pl=s.player,hp=pl.hp;s.prisonBullets=[];s.prisonTracers=[{x:pl.x,y:pl.y,vx:1,vy:0,damage:0,color:'#fff',age:0,maxAge:30,hit:false,cosmetic:true}];pl.invuln=0;s.updatePrisonCombat();
    check(pl.hp===hp&&pl.state!=='HIT_STAND','a tracer hits nothing');}

  // Pictures for the eye.
  {s=start();const ks=['guard','inmate','shanker','chainbrute','automaton','heavybot','bg_luka','bg_misha','boss'];
    const list=ks.map((k,i)=>s.spawnEnemy(k,s.camera+130+(i%5)*240+(i>=5?120:0),i<5?520:640));s.player.x=s.camera-300;
    list.forEach((e,i)=>{e.state='KNOCKDOWN';e.f=8;e.facing=i%2?1:-1;if(i%3===1)e.burnTicks=60;if(i%3===2)e.blueBurnTicks=60;e.animTick=7+i*3;});snap('lying-and-burning');
    list.forEach((e,i)=>{e.burnTicks=e.blueBurnTicks=0;e.state='HIT_AIR';e.f=4;e.z=70;});snap('airborne');}
  return {fails,R,shots};
});
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
if(errors.length)r.fails.push('page errors '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({passed:!r.fails.length,fails:r.fails,results:r.R,shots:Object.keys(r.shots)},null,2)+'\n');
console.log(JSON.stringify(r.R));
if(r.fails.length){console.error('FAIL\n'+r.fails.join('\n'));process.exit(1);}
console.log('verify-fixes-v3440: all checks passed');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
