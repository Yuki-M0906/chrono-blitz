// v3.47.0 [TEST-380] The pictures of assets/belt/art/prison-v3470: the enforcer, the gunbot and the heavy robot in
// sheets of their own, the warden's repainted hit / getting-up cells, the painted floor blows, plasma and hit sparks,
// the foreground of each area and the animated props, the reach of the painted weapons and the per-hero hold.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/art-v3470');fs.mkdirSync(out,{recursive:true});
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
  const start=(hero=0,stage=5)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];s.props=[];return s;};
  let s=start();
  check(STREET.version===docVersion,'document and engine version agree',[STREET.version,docVersion]);
  const P=BeltArt.prisonSheets;
  // every drawImage is recorded: which prison sheet, which source cell, where
  const nameOf=new Map([...P].map(([k,v])=>[v,k]));let log=[];
  const proto=CanvasRenderingContext2D.prototype,orig=proto.drawImage;
  proto.drawImage=function(img,...a){const n=nameOf.get(img);if(n)log.push({n,sx:a.length>=8?a[0]:0,sy:a.length>=8?a[1]:0,dx:a.length>=8?a[4]:a[0],alpha:this.globalAlpha});return orig.call(this,img,...a);};
  const draws=()=>{log=[];game.draw();return log;};
  const strip=document.createElement('canvas'),CW=400,CH=330;
  const begin=(n)=>{strip.width=CW*n;strip.height=CH;return strip.getContext('2d');};
  const grab=(g,i,cx,cy,label)=>{game.draw();const k=canvas.width/1280;g.drawImage(canvas,(cx-CW/2)*k,(cy-CH+60)*k,CW*k,CH*k,i*CW,0,CW,CH);g.fillStyle='#fff';g.font='15px sans-serif';g.fillText(label,i*CW+8,20);};
  const end=(name)=>{shots[name]=strip.toDataURL('image/jpeg',.88).split(',')[1];};
  const full=(name)=>{game.draw();shots[name]=canvas.toDataURL('image/jpeg',.85).split(',')[1];};
  const pad=document.createElement('canvas');pad.width=700;pad.height=520;const pg=pad.getContext('2d',{willReadFrequently:true});
  const box=(e)=>{pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,700,520);const x=e.x,y=e.y;e.x=350;e.y=440;try{BeltArt.drawPrisonSheet(e,(pg.save(),pg.translate(350,440),pg.scale(e.scale,e.scale),pg));}finally{pg.restore();e.x=x;e.y=y;}
    const d=pg.getImageData(0,0,700,520).data;let x0=700,x1=-1,y0=520,y1=-1;for(let yy=0;yy<520;yy++)for(let xx=0;xx<700;xx++)if(d[(yy*700+xx)*4+3]>40){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}
    let fx0=700,fx1=-1;for(let yy=y1-9;yy<=y1;yy++)for(let xx=0;xx<700;xx++)if(d[(yy*700+xx)*4+3]>40){if(xx<fx0)fx0=xx;if(xx>fx1)fx1=xx;}
    return {left:x0-350,right:x1-350,top:y0-440,bottom:y1-440,feet:[fx0-350,fx1-350]};};
  const pose=(e,state,f=0,extra={})=>{e.state=state;e.f=f;e.z=0;e.plan=null;e.dead=false;e.flashTimer=0;e.burnTicks=0;e.blueBurnTicks=0;e.attack=null;e.enraged=false;e.wreckSeq=false;e.defeatSeq=false;e.animTick=0;e.hitVariant=0;e.grabBy=null;Object.assign(e,extra);return BeltArt.prisonCell(e);};
  const tag=c=>c.sheet+':'+c.idx;
  const sx=()=>s.camera+640;

  // 1. The 39 sheets are loaded at the expected size.
  {const want={'attack-enforcer':[5,1],'shoot-gunbot':[3,1],'fx-slam':[4,2],'fx-plasma':[4,2],'fx-hit':[4,3],ambient:[4,4]};
    for(const n of ['enforcer','gunbot','heavybot']){want[n]=[3,2];want['walk-'+n]=[3,2];for(const k of ['idle','down','burn'])want[k+'-'+n]=[3,1];for(const k of ['hit','getup'])want[k+'-'+n]=[4,1];}
    for(const n of ['gunbot','heavybot']){want['melee-'+n]=[3,1];want['wreck-'+n]=[4,1];}
    for(const [k,[c,rw]] of Object.entries(want)){const img=P.get(k);check(!!img&&img.width===c*384&&img.height===rw*384,k+' loaded as '+c+'x'+rw+' cells',img&&[img.width,img.height]);}
    for(const k of ['fore-0','fore-1','fore-2','fore-3','fore-4','fore-5','fore-6','fore-6-p2']){const img=P.get(k);check(!!img&&img.width===2672&&img.height===641,k+' loaded at 2672 x 641',img&&[img.width,img.height]);}
    R.sheets=P.size;check(P.size===123,'123 prison sheets (84 of v3.46.0 + 39 of v3.47.0)',P.size);}

  // 2. The three enemies show their own cells in every state, without a recolour.
  {s.player.x=s.camera+60;s.player.y=700;
    const states=(k)=>{const robot=k!=='enforcer';const L=[['IDLE',0,{},'idle-'+k+':0'],['WALK_F',0,{gait:0},'walk-'+k+':0'],['HIT_STAND',2,{},'hit-'+k+':0'],['HIT_STAND',2,{hitVariant:1},'hit-'+k+':1'],['HIT_STAND',14,{},'hit-'+k+':2'],['GRABBED',0,{},'hit-'+k+':3'],
        ['HIT_AIR',3,{},'down-'+k+':0'],['KNOCKDOWN',2,{},'getup-'+k+':0'],['KNOCKDOWN',20,{},'down-'+k+':1'],['WAKEUP',2,{},'getup-'+k+':1'],['WAKEUP',7,{},'getup-'+k+':2'],['WAKEUP',12,{},'getup-'+k+':3'],
        ['HIT_AIR',3,{burnTicks:30},'burn-'+k+':0'],['KNOCKDOWN',20,{burnTicks:30},'burn-'+k+':1']];
      if(robot)L.push(['WINDUP',5,{},'melee-'+k+':0'],['ATK_H',2,{},'melee-'+k+':0'],['ATK_H',8,{},'melee-'+k+':1'],['ATK_H',20,{},'melee-'+k+':2'],['DEAD',2,{dead:true,wreckSeq:true},'wreck-'+k+':0'],['DEAD',8,{dead:true,wreckSeq:true},'wreck-'+k+':1'],['DEAD',14,{dead:true,wreckSeq:true},'wreck-'+k+':2'],['DEAD',30,{dead:true,wreckSeq:true},'wreck-'+k+':3'],['DEAD',30,{dead:true},'wreck-'+k+':3']);
      else L.push(['WINDUP',5,{},'attack-'+k+':0'],['ATK_H',1,{},'attack-'+k+':1'],['ATK_H',6,{},'attack-'+k+':2'],['ATK_H',15,{},'attack-'+k+':3'],['ATK_H',25,{},'attack-'+k+':4'],['DEAD',30,{dead:true},'down-'+k+':1'],['DEAD',30,{dead:true,burnTicks:5},'burn-'+k+':2']);
      if(k==='gunbot')L.push(['WINDUP',5,{plan:'robot_shot'},'shoot-gunbot:0'],['ATK_H',2,{plan:'robot_shot'},'shoot-gunbot:1'],['ATK_H',12,{plan:'robot_shot'},'shoot-gunbot:2'],['ATK_H',30,{plan:'robot_shot'},'gunbot:0']);
      return L;};
    BeltArt.prisonVariants.clear();
    for(const kind of ['enforcer','gunbot','heavybot']){
      s.enemies=[];const e=s.spawnEnemy(kind,sx(),600);e.facing=-1;
      check(BeltArt.prisonBodyKey(e)===kind,kind+' has a body of its own',BeltArt.prisonBodyKey(e));
      const L=states(kind),bad=[];
      for(const [st,f,x,want] of L){const c=pose(e,st,f,x);if(tag(c)!==want)bad.push([st,f,tag(c),want]);if(!P.has(c.sheet))bad.push(['missing',c.sheet]);}
      check(!bad.length,kind+': every state shows its own cell',bad);
      // the picture reaches the screen from that sheet
      for(const [st,f,x,want] of [L[0],L[5],L[8]]){pose(e,st,f,x);const d=draws().filter(q=>q.n===want.split(':')[0]);check(d.length===1&&d[0].sx===(+want.split(':')[1]%(P.get(d[0].n).width/384))*384,kind+' '+st+' is drawn from '+want,d);}
      const shown=['IDLE','WALK_F','WINDUP','ATK_H','ATK_H','HIT_STAND','GRABBED','KNOCKDOWN','WAKEUP','DEAD'];
      const pick=[['IDLE',0,{}],['WALK_F',0,{gait:20}],['WINDUP',5,{}],['ATK_H',kind==='enforcer'?6:8,{}],kind==='gunbot'?['ATK_H',2,{plan:'robot_shot'}]:['ATK_H',kind==='enforcer'?15:20,{}],['HIT_STAND',2,{}],['GRABBED',0,{}],['KNOCKDOWN',20,{}],['WAKEUP',7,{}],['DEAD',30,{dead:true,wreckSeq:true}]];
      const g=begin(pick.length);pick.forEach(([st,f,x],i)=>{const c=pose(e,st,f,x);grab(g,i,640,600,st+' f'+f+' '+tag(c));});end(kind);
      pose(e,'IDLE');
    }
    check(![...BeltArt.prisonVariants.keys()].some(k=>/^(gunbot|heavybot)/.test(k)),'no recoloured copy is made for the gunbot or the heavy robot',[...BeltArt.prisonVariants.keys()]);
    check(/a\.kind === 'enforcer' && cell\.key !== 'enforcer'/.test(String(BeltArt.drawPrisonSheet)),'the darkening filter is only for the guard standing in for the enforcer');
    // sizes: the enforcer and the heavy robot stay 1.15 times the guard / the robot, the gunbot is robot-sized
    s.enemies=[];const mk=(k)=>{const e=s.spawnEnemy(k,sx(),600);e.facing=1;pose(e,'IDLE');return box(e);};
    const hg=mk('guard'),he=mk('enforcer'),ha=mk('automaton'),hgb=mk('gunbot'),hh=mk('heavybot');
    R.heights={guard:-hg.top,enforcer:-he.top,automaton:-ha.top,gunbot:-hgb.top,heavybot:-hh.top};
    check(Math.abs(he.top/hg.top-1.15)<0.05,'the enforcer stands 1.15 times the guard',[he.top,hg.top]);
    check(Math.abs(hh.top/ha.top-1.15)<0.05,'the heavy robot stands 1.15 times the robot',[hh.top,ha.top]);
    check(Math.abs(hgb.top/ha.top-1)<0.05,'the gunbot stands as tall as the robot',[hgb.top,ha.top]);
    for(const b of [he,hgb,hh])check(Math.abs(b.bottom)<=3,'feet on the floor line',b);
    // the feet do not jump between getting up and standing
    for(const kind of ['enforcer','gunbot','heavybot']){s.enemies=[];const e=s.spawnEnemy(kind,sx(),600);e.facing=1;pose(e,'IDLE');const a=box(e);pose(e,'WAKEUP',12);const g2=box(e);
      check(Math.abs(a.feet[0]-g2.feet[0])<=6&&Math.abs(a.feet[1]-g2.feet[1])<=6,kind+': the last getting-up cell stands on the idle feet',[a.feet,g2.feet]);}
    // gunbot: the muzzle of the firing cell is where the bolt starts
    for(const face of [1,-1]){s.enemies=[];const e=s.spawnEnemy('gunbot',sx(),600);pose(e,'WINDUP',5,{plan:'robot_shot'});e.facing=face;const bb=box(e);const tip=face>0?bb.right:-bb.left;
      check(Math.abs(tip-STREET.prisonMuzzle.robot)<=8,'gunbot muzzle facing '+face+' at the bolt origin',[tip,STREET.prisonMuzzle.robot]);}
    // the line-up
    s.enemies=[];['guard','enforcer','automaton','gunbot','heavybot','chainbrute'].forEach((k,i)=>{const e=s.spawnEnemy(k,s.camera+170+i*190,600);e.facing=-1;pose(e,'IDLE');});full('lineup');}

  // 3. The enforcer's swing has a painted trail (fx-hit row 1) during the swing and the blow only.
  {s.enemies=[];const e=s.spawnEnemy('enforcer',sx(),600);e.facing=-1;
    const seq=[0,3,6,10,12,20].map(f=>{pose(e,'ATK_H',f);const d=draws().filter(q=>q.n==='fx-hit');return d.length?d[0].sx/384+'/'+d[0].sy/384:'-';});
    check(seq.join()==='0/1,1/1,2/1,3/1,-,-','slash cells 4-7 over frames 0-11 of the enforcer attack',seq);
    pose(e,'WINDUP',5);check(!draws().some(q=>q.n==='fx-hit'),'no trail in the windup');
    s.enemies=[];const g0=s.spawnEnemy('guard',sx(),600);pose(g0,'ATK_H',6);check(!draws().some(q=>q.n==='fx-hit'),'the guard keeps its own painted trail');}

  // 4. Floor blows: painted rings, crack and dust in Stage 6 only.
  {s=start();s.player.x=s.camera+80;s.player.y=700;
    const ring=(age,fx=true)=>{s.shockwaves=[{x:sx(),y:600,r:0,maxR:205,age:0,maxAge:20,color:'#ffad5c',fx}];s.prisonScars=[];for(let k=0;k<age;k++)s.ageImpactEffects();return draws().filter(q=>q.n==='fx-slam'&&q.sy===0).map(q=>q.sx/384);};
    check([1,6,11,16].map(a=>ring(a).join()).join('|')==='0|1|2|3','the four painted rings follow the age of the blow',[1,6,11,16].map(a=>ring(a)));
    check(ring(6,false).length===0,'a ring that is not a floor blow stays drawn (hero moves keep their colours)');
    s.shockwaves=[];s.prisonScars=[];s.addPrisonSlam(sx(),600,1.25);
    check(s.prisonScars.length===2,'a floor blow leaves a crack and dust',s.prisonScars.length);
    let d=draws().filter(q=>q.n==='fx-slam'&&q.sy===384).map(q=>q.sx/384).sort();
    check(d.join()==='0,1,2','fresh: burning crack over the cold one, first dust cell',d);
    for(let k=0;k<10;k++)s.ageImpactEffects();d=draws().filter(q=>q.n==='fx-slam'&&q.sy===384).map(q=>q.sx/384).sort();check(d.join()==='0,1,3','then the second dust cell',d);
    for(let k=0;k<30;k++)s.ageImpactEffects();d=draws().filter(q=>q.n==='fx-slam'&&q.sy===384).map(q=>q.sx/384).sort();check(d.join()==='1','then the cold crack alone',d);
    for(let k=0;k<120;k++)s.ageImpactEffects();check(s.prisonScars.length===0,'the crack is gone after 150 frames',s.prisonScars.length);
    // the warden's slam and a robot landing make one
    const w=s.spawnEnemy('boss',sx(),600);s.bossIntro=0;w.pose('SLAM');w.plan='slam';w.f=20;s.enemyAI(w);
    check(s.shockwaves.some(q=>q.fx)&&s.prisonScars.some(q=>q.kind==='crack'&&q.size===1.25),'the warden slam is a painted floor blow',[s.shockwaves.length,s.prisonScars.length]);
    const g=begin(6);[1,5,10,15,19,45].forEach((age,i)=>{s.enemies=[];s.shockwaves=[{x:sx(),y:600,r:0,maxR:205,age:0,maxAge:20,color:'#ffad5c',fx:true}];s.prisonScars=[];s.addPrisonSlam(sx(),600,1.25);for(let k=0;k<age;k++)s.ageImpactEffects();grab(g,i,640,600,'floor blow, frame '+age);});end('fx-slam');
    s.shockwaves=[];s.prisonScars=[];
    const s0=start(0,0);s0.shockwaves=[{x:s0.camera+640,y:600,r:60,maxR:205,age:5,maxAge:20,color:'#ffad5c',fx:true}];s0.addPrisonSlam(s0.camera+640,600);
    check(!draws().some(q=>q.n==='fx-slam')&&s0.prisonScars.length===0,'Stage 1 keeps its drawn rings');}

  // 5. Hit sparks: blow, slash, metal.
  {s=start();s.player.x=s.camera+80;s.player.y=700;
    const rowOf=(style,metal,dir=1)=>{s.hitSparks=[{x:sx(),y:500,color:'#fff',style,dir,metal,age:4,maxAge:10}];const d=draws().filter(q=>q.n==='fx-hit');return d.length?d[0].sy/384:-1;};
    check(rowOf('star',false)===0&&rowOf('slash',false)===1&&rowOf('star',true)===2,'rows: blow, slash, metal',[rowOf('star',false),rowOf('slash',false),rowOf('star',true)]);
    check(rowOf('ring',false)===-1,'the ring spark stays drawn');
    const cells=[0,3,5,8].map(age=>{s.hitSparks=[{x:sx(),y:500,color:'#fff',style:'star',dir:1,age,maxAge:10}];return draws().filter(q=>q.n==='fx-hit')[0].sx/384;});
    check(cells.join()==='0,1,2,3','four cells over the life of a spark',cells);
    s.hitSparks=[];const bot=s.spawnEnemy('automaton',sx(),600);s.spawnHitSpark(bot.x+10,bot.y-90,'#fff','star',1);check(s.hitSparks[0].metal===true,'a blow on a robot throws metal sparks');
    s.hitSparks=[];s.enemies=[];const man=s.spawnEnemy('guard',sx(),600);s.spawnHitSpark(man.x+10,man.y-90,'#fff','star',1);check(s.hitSparks[0].metal===false,'a blow on a man does not');
    s.enemies=[];const g=begin(6);[['star',1,0,1],['star',4,0,1],['star',8,0,1],['slash',5,0,1],['slash',5,0,-1],['star',4,1,1]].forEach(([st,age,metal,dir],i)=>{s.hitSparks=[{x:sx(),y:480,color:'#fff',style:st,dir,metal:!!metal,age,maxAge:st==='slash'?11:10}];grab(g,i,640,600,(metal?'metal':st)+' frame '+age+(dir<0?' (left)':''));});end('fx-hit');s.hitSparks=[];
    const s0=start(0,0);s0.hitSparks=[{x:s0.camera+640,y:500,color:'#fff',style:'star',dir:1,age:4,maxAge:10}];check(!draws().some(q=>q.n==='fx-hit'),'Stage 1 keeps its drawn sparks');}

  // 6. Plasma: muzzle light, bolt, burst, scorch mark.
  {s=start();const pl=s.player;pl.x=s.camera+900;pl.y=600;
    const e=s.spawnEnemy('gunbot',s.camera+400,600);e.facing=1;
    pose(e,'ATK_H',1,{plan:'robot_shot'});let d=draws().filter(q=>q.n==='fx-plasma');check(d.length===1&&d[0].sx===0&&d[0].sy===0,'muzzle light, first cell',d);
    pose(e,'ATK_H',4,{plan:'robot_shot'});d=draws().filter(q=>q.n==='fx-plasma');check(d.length===1&&d[0].sx===384,'muzzle light, second cell',d);
    pose(e,'ATK_H',8,{plan:'robot_shot'});check(!draws().some(q=>q.n==='fx-plasma'),'the light is gone after six frames');
    s.firePrisonBullet(e.x+STREET.prisonMuzzle.robot,600,12.5,0,28,'#ff4060',true);
    const seen=new Set();for(const age of [0,2,4,6]){s.prisonBullets[0].age=age;draws().filter(q=>q.n==='fx-plasma'&&q.sy===0).forEach(q=>seen.add(q.sx/384));}
    check([...seen].sort().join()==='2,3','the bolt alternates cells 2 and 3',[...seen]);
    const g=begin(5);pose(e,'ATK_H',1,{plan:'robot_shot'});s.camera+=0;grab(g,0,520,600,'fires, frame 1');s.prisonBullets[0].x+=60;pose(e,'ATK_H',4,{plan:'robot_shot'});grab(g,1,520,600,'frame 4');
    pose(e,'ATK_H',12,{plan:'robot_shot'});s.prisonBullets[0].x+=90;grab(g,2,520,600,'frame 12');
    // the bolt reaches the hero
    pose(e,'IDLE');pl.invuln=0;s.prisonBullets[0].x=pl.x-6;s.prisonBullets[0].age=5;s.updatePrisonCombat();
    check(s.prisonImpacts.some(q=>q.plasma)&&s.prisonScars.some(q=>q.kind==='scorch'),'a bolt that hits bursts and scorches the floor',[s.prisonImpacts.length,s.prisonScars.length,pl.hp]);
    s.prisonImpacts.forEach(q=>q.age=4);d=draws().filter(q=>q.n==='fx-plasma'&&q.sy===384).map(q=>q.sx/384).sort();check(d.join()==='1,3','second burst cell and the scorch mark',d);
    grab(g,3,900,600,'burst');s.prisonImpacts.forEach(q=>q.age=7);grab(g,4,900,600,'burst, last cell');end('fx-plasma');
    s.prisonImpacts=[];s.prisonScars=[];}

  // 7. Foreground and props.
  {s=start();const areas=s.stage.areas;
    const at=(i,frac)=>{const a=areas[i];s.area=i;s.camera=Math.max(a.left-96,Math.min(a.right+96-1280,a.left+(a.right-a.left)*frac-640));s.player.x=s.camera+400;s.player.y=600;};
    for(let i=0;i<7;i++){at(i,0.5);s.bossPhaseBlend=0;s.tick=30;const d=draws();const fore=d.filter(q=>q.n.startsWith('fore-'));
      check(fore.length===1&&fore[0].n==='fore-'+i,'area '+(i+1)+' shows its own foreground once',fore.map(q=>q.n));}
    // over the fighters, under the 1P tag
    at(1,0.5);s.enemies=[];const e=s.spawnEnemy('guard',s.camera+700,600);pose(e,'IDLE');const d=draws();
    const iBody=d.findIndex(q=>q.n==='idle-guard'),iFore=d.findIndex(q=>q.n==='fore-1'),iBack=d.findIndex(q=>q.n==='ambient');
    check(iBody>=0&&iFore>iBody,'the foreground is drawn after the fighters',[iBody,iFore]);
    check(iBack>=0&&iBack<iBody,'the props are drawn before the fighters',[iBack,iBody]);
    // the border between two areas: each foreground stays on its side
    s.enemies=[];const a1=areas[1];s.area=1;s.camera=a1.right-640;const two=draws().filter(q=>q.n.startsWith('fore-'));
    check(two.map(q=>q.n).join()==='fore-1,fore-2'&&two[0].dx===s.camera&&two[1].dx===a1.right,'at a border each foreground stops at the wall',two);
    // Phase 2 of the warden: the burning foreground fades in over the plain one
    at(6,0.5);s.bossPhaseBlend=0.5;let f6=draws().filter(q=>q.n.startsWith('fore-'));check(f6.map(q=>q.n).join()==='fore-6,fore-6-p2'&&Math.abs(f6[1].alpha-0.5)<0.01,'Phase 2 fades the burning foreground in',f6);
    s.bossPhaseBlend=1;s.tick=5;check(draws().filter(q=>q.n==='ambient').length>=1,'sparks fall in the sanctum in Phase 2');full('area7-phase2');
    s.bossPhaseBlend=0;check(draws().filter(q=>q.n==='ambient').length===0,'and not before');
    // props per area
    const rows=(i)=>{const seen=new Set();for(const frac of [0.25,0.5,0.75])for(const t of [0,3,10,30,60]){at(i,frac);s.tick=t;draws().filter(q=>q.n==='ambient').forEach(q=>seen.add(q.sy/384));}return [...seen].sort().join();};
    R.props={};for(let i=0;i<6;i++)R.props[i+1]=rows(i);
    check(R.props[1]===''&&R.props[5]==='','the two open-air areas have no props',R.props);
    check(R.props[2]==='1,2'&&R.props[3]==='0,2'&&R.props[4]==='0,2'&&R.props[6]==='2,3','lamps, steam and sparks per area',R.props);
    check(BeltArt.prisonAmbientCell(1,50,0)===0&&[0,3,6].map(t=>BeltArt.prisonAmbientCell(1,t,0)).join()==='1,2,3','the fluorescent lamp is lit and flickers now and then');
    check([0,6,12,18].map(t=>BeltArt.prisonAmbientCell(0,t,0)).join()==='0,1,2,3','the warning lamp turns');
    check(BeltArt.prisonAmbientCell(3,30,0)===-1&&BeltArt.prisonAmbientCell(3,7,0)===1,'sparks fall in bursts');
    for(const [i,frac,name] of [[0,0.5,'area1'],[1,0.5,'area2'],[2,0.7,'area3'],[3,0.5,'area4'],[4,0.5,'area5'],[5,0.75,'area6'],[6,0.5,'area7']]){at(i,frac);s.tick=3;s.bossPhaseBlend=0;full(name);}
    // not in the lift or the other stages
    const s0=start(0,0);check(!draws().some(q=>q.n.startsWith('fore-')||q.n==='ambient'),'Stage 1 has neither');}

  // 8. The reach of a blow follows the painted weapon.
  {s=start();const pl=s.player;pl.x=s.camera+500;pl.y=600;const got={};
    for(const kind of ['guard','enforcer','inmate','shanker','chainbrute','automaton','gunbot','heavybot']){s.enemies=[];const e=s.spawnEnemy(kind,pl.x+70,600);e.pose('WINDUP');e.plan=null;e.windup=20;e.f=60;e.cooldown=0;s.enemyAI(e);got[kind]=e.attack&&e.attack.reach;}
    R.reach=got;
    check(JSON.stringify(got)===JSON.stringify({guard:115,enforcer:124,inmate:104,shanker:115,chainbrute:122,automaton:95,gunbot:115,heavybot:122}),'reach per enemy',got);
    // the painted tip is not more than 12 px beyond the reach, and a blow that reaches is drawn reaching
    for(const [kind,st,f] of [['enforcer','ATK_H',6],['chainbrute','ATK_H',6],['inmate','ATK_H',6],['heavybot','ATK_H',8]]){s.enemies=[];const e=s.spawnEnemy(kind,sx(),600);pose(e,st,f);e.facing=1;const trail=P.get('fx-hit');P.delete('fx-hit');const tip=box(e).right;P.set('fx-hit',trail);
      check(tip-got[kind]<=14&&tip-got[kind]>=-6,kind+': tip of the picture against the reach',[tip,got[kind]]);}}

  // 9. A held enemy is set to the hands of each hero.
  {const lunges={};
    for(let h=0;h<6;h++){s=start(h);const pl=s.player;pl.x=s.camera+640;pl.y=600;pl.facing=1;const e=s.spawnEnemy('guard',pl.x+60,600);
      s.beginGrab(e);
      for(let n=0;n<8;n++)s.updateGrab();
      check(Number.isFinite(e.x)&&Number.isFinite(e.y)&&e.x===pl.x+43&&e.y===pl.y+1,'hold eased to the hands',pl.data.id);
      check(e.grabBy===pl.data.id,'the hold records the hero',[e.grabBy,pl.data.id]);
      const c=BeltArt.prisonCell(e);lunges[pl.data.id]=Math.round(-c.lunge*BeltArt.prisonScale(e,c.key));
      const g=begin(1);pl.state='HOLD';grab(g,0,660,600,pl.data.id);end('hold-'+pl.data.id);s.grapple=null;}
    R.hold=lunges;
    check(JSON.stringify(lunges)===JSON.stringify({kagura:34,volt:34,freya:34,titan:44,ayame:34,celine:10}),'distance of the held enemy per hero',lunges);}

  proto.drawImage=orig;
  return {fails,R,shots};
},{docVersion:(doc.match(/Version: (\d+\.\d+\.\d+)/)||[])[1]});
const fails=r.fails.slice();
// files
for(const f of ['hit-warden','hit-warden-p2','getup-warden','getup-warden-p2']){const e=manifest.assets['prison-sheet-'+f];if(!e||e.file!=='prison-v3470/'+f+'.png')fails.push(f+' is not the repainted sheet of prison-v3470: '+(e&&e.file));}
const used=new Set(Object.values(manifest.assets).map(e=>e.file));
const have=fs.readdirSync('assets/belt/art/prison-v3470').filter(f=>f.endsWith('.png'));
const unused=have.filter(f=>!used.has('prison-v3470/'+f)&&!/^design-/.test(f));
if(have.length!==46)fails.push('prison-v3470 holds '+have.length+' pictures, not 46');
if(unused.length)fails.push('delivered but not used: '+unused.join(', '));
for(const n of ['prison-variants','prison-scenery']){if(!fs.existsSync('data/'+n+'.js'))fails.push('data/'+n+'.js is missing');if(!new RegExp('data/'+n+'\\.js\\?v=').test(doc))fails.push('the document does not load '+n);}
const packs=(doc.match(/<script src="data\/[^"]+\.js\?v=/g)||[]).length;
// v4.0.1 [TEST-424] Later versions add packs (35 at v4.0.0), so the count is a floor; the three packs of this version must still be listed.
if(packs<32 || ['sprites-transitions','flight-scenery','flight-actors'].some(id=>!doc.includes('data/'+id+'.js?v=')))fails.push('Expected at least 32 packs including the flight and transition art, got '+packs);
if(errors.length)fails.push('page errors: '+errors.join(' | '));
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({version:'3.47.0',pass:!fails.length,fails,measured:r.R,shots:Object.keys(r.shots)},null,1));
console.log(JSON.stringify(r.R));
if(fails.length){console.error('FAIL\n'+fails.join('\n'));process.exitCode=1;}else console.log('PASS verify-art-v3470');
}finally{await b.close();}
})();
