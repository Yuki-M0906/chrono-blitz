// v3.46.0 [TEST-372] The pictures of assets/belt/art/prison-v3450 and prison-v3460: the warden's Phase 2 cells (fire,
// slam, knockdown, breathing, defeat), his aiming, summoning and enraging, five-cell attacks, hit / held cells,
// landing and getting-up cells, and the scorched knockdown cells drawn without a tint.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/art-v3460');fs.mkdirSync(out,{recursive:true});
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
  const start=()=>{input.keys={};input.just={};game.startStreet(0,5);const s=game.street;s.intro=0;s.storyBanner=null;s.enemies=[];s.props=[];return s;};
  let s=start();
  check(STREET.version===docVersion,'document and engine version agree',[STREET.version,docVersion]);
  const P=BeltArt.prisonSheets;
  const kinds=['guard','enforcer','inmate','shanker','chainbrute','automaton','gunbot','heavybot','bg_luka','bg_misha','boss'];
  const body={guard:'guard',enforcer:'enforcer',inmate:'inmate',shanker:'shanker',chainbrute:'chainbrute',automaton:'robot',gunbot:'gunbot',heavybot:'heavybot',bg_luka:'luka',bg_misha:'misha',boss:'warden'};
  // strips of crops of the real screen
  const strip=document.createElement('canvas'),CW=400,CH=330;
  const begin=(n)=>{strip.width=CW*n;strip.height=CH;return strip.getContext('2d');};
  const grab=(g,i,cx,cy,label)=>{game.draw();const k=canvas.width/1280;g.drawImage(canvas,(cx-CW/2)*k,(cy-CH+60)*k,CW*k,CH*k,i*CW,0,CW,CH);g.fillStyle='#fff';g.font='15px sans-serif';g.fillText(label,i*CW+8,20);};
  const end=(name)=>{shots[name]=strip.toDataURL('image/jpeg',.88).split(',')[1];};
  const pad=document.createElement('canvas');pad.width=700;pad.height=520;const pg=pad.getContext('2d',{willReadFrequently:true});
  const box=(e)=>{pg.setTransform(1,0,0,1,0,0);pg.clearRect(0,0,700,520);const x=e.x,y=e.y;e.x=350;e.y=440;try{BeltArt.drawPrisonSheet(e,(pg.save(),pg.translate(350,440),pg.scale(e.scale,e.scale),pg));}finally{pg.restore();e.x=x;e.y=y;}
    const d=pg.getImageData(0,0,700,520).data;let x0=700,x1=-1,y0=520,y1=-1;for(let yy=0;yy<520;yy++)for(let xx=0;xx<700;xx++)if(d[(yy*700+xx)*4+3]>40){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}
    let fx0=700,fx1=-1;for(let yy=y1-9;yy<=y1;yy++)for(let xx=0;xx<700;xx++)if(d[(yy*700+xx)*4+3]>40){if(xx<fx0)fx0=xx;if(xx>fx1)fx1=xx;}
    return {left:x0-350,right:x1-350,top:y0-440,bottom:y1-440,feet:[fx0-350,fx1-350]};};
  const pose=(e,state,f=0,extra={})=>{e.state=state;e.f=f;e.z=0;e.plan=null;e.dead=false;e.flashTimer=0;e.burnTicks=0;e.blueBurnTicks=0;e.attack=null;e.enraged=false;e.wreckSeq=false;e.defeatSeq=false;e.animTick=0;e.hitVariant=0;Object.assign(e,extra);return BeltArt.prisonCell(e);};
  const tag=c=>c.sheet+':'+c.idx;

  // 1. The sheets are loaded at the expected size.
  {const want={'fire-warden-p2':4,'melee-warden-p2':3,'down-warden-p2':3,'idle-warden-p2':3,'defeat-warden-p2':4,'aim-warden':3,'aim-warden-p2':3,'summon-warden':4,'summon-warden-p2':4,'enrage-warden':3};
    for(const n of ['guard','inmate','shanker','chainbrute','luka','misha'])want['attack-'+n]=5;
    for(const n of ['guard','inmate','shanker','chainbrute','robot','luka','misha','warden','warden-p2']){want['hit-'+n]=4;want['getup-'+n]=4;}
    for(const [k,c] of Object.entries(want)){const img=P.get(k);check(!!img&&img.width===c*384&&img.height===384,k+' loaded as '+c+' cells',img&&[img.width,img.height]);}
    R.sheets=P.size;check(P.size===123,'123 prison sheets (50 of v3.45.0 + 34 of v3.46.0 + 39 of v3.47.0)',P.size);}

  const es=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));
  const w=es.boss;

  // 2. The warden in Phase 2 keeps his glowing barrels in every action.
  {const P2={enraged:true};
    const cells=[];for(let f=1;f<=20;f++){const c=pose(w,'GATLING_FIRE',f,{plan:'gatling_burst',enraged:true});cells.push(c.sheet==='fire-warden-p2'?c.idx:'x');}
    check(cells.join('')==='00111'+'22333'+'00111'+'22333','Phase 2 burst: fire A, recoil, fire B, recoil from fire-warden-p2',cells.join(''));
    check(tag(pose(w,'GATLING_FIRE',1,{plan:'gatling_burst'}))==='fire-warden:0','Phase 1 still fires from fire-warden');
    for(const face of [1,-1]){pose(w,'GATLING_FIRE',1,{plan:'gatling_burst',enraged:true});w.facing=face;const bb=box(w);const tip=face>0?bb.right:-bb.left;
      check(Math.abs(tip-STREET.prisonMuzzle.warden)<=24,'Phase 2 muzzle facing '+face+' is at the bullet origin',[tip,STREET.prisonMuzzle.warden]);}
    w.facing=1;
    check(tag(pose(w,'SLAM',20,{plan:'slam',enraged:true}))==='melee-warden-p2:1'&&tag(pose(w,'WINDUP',5,{plan:'slam',enraged:true}))==='melee-warden-p2:0','Phase 2 slam from melee-warden-p2');
    check(tag(pose(w,'SLAM',20,{plan:'slam'}))==='melee-warden:1','Phase 1 slam unchanged');
    check(tag(pose(w,'KNOCKDOWN',10,P2))==='down-warden-p2:1'&&tag(pose(w,'HIT_AIR',4,P2))==='down-warden-p2:0','Phase 2 knocked down from down-warden-p2',[tag(pose(w,'KNOCKDOWN',10,P2)),tag(pose(w,'HIT_AIR',4,P2))]);
    let c=pose(w,'IDLE',0,P2);check(c.sheet==='idle-warden-p2'&&BeltArt.prisonBreathes(w),'Phase 2 breathes from idle-warden-p2',c);
    const seen=new Set();for(let t=0;t<56;t+=14){w.animTick=t;seen.add(BeltArt.prisonCell(w).idx);}check(seen.size===3,'three breathing cells in Phase 2',[...seen]);
    c=pose(w,'DEAD',0,{dead:true,defeatSeq:true,enraged:true});const seq=[0,5,6,12,13,18,19,60].map(f=>{w.f=f;const q=BeltArt.prisonCell(w);return q.sheet==='defeat-warden-p2'?q.idx:-1;});
    check(seq.join()==='0,0,1,1,2,2,3,3','Phase 2 defeat plays defeat-warden-p2 once',seq);
    check(tag(pose(w,'DEAD',0,{dead:true,defeatSeq:true}))==='defeat-warden:0','a Phase 1 defeat keeps defeat-warden');
    check(tag(pose(w,'WALK_F',0,{enraged:true,gait:0}))==='walk-warden-p2:0','Phase 2 walk unchanged');
    check(/fire-warden-p2'\)\)\) \{/.test(STREET.Game?'' : String(game.street.drawPrisonCombat)),'the painted muzzle fire is no longer cut short in Phase 2');}

  // 3. Aiming: the barrels spin up, the muzzle stays on the bullet origin.
  {for(const en of [false,true]){const name=en?'aim-warden-p2':'aim-warden';const seq=[0,10,11,21,22,33].map(f=>tag(pose(w,'GATLING_AIM',f,{plan:'gatling_burst',gatlingAim:34,enraged:en})));
      check(seq.join()===[0,0,1,1,2,2].map(i=>name+':'+i).join(),name+': level, turning, spinning',seq);
      pose(w,'GATLING_AIM',30,{plan:'gatling_burst',gatlingAim:34,enraged:en});w.facing=1;const bb=box(w);check(Math.abs(bb.right-STREET.prisonMuzzle.warden)<=24,name+' muzzle at the bullet origin',[bb.right,STREET.prisonMuzzle.warden]);}}

  // 4. Summoning: the hand rises in the windup and points on the frame the pods are sent.
  {for(const en of [false,true]){const name=en?'summon-warden-p2':'summon-warden';
      const seq=[tag(pose(w,'WINDUP',0,{plan:'summon_robots',windup:50,enraged:en})),tag(pose(w,'WINDUP',40,{plan:'summon_robots',windup:50,enraged:en})),tag(pose(w,'SLAM',0,{plan:'summon_robots',enraged:en})),tag(pose(w,'SLAM',25,{plan:'summon_robots',enraged:en})),tag(pose(w,'SLAM',26,{plan:'summon_robots',enraged:en}))];
      check(seq.join()===[0,1,2,2,3].map(i=>name+':'+i).join(),name+': rise, raised, point, lower',seq);}
    s=start();const v=s.spawnEnemy('boss',s.camera+300,560);s.player.x=v.x+300;s.player.y=560;pose(v,'WINDUP',50,{plan:'summon_robots',windup:50});const n0=s.enemies.length;s.enemyAI(v);
    check(v.state==='SLAM'&&s.enemies.length>n0&&tag(BeltArt.prisonCell(v))==='summon-warden:2','the pods are sent on the pointing cell',[v.state,s.enemies.length-n0,tag(BeltArt.prisonCell(v))]);
    for(const e of s.enemies)if(e!==v){const bb0=e.state;check(bb0==='DROP','a summoned robot drops in',bb0);}
    const g=begin(4);[['WINDUP',10],['WINDUP',45],['SLAM',5],['SLAM',40]].forEach(([st,f],i)=>{v.state=st;v.f=f;v.plan='summon_robots';v.windup=50;grab(g,i,v.x,v.y,'summon '+st+' f'+f);});end('summon');}

  // 5. Entering Phase 2 he roars for 36 frames and cannot be hurt.
  {s=start();const v=s.spawnEnemy('boss',s.camera+500,560);const pl=s.player;pl.x=v.x+200;pl.y=560;v.hp=v.maxHp*0.5;v.cooldown=0;v.state='IDLE';v.invuln=0;
    s.enemyAI(v);check(v.enraged&&v.state==='ENRAGE'&&v.invuln>=36,'below 55 % HP the warden enrages and starts the roar',[v.enraged,v.state,v.invuln]);
    const hp=v.hp;check(s.hurt(v,50,1,false,'strike')===false&&v.hp===hp&&v.state==='ENRAGE','he cannot be hurt during the roar',[v.hp,hp,v.state]);
    const seq=[0,7,8,27,28,35].map(f=>{v.f=f;return tag(BeltArt.prisonCell(v));});check(seq.join()===[0,0,1,1,2,2].map(i=>'enrage-warden:'+i).join(),'enrage cells: recoil, roar, face forward',seq);
    const g=begin(4);[2,16,32].forEach((f,i)=>{v.f=f;grab(g,i,v.x,v.y,'enrage f'+f);});
    v.f=0;let n=0;while(v.state==='ENRAGE'&&n<80){v.f++;s.enemyAI(v);n++;}
    check(v.state==='IDLE'&&n===36,'the roar lasts 36 frames, then he fights on',[v.state,n]);
    v.animTick=0;check(tag(BeltArt.prisonCell(v))==='idle-warden-p2:0','after the roar he stands in Phase 2',tag(BeltArt.prisonCell(v)));grab(g,3,v.x,v.y,'after: idle P2');end('enrage');
    // the feet do not jump between the last roar cell and the Phase 2 idle
    v.facing=1;v.state='ENRAGE';v.f=30;const a=box(v);v.state='IDLE';v.f=0;const c=box(v);check(Math.abs(a.feet[0]-c.feet[0])<=3&&Math.abs(a.feet[1]-c.feet[1])<=3,'roar ends on the idle feet',[a.feet,c.feet]);}

  // 6. Attacks in five cells.
  {s=start();const E=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));R.reach={};
    for(const k of ['guard','enforcer','inmate','shanker','chainbrute']){const e=E[k],bk=body[k];e.facing=1;
      check(tag(pose(e,'WINDUP',8))==='attack-'+bk+':0',k+' winds up on attack cell 0',tag(BeltArt.prisonCell(e)));
      const seq=[0,2,3,6,11,12,19,20,31].map(f=>{const c=pose(e,'ATK_H',f);return c.sheet==='attack-'+bk?c.idx:-1;});
      check(seq.join('')==='112223344',k+' attack cells 1 2 3 4, the hit cell on the frame of the blow',seq.join(''));
      pose(e,'ATK_H',6);const tip=box(e).right,reach=e.role==='knife'?115:95;R.reach[k]=[tip,reach];
      check(tip>=reach-12,k+': the weapon reaches as far as the blow',[tip,reach]);
      // the back foot stays where it is through the five cells
      const backs=[['WINDUP',5],['ATK_H',1],['ATK_H',6],['ATK_H',14],['ATK_H',24]].map(([st,f])=>{pose(e,st,f);return box(e).feet[0];});
      check(Math.max(...backs)-Math.min(...backs)<=2,k+': the back foot does not slide',backs);}
    for(const k of ['automaton','heavybot'])check(pose(E[k],'ATK_H',8).sheet==='melee-'+body[k],k+' still punches from its melee sheet');
    check(pose(E.gunbot,'ATK_H',4,{plan:'robot_shot'}).sheet==='shoot-gunbot','the gunbot still shoots from its shooting sheet');
    check(pose(E.boss,'WINDUP',5,{plan:'gatling_burst'}).sheet==='warden','the warden has no attack sheet: his own cells',tag(BeltArt.prisonCell(E.boss)));
    for(const k of ['bg_luka','bg_misha']){const e=E[k],bk=body[k];
      check(tag(pose(e,'TWIN_WINDUP',10))==='attack-'+bk+':0',k+' winds up on attack cell 0');
      const T=(mode,f)=>{const c=pose(e,'TWIN_ATTACK',f,{twinMode:mode});return c.sheet==='attack-'+bk?c.idx:-1;};
      check([T('tonfa',5),T('tonfa',12),T('tonfa',18),T('tonfa',26),T('tonfa',45)].join('')==='12324',k+' tonfa: both blows show the hit cell',[5,12,18,26,45].map(f=>T('tonfa',f)));
      check([T('rings',8),T('rings',22),T('rings',36),T('rings',55)].join('')==='2224',k+' rings: the hit cell on every throw',[8,22,36,55].map(f=>T('rings',f)));
      check(T('spear',16)===2&&T('spear',32)===2&&T('parasol',16)===2,k+' spear and parasol blows show the hit cell');}
    const g=begin(6);const e=E.guard;e.x=s.camera+300;e.y=560;s.enemies=[e];s.player.x=s.camera-400;
    [['WINDUP',10],['ATK_H',1],['ATK_H',6],['ATK_H',14],['ATK_H',24],['IDLE',0]].forEach(([st,f],i)=>{pose(e,st,f);grab(g,i,e.x+30,e.y,st+' f'+f+' '+tag(BeltArt.prisonCell(e)));});end('attack-guard');
    const g2=begin(6);['inmate','shanker','chainbrute','bg_luka','bg_misha','enforcer'].forEach((k,i)=>{const q=E[k];q.x=s.camera+300;q.y=560;q.facing=1;s.enemies=[q];pose(q,k.startsWith('bg_')?'TWIN_ATTACK':'ATK_H',k.startsWith('bg_')?12:6,{twinMode:'tonfa'});grab(g2,i,q.x+30,q.y,k+' hit cell');});end('attack-others');}

  // 7. Hit cells alternate; a held enemy hangs by the collar, clear of the hero.
  {s=start();const E=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));
    for(const k of kinds){const e=E[k],bk=body[k];
      check(tag(pose(e,'HIT_STAND',3))==='hit-'+bk+':0'&&tag(pose(e,'HIT_STAND',3,{hitVariant:1}))==='hit-'+bk+':1'&&tag(pose(e,'HIT_STAND',14))==='hit-'+bk+':2',k+' hit cells: head, body, stagger',[tag(pose(e,'HIT_STAND',3)),tag(pose(e,'HIT_STAND',3,{hitVariant:1})),tag(pose(e,'HIT_STAND',14))]);
      const c=pose(e,'GRABBED',5);check(c.sheet==='hit-'+bk&&c.idx===3&&c.lunge<0,k+' held: cell 3, drawn back from the hero',c);}
    check(tag(pose(E.boss,'HIT_STAND',3,{enraged:true}))==='hit-warden-p2:0','Phase 2 is hit in his Phase 2 cells');
    const e=s.spawnEnemy('guard',s.camera+700,400);e.hp=e.maxHp=9999;const seq=[];
    for(let i=0;i<4;i++){e.state='IDLE';e.invuln=0;s.hurt(e,5,1,false,'strike');e.f=3;seq.push(BeltArt.prisonCell(e).idx);}
    check(seq.join('')==='1010','real blows alternate the two hit cells',seq);
    // the real grapple, both ways
    const g=begin(4);let n=0;R.grab=[];
    for(const k of ['guard','inmate'])for(const face of [1,-1]){s=start();const pl=s.player;pl.x=s.camera+600;pl.y=560;pl.facing=face;const q=s.spawnEnemy(k,pl.x+face*60,560);q.facing=-face;
      s.beginGrab(q);for(let i=0;i<10;i++)s.update();const c=BeltArt.prisonCell(q);
      check(q.state==='GRABBED'&&c.sheet==='hit-'+k&&c.idx===3,'a grabbed '+k+' (hero facing '+face+') shows the held cell',[q.state,tag(c)]);
      const bb=box(q);const far=face>0?bb.right:-bb.left,near=face>0?bb.left:-bb.right;R.grab.push({k,face,dx:q.x-pl.x,near,far});
      check(Math.abs(q.x-pl.x)+near>=10,'the held '+k+' is in front of the hero, not behind him',[q.x-pl.x,near]);
      grab(g,n++,(q.x+pl.x)/2,q.y,k+' held, hero facing '+face);}
    end('grab');
    s=start();const h=s.spawnEnemy('inmate',s.camera+300,560);h.facing=1;s.player.x=s.camera-400;const g2=begin(4);
    [[3,0],[3,1],[14,0]].forEach(([f,v],i)=>{pose(h,'HIT_STAND',f,{hitVariant:v});grab(g2,i,h.x,h.y,'hit '+tag(BeltArt.prisonCell(h)));});pose(h,'GRABBED',3);grab(g2,3,h.x,h.y,'held '+tag(BeltArt.prisonCell(h)));end('hit');}

  // 8. Landing and getting up.
  {s=start();const e=s.spawnEnemy('guard',s.camera+560,560);e.hp=e.maxHp=9999;e.facing=-1;s.player.x=s.camera+100;s.player.y=300;s.player.invuln=9999;
    s.hurt(e,5,1,true,'strike');const g=begin(7);let n=0,last='';const log=[];
    for(let i=0;i<200;i++){s.updateActor(e);e.cooldown=99;const t=e.state+':'+tag(BeltArt.prisonCell(e));
      if(t!==last){log.push(t);if(e.state!=='HIT_AIR'||n===0){if(n<7)grab(g,n++,e.x,e.y,t+' f'+e.f);}}last=t;if(e.state==='IDLE'&&log.length>3)break;}
    end('getup-guard');R.getup=log;
    check(log.join()==='HIT_AIR:down-guard:0,KNOCKDOWN:getup-guard:0,KNOCKDOWN:down-guard:1,WAKEUP:getup-guard:1,WAKEUP:getup-guard:2,WAKEUP:getup-guard:3,IDLE:idle-guard:0','a real knockdown: bounce, lying, elbow, knee, rising, standing',log);
    const E=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));R.feet={};
    for(const k of kinds){const q=E[k],bk=body[k];q.facing=1;
      check(tag(pose(q,'KNOCKDOWN',2))==='getup-'+bk+':0'&&BeltArt.prisonCell(q).lying,k+' bounces on landing (flat shadow)',tag(BeltArt.prisonCell(q)));
      check(tag(pose(q,'KNOCKDOWN',6))==='down-'+bk+':1',k+' then lies in the knockdown cell',tag(BeltArt.prisonCell(q)));
      check([0,5,12].map(f=>pose(q,'WAKEUP',f).idx).join('')==='123'&&BeltArt.prisonCell(q).sheet==='getup-'+bk,k+' gets up in three cells');
      pose(q,'WAKEUP',12);const a=box(q);pose(q,'IDLE',0);const c=box(q);R.feet[k]=[a.feet,c.feet];
      check(Math.abs(a.feet[0]-c.feet[0])<=6&&Math.abs(a.feet[1]-c.feet[1])<=6&&Math.abs(a.bottom-c.bottom)<=2,k+' rises onto the feet of the idle cell',[a.feet,c.feet]);
      check(tag(pose(q,'KNOCKDOWN',2,{burnTicks:60}))==='burn-'+bk+':1','a burning '+k+' has no bounce: the scorched cell',tag(BeltArt.prisonCell(q)));
      check(tag(pose(q,'DEAD',2,{dead:true}))!=='getup-'+bk+':0','a dead '+k+' does not bounce');}
    check(tag(pose(E.boss,'KNOCKDOWN',2,{enraged:true}))==='getup-warden-p2:0'&&tag(pose(E.boss,'WAKEUP',7,{enraged:true}))==='getup-warden-p2:2','Phase 2 lands and rises in his Phase 2 cells');
    const g2=begin(6);['inmate','bg_luka','automaton'].forEach((k,i)=>{const q=E[k];q.x=s.camera+300;q.y=560;s.enemies=[q];pose(q,'KNOCKDOWN',2);grab(g2,i*2,q.x,q.y,k+' bounce');pose(q,'WAKEUP',7);grab(g2,i*2+1,q.x,q.y,k+' on a knee');});end('getup-others');}

  // 9. Scorched cells are drawn as painted.
  {s=start();const E=Object.fromEntries(kinds.map((k,i)=>[k,s.spawnEnemy(k,s.camera+120+(i%6)*205,i<6?520:640)]));
    const filt=(e)=>{let f='';const orig=pg.drawImage;pg.drawImage=function(){f=pg.filter;return orig.apply(this,arguments);};try{box(e);}finally{pg.drawImage=orig;}return f;};
    pose(E.guard,'KNOCKDOWN',6,{burnTicks:60});check(filt(E.guard)==='none','a scorched cell gets no tint',filt(E.guard));
    pose(E.guard,'KNOCKDOWN',6,{blueBurnTicks:60});check(filt(E.guard)==='saturate(0.45)','under blue flames only the orange is taken down',filt(E.guard));
    for(const k of kinds)if(!E[k].robot){const c=pose(E[k],'DEAD',25,{dead:true,burnTicks:30});check(c.sheet==='burn-'+body[k]&&c.idx===2,k+' burnt out: cell 2',tag(c));}
    // the burnt-out cell can be read: not a black silhouette
    const e=E.guard;pose(e,'DEAD',25,{dead:true,burnTicks:30});box(e);const d=pg.getImageData(0,0,700,520).data;let n=0,br=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){n++;if(0.299*d[i]+0.587*d[i+1]+0.114*d[i+2]>48)br++;}
    R.ash=br/n;check(br/n>0.2,'the burnt-out guard is not a black silhouette (bright pixels)',br/n);
    const g=begin(6);['guard','inmate','bg_luka'].forEach((k,i)=>{const q=E[k];q.x=s.camera+300;q.y=560;q.facing=1;s.enemies=[q];s.player.x=s.camera-400;pose(q,'KNOCKDOWN',10,{burnTicks:1});grab(g,i*2,q.x,q.y,k+' smouldering');pose(q,'DEAD',25,{dead:true,burnTicks:1});grab(g,i*2+1,q.x,q.y,k+' burnt out');});end('burn');}

  // 10. Phase 2 on the screen.
  {s=start();s.player.x=s.camera-400;const v=s.spawnEnemy('boss',s.camera+300,560);v.facing=1;const g=begin(6);
    const shot=(i,st,f,extra,label)=>{pose(v,st,f,Object.assign({enraged:true},extra));grab(g,i,v.x+30,v.y,label);};
    shot(0,'GATLING_AIM',30,{plan:'gatling_burst',gatlingAim:34},'P2 aim');shot(1,'GATLING_FIRE',1,{plan:'gatling_burst'},'P2 fire');shot(2,'SLAM',20,{plan:'slam'},'P2 slam');
    shot(3,'KNOCKDOWN',10,{},'P2 down');shot(4,'HIT_STAND',3,{},'P2 hit');shot(5,'DEAD',40,{dead:true,defeatSeq:true},'P2 defeated');end('warden-p2');}
  return {fails,R,shots};
},{docVersion:(doc.match(/Version: (\d+\.\d+\.\d+)/)||[])[1]});
const fails=r.fails.slice();
// Every delivered file of the two folders is used, and the burn sheets come from prison-v3460.
const used=new Set(Object.values(manifest.assets).map(a=>a.file));
for(const dir of ['prison-v3450','prison-v3460'])for(const f of fs.readdirSync('assets/belt/art/'+dir)){
  if(dir==='prison-v3450'&&f.startsWith('burn-'))continue; // superseded by prison-v3460 (cell 2 repainted)
  if(/\.(png|jpg)$/.test(f)&&!used.has(dir+'/'+f)&&!/^(hit|getup)-warden(-p2)?\.png$/.test(f)/* v3.47.0: repainted in prison-v3470 */)fails.push('delivered file not in the manifest: '+dir+'/'+f);}
for(const n of ['guard','inmate','robot','warden','luka','misha','shanker','chainbrute'])if(manifest.assets['prison-sheet-burn-'+n].file!=='prison-v3460/burn-'+n+'.png')fails.push('burn-'+n+' is not taken from prison-v3460');
if(!fs.existsSync('data/prison-moves.js'))fails.push('data/prison-moves.js is missing');
if(!/data\/prison-moves\.js\?v=/.test(doc))fails.push('the document does not load prison-moves');
if(!/fire-warden-p2'\)\)\) \{/.test(fs.readFileSync('assets/belt/engine.js','utf8')))fails.push('the Phase 2 muzzle fire is still cut short');
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
const report={version:(doc.match(/Version: (\d+\.\d+\.\d+)/)||[])[1],checks:r.R,fails,errors,ok:!fails.length&&!errors.length};
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({ok:report.ok,fails,errors,reach:r.R.reach,grab:r.R.grab},null,1));
process.exit(report.ok?0:1);
}finally{await b.close();}
})();
