// v3.45.0 [TEST-358] The 33 pictures of assets/belt/art/prison-v3440: wide cut-ins, shooting cells, knockdown sheets at
// standing scale, scorched cells, robot wreck, the warden's fall and Phase 2 look, gatling effects, drop pods and
// breathing cells.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/art-v3450');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const doc=fs.readFileSync('ai_studio_code.html','utf8');
const manifest=JSON.parse(fs.readFileSync('assets/belt/art/manifest.json','utf8'));
const r=await p.evaluate(async({docVersion})=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  const fails=[],R={},shots={};
  const check=(ok,name,detail)=>{if(!ok)fails.push(name+(detail!==undefined?' '+JSON.stringify(detail):''));};
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;fighterVoice.playCry=()=>false;
  for(const k of ['playGatling','playHit','playGrapple','playSwing','playRobotDeploy','playRobotDown','playCue','playFlame','playPrisonSiren'])sound[k]=()=>{};
  game.awaitStart=false;
  const snap=(name,q=.85)=>{game.draw();shots[name]=canvas.toDataURL('image/jpeg',q).split(',')[1];};
  const start=()=>{input.keys={};input.just={};game.startStreet(0,5);const s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];s.props=[];return s;};
  let s=start();
  check(STREET.version===docVersion,'document and engine version agree',[STREET.version,docVersion]);
  const names=['guard','inmate','robot','warden','luka','misha','shanker','chainbrute'];
  const kinds=['guard','enforcer','inmate','shanker','chainbrute','automaton','gunbot','heavybot','bg_luka','bg_misha','boss'];
  const body={guard:'guard',enforcer:'enforcer',inmate:'inmate',shanker:'shanker',chainbrute:'chainbrute',automaton:'robot',gunbot:'gunbot',heavybot:'heavybot',bg_luka:'luka',bg_misha:'misha',boss:'warden'};
  const P=BeltArt.prisonSheets;

  // 1. Every delivered sheet is loaded at the expected size.
  {const want={'shoot-robot':[3,1],'fire-warden':[4,1],'wreck-robot':[4,1],'defeat-warden':[4,1],'warden-p2':[3,2],'walk-warden-p2':[3,2],'fx-gatling':[4,2],'fx-droppod':[3,1]};
    for(const n of names){want['burn-'+n]=[3,1];want['idle-'+n]=[3,1];}
    for(const [k,[c,rw]] of Object.entries(want)){const img=P.get(k);check(!!img&&img.width===c*384&&img.height===rw*384,k+' loaded as '+c+'x'+rw+' cells',img&&[img.width,img.height]);}
    for(const id of ['v3440-cutin-warden','v3440-cutin-twins']){const img=BeltArt.images.get(id);check(!!img&&img.width===1600&&img.height===320,id+' is 1600 x 320',img&&[img.width,img.height]);}
    check(Object.values(BeltArt.prisonDownScale).every(v=>v===1)&&BeltArt.prisonMeleeScale.warden===1,'the per-sheet enlargement of v3.44.0 is gone',[BeltArt.prisonDownScale,BeltArt.prisonMeleeScale]);}

  const es=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));
  const pose=(e,state,f=0,extra={})=>{e.state=state;e.f=f;e.z=0;e.plan=null;e.dead=false;e.flashTimer=0;e.burnTicks=0;e.blueBurnTicks=0;e.attack=null;e.enraged=false;e.wreckSeq=false;e.defeatSeq=false;e.animTick=0;Object.assign(e,extra);return BeltArt.prisonCell(e);};
  const pad=document.createElement('canvas');pad.width=700;pad.height=520;const g=pad.getContext('2d',{willReadFrequently:true});
  const box=(e)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,700,520);const x=e.x,y=e.y;e.x=350;e.y=440;try{BeltArt.drawPrisonSheet(e,(g.save(),g.translate(350,440),g.scale(e.scale,e.scale),g));}finally{g.restore();e.x=x;e.y=y;}
    const d=g.getImageData(0,0,700,520).data;let x0=700,x1=-1,y0=520,y1=-1;for(let yy=0;yy<520;yy++)for(let xx=0;xx<700;xx++)if(d[(yy*700+xx)*4+3]>40){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}
    return {w:x1-x0+1,h:y1-y0+1,bottom:y1-440,left:x0-350,right:x1-350};};

  // 2. Shooting.
  {let c=pose(es.gunbot,'WINDUP',5,{plan:'robot_shot'});check(c.sheet==='shoot-gunbot'&&c.idx===0,'gunbot aims with cell 0 of its shooting sheet (v3.47.0: shoot-gunbot)',c);
    const seq=[0,8,9,23,24,33].map(f=>{const q=pose(es.gunbot,'ATK_H',f,{plan:'robot_shot'});return q.sheet+':'+q.idx;});
    check(seq.join()==='shoot-gunbot:1,shoot-gunbot:1,shoot-gunbot:2,shoot-gunbot:2,gunbot:0,gunbot:0','gunbot: fire, recover, stand',seq);
    c=pose(es.automaton,'ATK_H',8);check(c.sheet==='melee-robot','a punching robot still uses the punch sheet',c);
    // the warden: fire cell on the frame of every round, recoil between, A and B alternate
    const w=es.boss,cells=[];for(let f=1;f<=20;f++)cells.push(pose(w,'GATLING_FIRE',f,{plan:'gatling_burst'}).idx);
    check(cells.join('')==='00111'+'22333'+'00111'+'22333','warden burst: fire A, recoil, fire B, recoil every five frames',cells.join(''));
    const sup=[];for(let f=1;f<=8;f++)sup.push(pose(w,'GATLING_SWEEP',f,{plan:'super_warden'}).idx);check(sup.join('')==='00112233','super barrage: four-frame rhythm',sup.join(''));
    check(pose(w,'GATLING_FIRE',1,{plan:'gatling_burst'}).sheet==='fire-warden','Phase 1 fires from fire-warden');
    const q=pose(w,'GATLING_FIRE',1,{plan:'gatling_burst',enraged:true});check(q.sheet==='fire-warden-p2'&&q.idx===0,'Phase 2 fires from its own sheet (v3.46.0: fire-warden-p2)',q);
    // the muzzle of the firing cells stays where the rounds leave (STREET.prisonMuzzle)
    for(const face of [1,-1]){const e=es.boss;pose(e,'GATLING_FIRE',1,{plan:'gatling_burst'});e.facing=face;const bb=box(e);const tip=face>0?bb.right:-bb.left;
      check(Math.abs(tip-STREET.prisonMuzzle.warden)<=24,'warden muzzle facing '+face+' is at the bullet origin',[tip,STREET.prisonMuzzle.warden]);}
    for(const face of [1,-1]){const e=es.gunbot;pose(e,'ATK_H',2,{plan:'robot_shot'});e.facing=face;const bb=box(e);const tip=face>0?bb.right:-bb.left;
      check(Math.abs(tip-STREET.prisonMuzzle.robot)<=24,'gunbot muzzle facing '+face+' is at the bullet origin',[tip,STREET.prisonMuzzle.robot]);}}

  // 3. Knockdown sheets at standing scale, drawn 1:1.
  {R.size={};for(const k of kinds){const e=es[k];e.facing=1;pose(e,'WALK_F',0,{gait:0});const idle=box(e);pose(e,'KNOCKDOWN',6);const lie=box(e);pose(e,'HIT_AIR',4);const air=box(e);
      R.size[k]={stand:idle.h,lie:lie.w,air:air.h};
      check(BeltArt.prisonCell(pose(e,'KNOCKDOWN',6)&&e).scale===1,k+' knockdown cells are drawn at 1:1');
      check(lie.w>idle.h*0.84&&lie.w<idle.h*1.1,k+' lying is as long as he stands tall',[lie.w,idle.h]);
      check(lie.bottom>=6&&lie.bottom<=(k==='boss'?14:12),k+' lies across its shadow',lie.bottom);}
    const w=es.boss;pose(w,'IDLE');const st=box(w);pose(w,'SLAM',20,{plan:'slam'});const sl=box(w);
    check(BeltArt.prisonCell(w).sheet==='melee-warden'&&sl.h>st.h*0.75&&sl.h<st.h*1.12,'warden slam at standing scale',[sl.h,st.h]);}

  // 4. Scorched cells.
  {for(const k of kinds)for(const fire of ['burnTicks','blueBurnTicks']){const e=es[k];
      let c=pose(e,'HIT_AIR',4,{[fire]:60});check(c.sheet==='burn-'+body[k]&&c.idx===0&&c.burnt,k+' '+fire+' in the air: burn cell 0',c);
      c=pose(e,'KNOCKDOWN',6,{[fire]:60});check(c.sheet==='burn-'+body[k]&&c.idx===1&&c.lying,k+' '+fire+' on the floor: burn cell 1',c);
      if(!e.robot){c=pose(e,'DEAD',25,{[fire]:30,dead:true});check(c.sheet==='burn-'+body[k]&&c.idx===2,k+' '+fire+' dead: burnt-out cell 2',c);}}
    const c=pose(es.guard,'KNOCKDOWN',6);check(c.sheet==='down-guard','not burning: the ordinary knockdown sheet',c);
    // the lighter tint: a burnt cell is drawn brighter than the v3.44.0 tint would make it
    const calls=[],orig=g.drawImage;let filt='';g.drawImage=function(){filt=g.filter;return orig.apply(this,arguments);};
    try{pose(es.guard,'KNOCKDOWN',6,{burnTicks:60});box(es.guard);}finally{g.drawImage=orig;}
    check(filt==='none','v3.46.0: the repainted scorched cells get no tint',filt);}

  // 5. Robot wreck.
  {s=start();const bot=s.spawnEnemy('automaton',s.camera+500,560);bot.hp=1;bot.facing=1;const kills=s.kills;
    s.hurt(bot,60,-1,false,'strike');
    check(bot.dead&&bot.state==='DEAD'&&bot.z===0&&bot.wreckSeq===true&&s.kills===kills+1,'a robot destroyed on its feet breaks down on the spot',[bot.state,bot.dead,bot.z,bot.wreckSeq]);
    const seq=[0,4,5,10,11,16,17,40].map(f=>{bot.f=f;const c=BeltArt.prisonCell(bot);return c.sheet==='wreck-robot'?c.idx:-1;});
    check(seq.join()==='0,0,1,1,2,2,3,3','wreck cells play once: 0 1 2 3',seq);
    bot.f=5;check(!BeltArt.prisonCell(bot).lying,'kneeling wreck is not yet flat');bot.f=20;check(BeltArt.prisonCell(bot).lying,'the last cell is flat');
    // launched: flies as before, lands as the wreck
    const b2=s.spawnEnemy('gunbot',s.camera+700,560);b2.hp=1;b2.z=40;s.hurt(b2,60,1,true,'strike');
    check(!b2.dead&&b2.state==='HIT_AIR','a robot hit in the air still flies',[b2.state,b2.dead]);
    for(let i=0;i<80&&!b2.dead;i++)s.updateActor(b2);
    const c=BeltArt.prisonCell(b2);check(b2.dead&&b2.wreckSeq===false&&c.sheet==='wreck-'+BeltArt.prisonBodyKey(b2)&&c.idx===3,'and lands as the finished wreck',[b2.dead,b2.wreckSeq,c.sheet,c.idx]);
    // a man still flies
    const m=s.spawnEnemy('guard',s.camera+300,560);m.hp=1;s.hurt(m,60,1,false,'strike');check(!m.dead&&m.state==='HIT_AIR','a guard at 0 HP is still knocked into the air',[m.state,m.dead]);
    // grabbed robots are left to the throw
    const b3=s.spawnEnemy('automaton',s.camera+900,560);b3.hp=1;b3.state='GRABBED';b3.invuln=0;const was=b3.dead;s.hurt(b3,60,1,false,'strike');check(b3.dead===was,'a grabbed robot is not wrecked in the hand');}

  // 6. The warden: Phase 2 sheets and the fall.
  {s=start();const w=s.spawnEnemy('boss',s.camera+500,560);w.facing=1;
    let c=pose(w,'IDLE');check(c.sheet==='idle-warden'&&!c.p2,'Phase 1 idle breathes',c);
    c=pose(w,'IDLE',0,{enraged:true});check(c.sheet==='idle-warden-p2'&&c.idx===0&&c.p2,'Phase 2 idle (v3.46.0: idle-warden-p2)',c);check(BeltArt.prisonBreathes(w),'v3.46.0: Phase 2 breathes from its own cells');
    c=pose(w,'WALK_F',0,{enraged:true,gait:30});check(c.sheet==='walk-warden-p2','Phase 2 walk',c);
    c=pose(w,'GATLING_AIM',3,{enraged:true});check(c.sheet==='aim-warden-p2'&&c.idx===0,'Phase 2 aim (v3.46.0: aim-warden-p2)',c);
    c=pose(w,'HIT_STAND',3,{enraged:true});check(c.sheet==='hit-warden-p2'&&c.idx===0,'Phase 2 recoil (v3.46.0: hit-warden-p2)',c);
    // changing in mid-stride keeps the cell and the outline
    pose(w,'WALK_F',0,{gait:47});const c1=BeltArt.prisonCell(w),b1=box(w);w.enraged=true;const c2=BeltArt.prisonCell(w),b2=box(w);
    check(c1.idx===c2.idx&&c1.pivot===c2.pivot&&Math.abs(b1.h-b2.h)<=2&&Math.abs(b1.bottom-b2.bottom)<=1&&Math.abs(b1.left-b2.left)<=3,'the change to Phase 2 in mid-stride does not jump',[c1.idx,c2.idx,b1,b2]);
    // real trigger
    pose(w,'IDLE');w.hp=w.maxHp*0.5;w.cooldown=0;s.player.x=w.x+400;s.player.y=w.y;s.enemyAI(w);check(w.enraged&&BeltArt.prisonP2(w),'below 55 % HP the warden is enraged and shows Phase 2');
    // the fall
    s=start();const v=s.spawnEnemy('boss',s.camera+500,560);v.enraged=true;v.hp=1;v.invuln=0;s.player.x=v.x-80;s.player.y=v.y;
    s.hurt(v,80,1,true,'strike');
    check(!!s.finale&&v.dead&&v.defeatSeq===true&&v.z===0,'the last blow on the floor starts the fall, not a flight',[!!s.finale,v.dead,v.defeatSeq,v.z,v.state]);
    const seq=[0,5,6,12,13,18,19,50].map(f=>{v.f=f;const q=BeltArt.prisonCell(v);return q.sheet==='defeat-warden-p2'?q.idx:-1;});
    check(seq.join()==='0,0,1,1,2,2,3,3','defeat cells play once: 0 1 2 3 (v3.46.0: an enraged warden falls in defeat-warden-p2)',seq);
    v.f=0;let frames=0;while(s.finale&&s.finale.phase==='slow'&&frames<400){s.updateFinale();frames++;}
    check(s.finale&&s.finale.phase==='victory','the finale still reaches the victory phase',[frames,s.finale&&s.finale.phase]);
    {const c=BeltArt.prisonCell(v);let alpha=1;const orig=ctx.drawImage;ctx.drawImage=function(img){if(img&&img.width===1536)alpha=ctx.globalAlpha;return orig.apply(this,arguments);};try{v.render(ctx);}finally{ctx.drawImage=orig;}
      check(v.f>=19&&c.idx===3&&c.lying&&alpha===1,'at the end of the slow motion he lies there and has not faded',[v.f,c.idx,alpha]);}
    snap('warden-defeated');
    // thrown from the air he lands as before
    s=start();const t=s.spawnEnemy('boss',s.camera+500,560);t.hp=0;t.z=90;t.pose('HIT_AIR');t.vz=4;t.knockX=5;s.beginFinale(t);
    check(!t.dead&&t.state==='HIT_AIR','a warden finished in the air keeps flying',[t.dead,t.state]);}

  // 7. Gatling effects: pictures only.
  {s=start();const w=s.spawnEnemy('boss',s.camera+300,560);w.facing=1;s.player.x=s.camera+1000;s.player.y=300;s.player.invuln=999;
    w.plan='gatling_burst';w.gatlingShots=10;w.pose('GATLING_FIRE');let real=0;
    for(let i=0;i<17;i++){w.f++;const n=s.prisonBullets.length;s.enemyAI(w);real+=s.prisonBullets.length-n;s.updatePrisonCombat();}
    check(real===4,'four real rounds in 17 frames, as in v3.44.0',real);
    check(s.prisonCasings.length===4&&s.prisonCasings.every(q=>q.i>=0&&q.i<3),'one painted casing a round',s.prisonCasings.length);
    for(let i=0;i<60;i++)s.updatePrisonCombat();
    check(s.prisonTracers.length===0&&s.prisonCasings.length===0,'tracers and casings are cleared',[s.prisonTracers.length,s.prisonCasings.length]);
    s.prisonTracers=[{x:500,y:560,vx:10,vy:0,age:0,maxAge:2,cosmetic:true}];s.prisonImpacts=[];s.updatePrisonCombat();s.updatePrisonCombat();
    check(s.prisonImpacts.length===1&&s.prisonImpacts[0].floor===true,'a spent tracer leaves sparks on the floor',s.prisonImpacts);
    for(let i=0;i<10;i++)s.updatePrisonCombat();check(s.prisonImpacts.length===0,'sparks last nine frames');
    const pl=s.player,hp=pl.hp;pl.invuln=0;s.prisonImpacts=[{x:pl.x,y:pl.y,age:0,floor:true}];s.prisonCasings=[{x:pl.x,y:pl.y,h:0,vx:0,vh:0,rot:0,vr:0,age:0,i:0}];s.updatePrisonCombat();check(pl.hp===hp,'sparks and casings hit nothing');
    // drawn from the sheet
    const fx=BeltArt.prisonSheets.get('fx-gatling');let n=0;const orig=ctx.drawImage;ctx.drawImage=function(img){if(img===fx)n++;return orig.apply(this,arguments);};
    try{w.muzzleFlash=4;w.state='GATLING_FIRE';s.prisonTracers=[{x:w.x+300,y:560,vx:14,vy:0,age:3,maxAge:30,cosmetic:true}];s.prisonImpacts=[{x:w.x+500,y:560,age:1,floor:true}];s.drawPrisonCombat(ctx);}finally{ctx.drawImage=orig;}
    check(n===4,'muzzle fire, tracer, sparks and casing come from fx-gatling',n);
    n=0;ctx.drawImage=function(img){if(img===fx)n++;return orig.apply(this,arguments);};
    try{w.enraged=true;w.muzzleFlash=4;s.prisonTracers=[];s.prisonImpacts=[];s.prisonCasings=[];s.drawPrisonCombat(ctx);}finally{ctx.drawImage=orig;}
    check(n===1,'v3.46.0: Phase 2 gets the painted muzzle fire like Phase 1',n);}

  // 8. Drop pods.
  {s=start();const w=s.spawnEnemy('boss',s.camera+200,470);w.cooldown=999;s.player.x=s.camera+640;s.player.y=560;
    const n=s.deployWardenRobots(w,2),bots=s.enemies.filter(e=>e.robot);check(n===2&&bots.length===2&&bots.every(e=>e.state==='DROP'),'two robots are dropped',n);
    const pod=BeltArt.prisonSheets.get('fx-droppod');const count=()=>{let k=0,body=0;const orig=ctx.drawImage;ctx.drawImage=function(img){if(img===pod)k++;else if(img&&img.width>=1152&&img.height>=384&&img!==pod)body++;return orig.apply(this,arguments);};try{s.drawPrisonCombat(ctx);for(const e of bots)e.render(ctx);}finally{ctx.drawImage=orig;}return [k,body];};
    for(let i=0;i<10;i++)s.updatePrisonCombat();let c=count();check(c[0]===2&&c[1]===0,'falling: two pods, the robots inside are not drawn',c);snap('pods-falling');
    let guard=0;while(bots.some(e=>e.state==='DROP')&&guard++<80)s.updatePrisonCombat();
    check(s.prisonPods.length===2&&bots.every(e=>e.podHide>0&&e.z===0),'landing leaves two pods and keeps the robots hidden a moment',[s.prisonPods.length,bots.map(e=>e.podHide)]);
    for(let i=0;i<9;i++)s.updatePrisonCombat();c=count();check(c[0]===2&&c[1]===2,'the pods open and the robots stand in them',c);snap('pods-open');
    for(let i=0;i<170;i++)s.updatePrisonCombat();check(s.prisonPods.length===0,'the shells are cleared after 170 frames',s.prisonPods.length);}

  // 9. Breathing cells replace the stretch of render().
  {s=start();for(const k of kinds){const e=s.spawnEnemy(k,s.camera+600,560);const seen=new Set();for(let t=0;t<56;t+=14){const c=pose(e,'IDLE',0,{animTick:t});check(c.sheet==='idle-'+body[k],k+' idles on its breathing sheet',c);seen.add(c.idx);}
      check(seen.size===3,k+' shows the three breathing cells',[...seen]);check(BeltArt.prisonBreathes(e),k+' breathes by picture');
      e.animTick=0;const a=box(e);e.animTick=14;const bb=box(e);check(a.bottom===bb.bottom,k+' feet stay on the same line while breathing',[a.bottom,bb.bottom]);}
    const hero=s.player;check(!BeltArt.prisonBreathes(hero),'heroes keep their own breathing');}

  // 10. Cut-ins: the whole band at 5:1.
  {for(const [stage,id] of [[5,'v3440-cutin-warden'],[6,'v3440-cutin-twins']]){const img=BeltArt.images.get(id),calls=[],orig=ctx.drawImage;
      ctx.drawImage=function(im){if(im===img)calls.push([].slice.call(arguments,1));return orig.apply(this,arguments);};
      try{BeltArt.drawBossCutIn(ctx,stage,'K','TITLE','sub','#f45',0.5);}finally{ctx.drawImage=orig;}
      const a=calls[0]||[];check(calls.length===1&&a[0]===0&&a[1]===0&&a[2]===1600&&a[3]===320,'cut-in '+stage+': the whole painting is shown',a);
      check(Math.abs(a[6]/a[7]-5)<0.02,'cut-in '+stage+' keeps 5:1',[a[6],a[7]]);
      check(a[4]+a[6]>=1280&&a[4]+a[6]*0.4>=560,'cut-in '+stage+': reaches the right edge, faces clear of the title',[a[4],a[6]]);}
    s=start();s.triggerBossCutIn(5,'WARNING / FINAL BOSS','WARDEN MALAKOV','絶海監獄の支配者','#ff4455',110);s.bossCutIn.age=50;snap('cutin-warden');
    s.triggerBossCutIn(6,'WARNING / STAGE 06 MID-BOSS','BLACKGATE LUKA & MISHA','悪の組織・新生双子執行官（極強）','#ff3898',110);s.bossCutIn.age=50;snap('cutin-twins');s.bossCutIn=null;}

  // Pictures for the eye.
  {s=start();s.player.x=s.camera-300;const mk=(k,x,y,fn)=>{const e=s.spawnEnemy(k,s.camera+x,y);e.facing=1;fn&&fn(e);return e;};
    [0,6,12,20].forEach((f,i)=>mk('automaton',110+i*170,520,e=>{e.dead=true;e.wreckSeq=true;e.state='DEAD';e.f=f;}));
    [0,7,14,22].forEach((f,i)=>mk('boss',120+i*190,650,e=>{e.enraged=true;e.dead=true;e.defeatSeq=true;e.state='DEAD';e.f=f;}));
    mk('gunbot',850,520,e=>{e.state='ATK_H';e.plan='robot_shot';e.f=3;});mk('boss',1080,520,e=>{e.enraged=true;});
    mk('inmate',900,650,e=>{e.state='KNOCKDOWN';e.burnTicks=60;});mk('bg_luka',1130,650,e=>{e.state='KNOCKDOWN';e.blueBurnTicks=60;});snap('wreck-defeat-burn');
    s=start();s.player.x=s.camera+640;s.player.y=640;s.player.invuln=999;const w1=s.spawnEnemy('boss',s.camera+150,520);w1.facing=1;const w2=s.spawnEnemy('boss',s.camera+1130,620);w2.facing=-1;w2.enraged=true;
    for(const w of [w1,w2]){w.plan='gatling_burst';w.gatlingShots=12;w.pose('GATLING_FIRE');}
    for(let i=0;i<26;i++){for(const w of [w1,w2]){w.f++;w.animTick++;s.enemyAI(w);}s.tick++;s.updatePrisonCombat();}snap('barrage');}
  return {fails,R,shots};
},{docVersion:(doc.match(/Version: (\d+\.\d+\.\d+)/)||[])[1]});
// files on disk
for(const [id,e] of Object.entries(manifest.sources||manifest.images||manifest)){if(e&&typeof e.file==='string'&&e.file.startsWith('prison-v3440/')&&!fs.existsSync(path.join('assets/belt/art',e.file)))r.fails.push('missing file for '+id);}
const used=new Set(JSON.stringify(manifest).match(/prison-v3440\/[\w.-]+/g)||[]),onDisk=fs.readdirSync('assets/belt/art/prison-v3440');
if(onDisk.length!==33)r.fails.push('prison-v3440 holds 33 files '+onDisk.length);
for(const f of onDisk)if(!f.startsWith('burn-')&&!used.has('prison-v3440/'+f))r.fails.push('delivered file not in the manifest: '+f);
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
if(errors.length)r.fails.push('page errors '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({passed:!r.fails.length,fails:r.fails,results:r.R,shots:Object.keys(r.shots)},null,2)+'\n');
console.log(JSON.stringify(r.R));
if(r.fails.length){console.error('FAIL\n'+r.fails.join('\n'));process.exit(1);}
console.log('verify-art-v3450: all checks passed');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
