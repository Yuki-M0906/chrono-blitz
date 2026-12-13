// v3.41.1 [TEST-329] Stage 6 and bonus-stage fixes: story order, voices, twin move names, props, muzzle height,
// colour variants, area camera, wave counts, the warden's armour while firing, and the bonus stage's rank and skip.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/fixes-v3411');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(600000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const r=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  const fails=[],R={},shots={};
  const check=(ok,name,detail)=>{if(!ok)fails.push(name+(detail!==undefined?' '+JSON.stringify(detail):''));};
  const voiceLog=[],cryLog=[],sfx=[];
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};
  fighterVoice.play=(id,ev)=>{voiceLog.push(id+':'+ev);return false;};fighterVoice.playCry=(id)=>{cryLog.push(id);return false;};
  const robotDown=sound.playRobotDown;sound.playRobotDown=(...a)=>{sfx.push('robotDown');};
  check(typeof robotDown==='function','sound.playRobotDown exists');
  game.awaitStart=false;
  const snap=(name,q=.82)=>{game.draw();shots[name]=canvas.toDataURL('image/jpeg',q).split(',')[1];};
  const one=(keys={},just={})=>{input.keys={...keys};input.just={...just};game.street.update();};
  const start=(stage)=>{input.keys={};input.just={};game.startStreet(0,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const drawnText=()=>{const log=[],orig=STREET.text;STREET.text=function(c,t){log.push(String(t));return orig.apply(this,arguments);};try{game.draw();}finally{STREET.text=orig;}return log;};

  // 1. Story: stage 5 leads to prison, then to the flight.
  // v4.0.1 [TEST-424] Stage 8 (v4.0.0) is the final chapter now; the plane is chapter 07.
  check(STREET.story.length>=7,'seven chapters or more',STREET.story.length);
  check(!/FINAL/.test(STREET.story[4].chapter),'stage 5 is not the final chapter',STREET.story[4].chapter);
  check(/^CHAPTER 06/.test(STREET.story[5].chapter),'stage 6 leads to the airport',STREET.story[5].chapter);
  check(/^CHAPTER 07/.test(STREET.story[6].chapter),'the plane is chapter 07',STREET.story[6].chapter);
  check(STREET.story.filter(ch=>/FINAL/.test(ch.chapter)).length===1&&/^FINAL CHAPTER/.test(STREET.story[STREET.story.length-1].chapter),'only the last chapter is final',STREET.story.map(ch=>ch.chapter));
  check(!Object.values(STREET.story[4].quotes).some(q=>/最後|最終/.test(q))&&!/最終/.test(STREET.story[4].briefing),'stage 5 lines do not say "last"');
  {const s=start(4);s.finish(true);s.resultTick=60;const t=drawnText();check(t.includes(STREET.interlude)&&!t.includes(STREET.epilogue),'stage 5 clear text leads to the prison',t.filter(x=>x.length>20));}
  {const s=start(5);s.finish(true);s.resultTick=60;const t=drawnText();check(t.includes(STREET.manifestLead)&&!t.includes(STREET.epilogue),'stage 6 yields the airline ticket',t.filter(x=>x.length>20));snap('result-stage6');}
  {const s=start(6);s.finish(true);check(s.flightLanding&&!s.result,'land before clear');for(let i=0;i<500&&!s.result;i++)one();s.resultTick=60;const t=drawnText();check(s.flightLanded&&t.includes(STREET.epilogue),'stage 7 clear text is the ending',t.filter(x=>x.length>20));snap('result-stage7');}
  {const s=start(3);s.finish(true);s.resultTick=60;const t=drawnText();check(t.some(x=>/オズワルドを撃破/.test(x)),'stage 4 clear text unchanged in place');}

  // 2. Waves and props.
  const areas=STREET_STAGES[5].areas;
  check([1,2,5].every(i=>areas[i].waves.length===2),'cell block, mess hall and foundry have two waves',areas.map(a=>a.waves.length));
  check(areas[6].waves[0].join()==='boss','the warden starts alone',areas[6].waves[0]);
  {const hp=k=>k==='boss'?3600:PRISON_ENEMIES[k].hp;const total=areas.reduce((s,a)=>s+a.waves.flat().reduce((t,k)=>t+hp(k),0),0);R.totalHp=total;R.enemies=areas.reduce((s,a)=>s+a.waves.flat().length,0);check(total<=13200*1.2,'total enemy health is within 1.2 times stage 4',total);}
  check(areas[3].waves[0].join()==='bg_luka,bg_misha','twins fight without escorts',areas[3].waves[0]);
  {const s=start(5);
    const types=[...new Set(s.props.map(q=>q.type))];R.propTypes=types;
    check(!types.includes('vending')&&!types.includes('safe'),'no vending machine or safe in the prison',types);
    const clash=[];for(let i=0;i<s.props.length;i++)for(let j=i+1;j<s.props.length;j++){const a=s.props[i],c=s.props[j];if(Math.abs(a.x-c.x)<90&&Math.abs(a.y-c.y)<40)clash.push([a.id,c.id]);}
    check(!clash.length,'no two props overlap',clash);
    check(s.props[0].id==='box0'&&s.props[0].type==='crate'&&s.props[0].loot==='food','first prop stays a food crate');
    check(['prison_ration2','prison_ration4','prison_ration5'].every(id=>s.props.some(q=>q.id===id&&q.type==='crate')),'three ration crates');
    R.props=s.props.length;}

  // 3. Voices.
  {const s=start(5);s.enemies=[];voiceLog.length=0;cryLog.length=0;sfx.length=0;
    const bot=s.spawnEnemy('heavybot',s.player.x+100,550);bot.hp=5;s.hurt(bot,50,1,true,'strike');
    check(!cryLog.length&&sfx.join()==='robotDown','a robot goes down with a machine sound, no scream',[cryLog,sfx]);
    cryLog.length=0;const sh=s.spawnEnemy('shanker',s.player.x+100,550);sh.hp=5;s.hurt(sh,50,1,true,'strike');
    check(cryLog.join()==='mook_m','the shanker screams with the male voice',cryLog);
    voiceLog.length=0;const w=s.spawnEnemy('boss',s.player.x+200,550);s.hurt(w,20,1,false,'strike');
    check(!voiceLog.some(v=>v.startsWith('titan')),'the warden does not use TITAN\'s voice',voiceLog);
    cryLog.length=0;const tw=s.spawnEnemy('bg_misha',s.player.x+150,560);tw.hp=5;s.hurt(tw,50,1,true,'strike');
    check(!cryLog.includes('mook_m'),'a twin never gets the male scream',cryLog);}

  // 4. Twin move names and the shockwave in place of the ocean wave.
  {const s=start(5);s.enemies=[];s.area=3;s.wave=0;s.backWall=areas[3].left+45;s.gate=areas[3].right-65;s.camera=areas[3].left+30;s.player.x=areas[3].left+300;
    s.spawnWave();const seen=new Set();let n=0,shot=false;
    while(n++<4000&&(seen.size<3||!shot)){s.bossIntro=0;s.bossCutIn=null;s.player.hp=s.player.maxHp;s.player.invuln=5;one();if(s.twinCallUntil>s.tick&&s.twinCall)seen.add(s.twinCall);
      const wave=s.bossHazards.find(h=>h.kind==='tsunami'&&h.age>=h.warn+8);if(wave&&!shot&&wave.x>s.camera+200&&wave.x<s.camera+1000){shot=true;snap('twin-shockwave');const t=drawnText();check(!t.includes('TSUNAMI WAVE!'),'no tsunami caption in the prison');}}
    R.twinCalls=[...seen];
    check(seen.size>=3&&[...seen].every(c=>STREET.prisonTwinCalls.includes(c)||c==='RESCUE'),'twin moves use the prison names',[...seen]);
    check(![...seen].some(c=>/TIDE|PARASOL|TSUNAMI|CROWN/.test(c)),'no beach names in the prison',[...seen]);
    R.shockwaveShot=shot;}

  // 5. Muzzle height, the warden's armour while firing, and the super's last rounds.
  {const s=start(5);s.enemies=[];s.area=6;s.backWall=areas[6].left+45;s.gate=areas[6].right-65;s.camera=areas[6].left+30;
    const pl=s.player;pl.x=areas[6].left+250;pl.y=560;
    const w=s.spawnEnemy('boss',pl.x+520,560);w.facing=-1;s.bossIntro=0;
    const fire=(plan)=>{s.prisonBullets=[];w.hp=w.maxHp;w.plan=plan;w.pose('GATLING_AIM');w.gatlingShots=plan==='super_warden'?18:10;w.gatlingAim=4;};
    fire('gatling_burst');let n=0;while(n++<40&&w.state!=='GATLING_FIRE'){pl.invuln=5;s.enemyAI(w);w.f++;}
    check(w.state==='GATLING_FIRE','warden reaches GATLING_FIRE',w.state);
    w.f=1;s.enemyAI(w);const bl=s.prisonBullets[0];
    check(bl&&Math.abs(bl.x-(w.x+w.facing*STREET.prisonMuzzle.warden))<1,'the round starts at the muzzle',bl&&bl.x-w.x);
    check(STREET.prisonMuzzle.height>=120&&STREET.prisonMuzzle.height<=140,'muzzle height matches the painted barrel',STREET.prisonMuzzle.height);
    pl.x=w.x-70;snap('warden-fire');
    const hp0=w.hp;pl.x=w.x-60;s.hurt(w,20,-1,false,'strike');
    check(w.state==='GATLING_FIRE'&&w.hp<hp0,'a light hit hurts the firing warden but does not stop him',[w.state,hp0-w.hp]);
    s.hurt(w,40,-1,true,'strike');check(w.state==='HIT_AIR','a knockdown blow stops him',w.state);
    w.z=0;w.vz=0;w.invuln=0;fire('super_warden');w.pose('GATLING_SWEEP');w.plan='super_warden';const knocks=[];
    for(let f=1;f<120&&w.state==='GATLING_SWEEP';f++){w.f=f;const before=s.prisonBullets.length;s.enemyAI(w);if(s.prisonBullets.length>before)knocks.push(!!s.prisonBullets[s.prisonBullets.length-1].knock);}
    R.superShots=knocks.length;
    check(knocks.length===18&&knocks.slice(0,15).every(k=>!k)&&knocks.slice(15).every(k=>k),'the last three super rounds knock down',knocks);
    // a robot's shot
    const g=s.spawnEnemy('gunbot',pl.x+300,560);g.facing=-1;g.plan='robot_shot';g.windup=1;g.pose('WINDUP');g.f=2;s.prisonBullets=[];s.enemyAI(g);
    check(s.prisonBullets.length===1&&Math.abs(s.prisonBullets[0].x-(g.x-STREET.prisonMuzzle.robot))<1,'the gunbot fires from its barrel',s.prisonBullets[0]&&s.prisonBullets[0].x-g.x);}

  // 6. Colour variants are baked once and keep the discharge cyan.
  {const raw=BeltArt.prisonSheets.get('robot'),v=BeltArt.prisonVariant('heavybot',raw);
    check(v&&v!==raw&&v===BeltArt.prisonVariant('heavybot',raw),'heavy robot variant is a cached canvas');
    const count=(img)=>{const c=document.createElement('canvas');c.width=384;c.height=384;const x=c.getContext('2d');x.drawImage(img,768,384,384,384,0,0,384,384);const d=x.getImageData(0,0,384,384).data;let cyan=0,peach=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;if(d[i+1]>d[i]+36&&d[i+2]>d[i]+36)cyan++;if(d[i]>200&&d[i+1]>150&&d[i+1]<215&&d[i+2]>110&&d[i+2]<190)peach++;}return{cyan,peach};};
    const a=count(raw),c=count(v);R.discharge={raw:a,heavy:c};
    check(c.cyan>=a.cyan*0.95&&c.peach<=a.peach+200,'the hit cell keeps its cyan discharge',[a,c]);
    check(BeltArt.prisonVariant('shanker',BeltArt.prisonSheets.get('inmate'))!==BeltArt.prisonSheets.get('inmate'),'the shanker has its own jumpsuit colour');
    const src=BeltArt.drawPrisonSheet.toString();check(!/hue-rotate/.test(src),'no per-frame hue filter left in the sheet renderer');}

  // 7. The camera slides into the new area before the wave appears.
  {const s=start(5);const pl=s.player;let n=0;
    while(s.locked&&n++<900){for(const e of s.enemies){e.dead=true;e.hp=0;}one();}check(!s.locked,'area 1 opens');
    pl.x=areas[0].right+111;pl.y=560;one();
    check(s.area===1&&s.areaPan===areas[1].left+30&&!s.alive().length,'entering area 2 starts the slide, no enemies yet',[s.area,s.areaPan,s.alive().length]);
    const cam0=s.camera;let frames=0;while(s.areaPan&&frames++<200)one();
    R.pan={from:Math.round(cam0-areas[1].left),frames};
    check(s.camera===areas[1].left+30&&s.alive().length>0&&s.locked,'the wave appears once the picture shows the new area',[s.camera-areas[1].left,s.alive().length]);
    check(frames>8&&frames<90,'the slide takes a moment, not forever',frames);
    check(s.alive().every(e=>e.x>s.camera&&e.x<s.camera+W),'the first wave stands inside the picture',s.alive().map(e=>Math.round(e.x-s.camera)));
    snap('area2-start');
    // the whole picture is the current area's board: the far right of the screen matches that board, not the next
    {game.draw();const px=(img,sx)=>{const t=document.createElement('canvas');t.width=8;t.height=8;const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(img,sx,300,8,8,0,0,8,8);return x.getImageData(0,0,8,8).data;};
      const cmp=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)d+=Math.abs(a[i]-b[i]);return Math.round(d/a.length);};
      const room=areas[1],board=BeltArt.prisonBoards.get(1);
      const sourceX=s.camera+1262-room.left+(board.width-(room.right-room.left))/2;
      const shown=px(canvas,1262),own=px(board,sourceX),next=px(BeltArt.prisonBoards.get(2),sourceX);
      R.seam={toOwn:cmp(shown,own),toNext:cmp(shown,next)};
      check(R.seam.toOwn<=6&&R.seam.toNext>R.seam.toOwn+6,'the right edge of the screen shows this area, not the next',R.seam);}}


  // Stage 6 backgrounds depend only on world position, including the frame on which the next wave is armed.
  {const s=start(5),pad=document.createElement('canvas');pad.width=W;pad.height=641;
    const c=pad.getContext('2d',{willReadFrequently:true});
    function render(area,camera){s.area=area;s.camera=camera;s.tick=54;s.bossPhaseBlend=0;BeltArt.drawPrisonStreet(s,c);}
    for(let i=1;i<areas.length;i++){
      const edge=areas[i].left,cam=edge-640;
      render(i-1,cam);const before=c.getImageData(0,0,W,641).data;
      render(i,cam);const after=c.getImageData(0,0,W,641).data;
      check(before.every((v,k)=>v===after[k]),'no repaint on crossing '+i);
      render(i,cam+8);const moved=c.getImageData(0,0,W,641).data;
      let error=0,count=0;
      for(let y=12;y<641;y+=7)for(let x=24;x<W-32;x+=9)for(let ch=0;ch<3;ch++){
        error+=Math.abs(moved[(y*W+x)*4+ch]-before[(y*W+x+8)*4+ch]);count++;
      }
      check(error/count<0.5,'floor, wall and fixtures scroll together '+i,error/count);
      const board=BeltArt.prisonBoards.get(i);check(board.width===2672&&board.height===641,'wide room '+i);
    }}

  // 8. Stand-in poses: lying flat, melee robot without muzzle flash, heavy robot hit.
  {const s=start(5);s.enemies=[];const pl=s.player;pl.x=260;pl.y=600;
    const mk=(kind,x,state,f=6,extra={})=>{const e=s.spawnEnemy(kind,x,540);e.facing=-1;e.pose(state);e.f=f;Object.assign(e,extra);return e;};
    mk('guard',420,'KNOCKDOWN');mk('inmate',640,'KNOCKDOWN');mk('heavybot',880,'KNOCKDOWN');mk('shanker',1080,'IDLE');
    s.bossIntro=0;snap('down-poses',.9);
    s.enemies=[];mk('automaton',420,'ATK_H',6,{plan:'melee'});mk('heavybot',640,'HIT_STAND');mk('chainbrute',860,'IDLE');mk('inmate',1040,'IDLE');mk('gunbot',1180,'WAKEUP',4);
    snap('standins',.9);}

  // 9. Bonus stage.
  const goto=(s,x,y,max=600)=>{let n=0;const h=s.player;while(n++<max&&(Math.abs(h.x-x)>6||Math.abs(h.y-y)>5)){const k={};if(Math.abs(h.x-x)>6)k[h.x<x?'ArrowRight':'ArrowLeft']=true;if(Math.abs(h.y-y)>5)k[h.y<y?'ArrowDown':'ArrowUp']=true;one(k);}return n;};
  const wreck=(s,pattern)=>{const y=s.bonus,h=s.player;goto(s,372,550);h.facing=1;let n=0,dup=0;
    while(y.hp>0&&n++<9000){
      if(!y.integrity[0]&&h.x<640){goto(s,372,585,300);goto(s,905,585,600);goto(s,905,550,200);one({ArrowLeft:true});}
      one({},pattern(n));
      const texts=y.popups.map(q=>q.text);if(new Set(texts).size!==texts.length)dup++;
    }return dup;};
  {const s=start('bonus'),y=s.bonus;check(y.max===2160&&y.sideMax===1080,'car has 2160 points',y.max);
    const dup=wreck(s,n=>n%6===0?{KeyJ:true}:{});
    R.mash={sec:+(y.elapsed/60).toFixed(1),hits:y.hits,rank:y.lastRank,crit:y.critCount,award:y.award};
    check(y.hp===0&&y.finish>0,'mashing still wrecks the car');
    check(!['SS','S'].includes(y.lastRank),'mashing alone is neither SS nor S',R.mash);
    check(y.elapsed/60>14,'the car lasts longer than a few seconds',R.mash.sec);
    check(!dup,'no callout is on screen twice',dup);
    // keep mashing the attack button: the epilogue must not be skipped before the owner screams
    let m=0,left=null;while(m++<900&&game.street===s){one({},m%6===0?{KeyJ:true}:{});if(game.street!==s){left={finish:y.finish,phase:y.epilogue&&y.epilogue.phase,screamAge:y.epilogue&&y.epilogue.screamAge};}}
    R.mashLeave=left;
    check(left&&(left.phase==='scream'||left.phase==='despair')&&(left.phase==='despair'||left.screamAge>=45),'the attack button skips only after the scream',left);
    check(game.street.stageIndex===4,'then stage 5 starts',game.street.stageIndex);}
  {const s=start('bonus'),y=s.bonus;wreck(s,n=>n%6===0?{KeyJ:true}:{});let f=0;while(y.finish<=83&&f++<300)one();
    one({},{Enter:true});check(game.street!==s&&game.street.stageIndex===4,'Enter skips early as before',y.finish);}
  {const s=start('bonus'),y=s.bonus;
    // Reading the reticle: a jump attack on a high weak point, a dash attack on the others.
    const h=s.player;let guard=0;
    while(y.hp>0&&guard++<80){
      const side=y.integrity[0]?0:1,dirKey=side===0?'ArrowRight':'ArrowLeft',edge=side===0?372:908;
      const t=BreakerYard.targets[side][Math.min(5,y.stages[side])];
      if(side===1&&h.x<640){goto(s,372,590,300);goto(s,1110,590,700);}
      if(t.pref==='high'){goto(s,edge,550,300);one({[dirKey]:true});one({},{KeyK:true});for(let i=1;i<70;i++)one({},i===8?{KeyJ:true}:{});}
      else{goto(s,side===0?190:1090,550,400);one({[dirKey]:true},{[dirKey]:true});one();one({[dirKey]:true},{[dirKey]:true});for(let i=0;i<55;i++)one({[dirKey]:true},i===6?{KeyJ:true}:{});}
    }
    R.skilled={sec:+(y.elapsed/60).toFixed(1),hits:y.hits,rank:y.lastRank,crit:y.critCount,award:y.award};
    check(y.hp===0,'reading the weak points wrecks the car',R.skilled);
    check(y.critCount>=12&&y.lastRank==='SS','and earns SS',R.skilled);
    snap('bonus-result');}
  {const s=start('bonus'),y=s.bonus,h=s.player;h.x=372;h.y=550;h.facing=1;
    // weak point 0 on the left is low: a grounded jab is not a critical, the same jab in the air is not either
    const jab={damage:20,reach:80,depth:20};y.hits=5;const c0=y.critCount;y.strike(s,h,{...jab});
    check(y.critCount===c0,'a jab on a ground weak point is no critical');
    h.state='DASH_ATTACK';y.strike(s,h,{...jab,damage:40});check(y.critCount===c0+1,'a dash attack on it is');h.state='IDLE';
    y.integrity[0]=y.sideMax*0.45;y.stages[0]=3;h.z=40;const c1=y.critCount;y.strike(s,h,{...jab});check(y.critCount===c1+1,'a jump attack on a high weak point is a critical');
    h.z=0;h.state='DASH_ATTACK';y.strike(s,h,{...jab,damage:40});h.state='IDLE';check(y.critCount===c1+1,'a grounded blow on a high weak point is not',BreakerYard.targets[0][y.stages[0]]);
    y.overdrive=100;const c2=y.critCount;y.strike(s,h,{...jab});check(y.critCount===c2,'overdrive alone does not make a critical');
    y.critCount=11;y.styleBonus=99999;check(y.getRank()!=='SS','SS needs twelve criticals');y.critCount=12;check(y.getRank()==='SS','twelve criticals and the points give SS');
    game.draw();}
  return {fails,R,shots};
});
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
if(errors.length)r.fails.push('page errors '+JSON.stringify(errors));
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({passed:!r.fails.length,fails:r.fails,results:r.R,shots:Object.keys(r.shots)},null,2)+'\n');
console.log(JSON.stringify(r.R));
if(r.fails.length){console.error('FAIL\n'+r.fails.join('\n'));process.exit(1);}
console.log('verify-fixes-v3411: all checks passed');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
