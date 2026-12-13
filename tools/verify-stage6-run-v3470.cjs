// v3.47.0 [TEST-380] Stage 6 from the first area to the warden's defeat, played by the real update loop. The hero
// cannot die and his blows are dealt by the test; everything else (waves, walking in, the twins, drop pods, the
// warden's two phases, the finale) is the game's own. Every frame each enemy must show a cell that exists, and the
// screen is drawn every eighth frame, so a missing sheet or a drawing error anywhere in the stage fails here.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/stage6-run-v3470');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(900000);p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const r=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  const fails=[],R={},shots={};
  const check=(ok,name,detail)=>{if(!ok)fails.push(name+(detail!==undefined?' '+JSON.stringify(detail):''));};
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;fighterVoice.playCry=()=>false;
  for(const k of Object.keys(sound))if(/^play/.test(k)&&typeof sound[k]==='function')sound[k]=()=>{};
  game.awaitStart=false;input.keys={};input.just={};
  game.startStreet(0,5);const s=game.street,pl=s.player,P=BeltArt.prisonSheets;
  const kinds=new Set(),sheets={},states=new Set(),missing=new Set(),areaAt={},snap={};
  let attacked=0,frames=0,stuck=0,lastArea=-1,enraged=false,scars=0,fxRings=0,pods=0,bolts=0,twins=false,maxEnemies=0,hits=0,ownBody=new Set();
  const LIMIT=90000;
  while(frames<LIMIT&&!s.result&&game.street===s){
    frames++;
    if(pl.hp<pl.maxHp)attacked++;pl.hp=pl.maxHp;s.timer=Math.max(s.timer,3000);if(pl.dead){pl.dead=false;pl.pose('IDLE');}
    input.keys={};input.just={};
    if(s.intro>0||s.bossIntro>0){if(frames%20===0)input.just={Enter:true};}
    else if(!s.finale){
      const alive=s.alive();
      if(!alive.length)input.keys={ArrowRight:true,KeyD:true}; // walk on when the floor is clear
      else if(frames%30===0){
        // one blow on one enemy in turn, so the others have the time to attack
        const turn=alive[(frames/30|0)%alive.length];
        for(const e of [turn])if(!e.invuln&&e.z<=0&&!['KNOCKDOWN','WAKEUP','DROP','HIT_AIR','ENRAGE','WINDUP','ATK_H','SLAM','GATLING_AIM','GATLING_FIRE','GATLING_SWEEP','TWIN_WINDUP','TWIN_ATTACK'].includes(e.state)&&Math.abs(e.x-s.camera-640)<700){
          if(s.hurt(e,58,e.x>=pl.x?1:-1,frames%72===0,'strike'))hits++;}
      }
    }
    try{game.update();}catch(err){fails.push('update threw at frame '+frames+': '+err.message);break;}
    if(s.area!==lastArea){lastArea=s.area;areaAt[s.area]=frames;stuck=0;}
    if(++stuck>20000){fails.push('no progress for 20000 frames in area '+(s.area+1)+', enemies '+s.alive().map(e=>e.kind+':'+e.state).join(','));break;}
    maxEnemies=Math.max(maxEnemies,s.enemies.length);
    for(const e of s.enemies){
      kinds.add(e.kind);states.add(e.kind+':'+e.state);if(e.twin)twins=true;if(e.warden&&e.enraged)enraged=true;
      const c=BeltArt.prisonCell(e);(sheets[e.kind]=sheets[e.kind]||new Set()).add(c.sheet);
      if(!P.has(c.sheet))missing.add(e.kind+':'+e.state+':'+c.sheet);
      else if(c.idx<0||c.idx>=Math.round(P.get(c.sheet).width/384)*Math.round(P.get(c.sheet).height/384))missing.add(e.kind+':'+e.state+':'+c.sheet+':'+c.idx);
      if(c.key===e.kind)ownBody.add(e.kind);
    }
    scars=Math.max(scars,s.prisonScars.length);if(s.shockwaves.some(q=>q.fx))fxRings++;pods=Math.max(pods,s.prisonPods.length);if(s.prisonBullets.some(q=>q.isPlasma))bolts++;
    if(frames%8===0){try{game.draw();}catch(err){fails.push('draw threw at frame '+frames+': '+err.message);break;}}
    // one picture per area, taken in the middle of a fight
    if(!snap[s.area]&&s.alive().length>=2&&s.locked&&s.tick%40===0&&frames-areaAt[s.area]>260){game.draw();snap[s.area]=1;shots['area'+(s.area+1)]=canvas.toDataURL('image/jpeg',.82).split(',')[1];}
    if(enraged&&!snap.p2&&s.bossPhaseBlend>=1&&s.alive().length){game.draw();snap.p2=1;shots['warden-phase2']=canvas.toDataURL('image/jpeg',.82).split(',')[1];}
  }
  R.frames=frames;R.result=s.result;R.areas=areaAt;R.kinds=[...kinds].sort();R.maxEnemies=maxEnemies;R.blows=hits;
  R.sheets=Object.fromEntries(Object.entries(sheets).map(([k,v])=>[k,v.size]));R.states=states.size;
  R.fx={scars,fxRings,pods,bolts};
  check(s.result==='clear','the stage is cleared',[s.result,frames,s.area]);
  check(Object.keys(areaAt).length===7,'all seven areas are entered',areaAt);
  check(['guard','enforcer','inmate','shanker','chainbrute','automaton','gunbot','heavybot','boss'].every(k=>kinds.has(k))&&twins,'every enemy of the stage appears',[...kinds]);
  check(missing.size===0,'every cell asked for exists',[...missing].slice(0,12));
  check(['enforcer','gunbot','heavybot','shanker','chainbrute'].every(k=>ownBody.has(k)),'the five enemies with a body of their own use it',[...ownBody]);
  check(enraged,'the warden reaches Phase 2');
  check(scars>0&&fxRings>0,'painted floor blows happen in play',R.fx);
  check(bolts>0,'a gunbot fires in play',R.fx);
  for(const k of ['enforcer','gunbot','heavybot'])check((sheets[k]||new Set()).size>=5,k+' goes through at least five sheets',sheets[k]&&[...sheets[k]]);
  check(sheets.enforcer.has('attack-enforcer')&&sheets.heavybot.has('melee-heavybot')&&sheets.gunbot.has('shoot-gunbot'),'they attack from their own sheets',[...sheets.enforcer,...sheets.gunbot,...sheets.heavybot]);
  R.attacksOnHero=attacked;
  return {fails,R,shots};
});
const fails=r.fails.slice();
if(errors.length)fails.push('page errors: '+errors.join(' | '));
for(const [k,v] of Object.entries(r.shots))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(v,'base64'));
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({version:'3.47.0',pass:!fails.length,fails,measured:r.R,shots:Object.keys(r.shots)},null,1));
console.log(JSON.stringify(r.R));
if(fails.length){console.error('FAIL\n'+fails.join('\n'));process.exitCode=1;}else console.log('PASS verify-stage6-run-v3470');
}finally{await b.close();}
})();
