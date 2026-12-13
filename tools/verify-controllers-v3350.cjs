// v3.35.0 [INPUT-280] [INPUT-281] Gamepads and touch controls (Controllers in the hand-written part of the page).
// Gamepads are simulated by replacing navigator.getGamepads; touches by PointerEvents with pointerType 'touch'.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/controllers-v3350');fs.mkdirSync(out,{recursive:true});
const open=async(viewport)=>{
  const ctx=await b.newContext({viewport,hasTouch:true});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.PADS=[];Object.defineProperty(navigator,'getGamepads',{value:()=>window.PADS,configurable:true});});
  await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
  await p.evaluate(async()=>{
    await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
    sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};sound.playUI=()=>{};fighterVoice.play=()=>false;game.awaitStart=false;
    window.T={
      pad(slot,o={}){const buttons=Array.from({length:17},(_,i)=>({pressed:!!(o.b||[]).includes(i),value:(o.b||[]).includes(i)?1:0}));
        window.PADS[slot]={connected:true,index:slot,mapping:'standard',axes:[o.x||0,o.y||0,0,0],buttons};},
      unplug(slot){window.PADS[slot]=null;},
      step(n=1){for(let i=0;i<n;i++){Controllers.poll();game.update();}},
      fresh(hero=1,stage=0){input.keys={};input.just={};game.paused=false;game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;
        s.area=0;s.wave=0;s.enemies=[];s.items=[];s.props=[];s.locked=true;s.wait=-1e9;s.bossIntro=0;s.camera=s.areaData().left;s.backWall=s.areaData().left+45;
        s.gate=s.areaData().right-65;s.player.x=s.areaData().left+400;s.player.y=550;return s;},
      reset(){window.PADS=[];Controllers.stick.id=null;Controllers.stick.x=Controllers.stick.y=0;Controllers.touchButtons.clear();Controllers.kick=null;Controllers.poll();input.keys={};input.just={};input.clicked=false;},
      touch(el,type,x,y,id=7){const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:id,bubbles:true,cancelable:true,
        clientX:r.left+r.width*(x===undefined?.5:x),clientY:r.top+r.height*(y===undefined?.5:y)}));},
      rect(id){const r=document.getElementById(id).getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};}
    };
  });
  return {ctx,p,errors};
};
const {p,errors}=await open({width:1280,height:720});
const checks=await p.evaluate(()=>{
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  // ---- gamepad 1: directions
  { const s=T.fresh(),pl=s.player,x0=pl.x;T.pad(0,{b:[15]});T.step(20);
    check(input.keys.KeyD===true&&pl.x>x0+20,'G1 the D-pad walks the hero',pl.x-x0);
    T.pad(0,{});T.step(2);check(!input.keys.KeyD,'G1 letting go releases the key');
    const x1=pl.x;T.pad(0,{x:-.4});T.step(10);check(!input.keys.KeyA&&Math.abs(pl.x-x1)<1,'G2 a stick below the threshold does nothing');
    T.pad(0,{x:-.6});T.step(10);check(input.keys.KeyA===true&&pl.x<x1-8,'G2 a stick beyond the threshold walks');
    T.pad(0,{y:-.9});T.step(1);check(input.keys.KeyW&&!input.keys.KeyA,'G2 the stick gives up / down as well');
    T.pad(0,{b:[12,13,14]});T.step(1);check(input.keys.KeyW&&input.keys.KeyS&&input.keys.KeyA,'G2 every D-pad direction is read');T.reset(); }
  // ---- gamepad 1: action buttons in the side-scrolling game
  { let s=T.fresh(),pl=s.player;T.pad(0,{b:[2]});T.step(2);check(!!pl.attack,'G3 X attacks');T.reset();
    s=T.fresh();pl=s.player;T.pad(0,{b:[0]});T.step(3);check(pl.z>0||pl.state==='JUMP','G3 A jumps',pl.state);T.reset();
    s=T.fresh();pl=s.player;T.pad(0,{b:[3]});T.step(3);check(pl.exCooldown>0||!!pl.attack,'G3 Y is the hero EX move',{ex:pl.exCooldown,state:pl.state});T.reset();
    s=T.fresh();pl=s.player;const e=s.spawnEnemy('punk',pl.x+60,550);e.cooldown=1e9;e.entering=false;const hp=pl.hp;T.pad(0,{b:[5]});T.step(12);
    check(pl.state==='BURST'||pl.hp<hp,'G3 RB is the emergency burst',pl.state);T.reset();
    s=T.fresh();pl=s.player;T.pad(0,{b:[1]});T.step(1);check(input.keys.KeyI===true,'G3 B is the grab / slide key during play');T.reset(); }
  // ---- double flick of the stick = dash
  { const s=T.fresh(),pl=s.player;pl.facing=1;T.pad(0,{x:1});T.step(2);T.pad(0,{});T.step(2);T.pad(0,{x:1});T.step(3);
    check(pl.state==='STREET_DASH','G4 two flicks of the stick start the run',pl.state);T.reset(); }
  // ---- pause, leave, menus
  { const s=T.fresh();T.pad(0,{b:[9]});T.step(1);check(game.paused===true,'G5 START pauses');
    T.step(5);check(game.paused===true,'G5 holding START does not toggle again');
    T.pad(0,{});T.step(1);T.pad(0,{b:[9]});T.step(1);check(game.paused===false,'G5 START resumes');
    T.pad(0,{});T.step(1);T.pad(0,{b:[8]});T.step(1);check(game.scene==='STREET','G5 BACK does nothing while playing');
    T.pad(0,{});T.step(1);T.pad(0,{b:[9]});T.step(1);T.pad(0,{});T.step(1);T.pad(0,{b:[8]});T.step(1);
    check(game.scene==='HUB','G5 BACK on the pause screen returns to the game select',game.scene);T.reset(); }
  { game.openHub();T.step(2);const seen=[];const keep=input.clear.bind(input);input.clear=()=>{if(input.just.Enter)seen.push('Enter');if(input.just.Escape)seen.push('Escape');keep();};
    T.pad(0,{b:[0]});T.step(1);T.pad(0,{});T.step(1);check(seen.includes('Enter'),'G6 A confirms in a menu',seen);
    seen.length=0;T.pad(0,{b:[9]});T.step(1);T.pad(0,{});T.step(1);check(seen.includes('Enter'),'G6 START confirms in a menu',seen);
    game.scene='STREET_SELECT';seen.length=0;T.pad(0,{b:[1]});T.step(1);check(game.scene==='HUB'&&!input.keys.KeyI,'G6 B goes back in a menu',game.scene);
    input.clear=keep;T.reset(); }
  { toggleModal(true);T.pad(0,{b:[1]});T.step(1);check(game.modalOpen===false,'G6 B closes the command list');T.reset();
    toggleModal(true);T.pad(0,{b:[8]});T.step(1);check(game.modalOpen===false,'G6 BACK closes the command list');T.reset(); }
  // ---- versus: buttons of both pads
  { game.scene='BATTLE';const one=()=>input.getPlayer(0,true),two=()=>input.getPlayer(1,true);const grab=(slot,button,read,key)=>{T.reset();game.scene='BATTLE';game.paused=true;
      if(slot===1)T.pad(0,{});T.pad(slot,{b:[button]});Controllers.poll();const v=read()[key];T.reset();return v;};
    check(grab(0,2,one,'light')&&grab(0,0,one,'heavy')&&grab(0,5,one,'special')&&grab(0,3,one,'superBtn')&&grab(0,1,one,'throwBtn')&&grab(0,4,one,'burstBtn'),'G7 versus 1P: X A RB Y B LB are light, heavy, special, super, throw, burst');
    check(grab(1,2,two,'light')&&grab(1,0,two,'heavy')&&grab(1,5,two,'special')&&grab(1,3,two,'superBtn')&&grab(1,1,two,'throwBtn')&&grab(1,4,two,'burstBtn'),'G7 versus 2P: the second pad has the same buttons');
    game.scene='BATTLE';game.paused=true;T.pad(0,{});T.pad(1,{x:.8,y:.8});Controllers.poll();const d=two();check(d.right&&d.down&&!one().right,'G7 the second pad moves 2P only');
    T.reset();game.scene='BATTLE';game.paused=true;T.pad(0,{b:[0]});Controllers.poll();check(!input.just.Enter,'G7 A is not a confirm during a versus round');
    game.paused=false;T.reset();game.openHub(); }
  // ---- unplugging, shared keys
  { const s=T.fresh();T.pad(0,{b:[15,2]});T.step(1);check(input.keys.KeyD&&input.keys.KeyJ,'G8 held before unplugging');T.unplug(0);T.step(1);
    check(!input.keys.KeyD&&!input.keys.KeyJ,'G8 unplugging releases everything');
    Controllers.set('one',new Set(['KeyD']));Controllers.set('two',new Set(['KeyD']));Controllers.set('one',new Set());
    check(input.keys.KeyD===true,'G8 a key held by two devices stays down until both let go');
    Controllers.set('two',new Set());check(!input.keys.KeyD,'G8 then it is released');Controllers.held.delete('one');Controllers.held.delete('two');Controllers.mode='keys';T.reset(); }
  return checks;
});
// ---- touch
const touchChecks=await p.evaluate(()=>{
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const pad=document.getElementById('touchPad'),stick=document.getElementById('tpStick'),shown=()=>getComputedStyle(pad).display!=='none';
  Controllers.touchSeen=false;Controllers.mode='keys';
  let s=T.fresh();T.step(1);check(!shown(),'T1 no touch controls before the screen is touched');
  T.touch(document.getElementById('gameCanvas'),'pointerdown');T.step(1);check(shown(),'T1 touching the screen shows them during play');
  game.openHub();T.step(1);check(!shown(),'T1 hidden in the menus');
  s=T.fresh();T.step(1);check(shown(),'T1 back in the game');
  toggleModal(true);T.step(1);check(!shown(),'T1 hidden behind the command list');toggleModal(false);T.step(1);
  T.pad(0,{b:[15]});T.step(1);check(!shown(),'T1 a gamepad hides them');T.reset();
  T.touch(document.getElementById('gameCanvas'),'pointerdown');T.step(1);check(shown(),'T1 a touch brings them back');
  // stick
  s=T.fresh();T.step(20);let pl=s.player;const x0=pl.x;T.touch(stick,'pointerdown',.75,.5);T.step(15);check(input.keys.KeyD===true&&pl.x>x0+15&&pl.state!=='STREET_DASH','T2 the pad walks',{dx:pl.x-x0,state:pl.state});
  T.touch(stick,'pointermove',.5,.1);T.step(2);check(input.keys.KeyW&&!input.keys.KeyD,'T2 up');
  T.touch(stick,'pointermove',.2,.85);T.step(2);check(input.keys.KeyS&&input.keys.KeyA,'T2 diagonals');
  T.touch(stick,'pointermove',.55,.5);T.step(2);check(!input.keys.KeyW&&!input.keys.KeyS&&!input.keys.KeyA&&!input.keys.KeyD,'T2 the centre is neutral');
  T.touch(stick,'pointerup',.55,.5);T.step(2);
  s=T.fresh();pl=s.player;pl.facing=1;T.touch(stick,'pointerdown',.8,.5);T.step(6);T.touch(stick,'pointermove',.99,.5);T.step(6);
  check(pl.state==='STREET_DASH','T3 pushing the pad to the edge starts the run',pl.state);
  T.touch(stick,'pointerup',.99,.5);T.step(2);check(!input.keys.KeyD,'T3 lifting the finger releases');
  s=T.fresh();pl=s.player;pl.facing=1;T.touch(stick,'pointerdown',.99,.5);T.step(6);check(pl.state==='STREET_DASH','T3 a touch that starts at the edge runs too',pl.state);T.touch(stick,'pointerup');T.step(2);
  T.touch(stick,'pointerdown',.8,.5,3);T.touch(stick,'pointerup',.8,.5,9);T.step(1);check(input.keys.KeyD===true,'T3 another finger lifting does not release the pad');T.touch(stick,'pointercancel',.8,.5,3);T.step(1);check(!input.keys.KeyD,'T3 a cancelled touch releases');
  // buttons
  const btn=id=>document.getElementById(id);
  s=T.fresh();pl=s.player;T.touch(btn('tpAttack'),'pointerdown');T.step(2);check(!!pl.attack&&btn('tpAttack').classList.contains('down'),'T4 the attack button attacks');T.touch(btn('tpAttack'),'pointerup');T.step(1);check(!input.keys.KeyJ&&!btn('tpAttack').classList.contains('down'),'T4 and is released');
  s=T.fresh();pl=s.player;T.touch(btn('tpJump'),'pointerdown');T.step(3);check(pl.z>0||pl.state==='JUMP','T4 jump');T.touch(btn('tpJump'),'pointerup');T.step(1);
  s=T.fresh();T.touch(btn('tpGrab'),'pointerdown');T.step(1);check(input.keys.KeyI===true,'T4 grab');T.touch(btn('tpGrab'),'pointerup');T.step(1);
  s=T.fresh();pl=s.player;T.touch(btn('tpEx'),'pointerdown');T.step(3);check(pl.exCooldown>0||!!pl.attack,'T4 EX');T.touch(btn('tpEx'),'pointerup');T.step(1);
  s=T.fresh();T.touch(btn('tpBurst'),'pointerdown');T.step(1);check(input.keys.KeyL===true,'T4 burst');T.touch(btn('tpBurst'),'pointerup');T.step(1);
  s=T.fresh();T.step(1);T.touch(stick,'pointerdown',.8,.5,3);T.touch(btn('tpAttack'),'pointerdown',.5,.5,4);T.step(1);check(input.keys.KeyD&&input.keys.KeyJ,'T4 pad and button together (two fingers)');
  T.touch(stick,'pointerup',.8,.5,3);T.touch(btn('tpAttack'),'pointerup',.5,.5,4);T.step(1);
  T.touch(btn('tpPause'),'pointerdown');T.touch(btn('tpPause'),'pointerup');T.step(1);check(game.paused===true&&shown(),'T5 the pause button pauses (controls stay)');
  T.touch(btn('tpPause'),'pointerdown');T.touch(btn('tpPause'),'pointerup');T.step(1);check(game.paused===false,'T5 and resumes');
  T.touch(btn('tpHelp'),'pointerdown');T.touch(btn('tpHelp'),'pointerup');T.step(1);check(game.modalOpen===true,'T5 the help button opens the command list');toggleModal(false);T.step(1);
  // leaving play while a finger is down
  T.touch(stick,'pointerdown',.8,.5,3);T.touch(btn('tpAttack'),'pointerdown',.5,.5,4);T.step(1);game.openHub();T.step(2);
  check(!input.keys.KeyD&&!input.keys.KeyJ&&!shown(),'T6 leaving the game releases what the fingers held');
  s=T.fresh();T.step(2);check(!input.keys.KeyD&&!input.keys.KeyJ,'T6 nothing is stuck in the next game');
  check(!!document.getElementById('padHelp')&&/ゲームパッド/.test(document.getElementById('padHelp').textContent),'T7 the command list explains the gamepad and touch controls');
  return checks;
});
// A real key press (trusted) hides the touch controls.
await p.evaluate(()=>{T.fresh();T.touch(document.getElementById('gameCanvas'),'pointerdown');T.step(1);});
assert.equal(await p.evaluate(()=>getComputedStyle(document.getElementById('touchPad')).display),'block');
await p.keyboard.press('KeyD');
assert.equal(await p.evaluate(()=>{T.step(1);return getComputedStyle(document.getElementById('touchPad')).display;}),'none','a real key hides the touch controls');
touchChecks.push('T1 a real key press hides them');
// ---- layout at desktop and phone sizes
const layout=async(page,label)=>{
  const r=await page.evaluate(()=>{T.fresh();T.touch(document.getElementById('gameCanvas'),'pointerdown');T.step(1);game.draw();
    const ids=['tpStick','tpAttack','tpJump','tpGrab','tpEx','tpBurst','tpPause','tpHelp'],app=T.rect('app'),bar=T.rect('toolbar');
    return {app,bar,items:ids.map(id=>({id,...T.rect(id)}))};});
  const hit=(a,c)=>a.l<c.r-1&&c.l<a.r-1&&a.t<c.b-1&&c.t<a.b-1;
  for(const a of r.items){
    assert(a.l>=r.app.l-1&&a.r<=r.app.r+1&&a.t>=r.app.t-1&&a.b<=r.app.b+1,label+': '+a.id+' is inside the game frame');
    assert(!hit(a,r.bar),label+': '+a.id+' does not cover the toolbar');
    for(const c of r.items)if(a!==c)assert(!hit(a,c),label+': '+a.id+' and '+c.id+' do not overlap');
    if(a.id!=='tpStick')assert(Math.min(a.w,a.h)>=24,label+': '+a.id+' is large enough to touch',a);
  }
  await page.screenshot({path:path.join(out,'touch-'+label+'.png')});
  return label+' layout: '+r.items.length+' controls inside the frame, no overlaps';
};
touchChecks.push(await layout(p,'1280x720'));
const phone=await open({width:844,height:390});touchChecks.push(await layout(phone.p,'844x390'));
const small=await open({width:667,height:375});touchChecks.push(await layout(small.p,'667x375'));
assert.deepEqual([...errors,...phone.errors,...small.errors],[]);
const report={version:'3.35.0',checks:[...checks,...touchChecks],count:checks.length+touchChecks.length,browserErrors:[]};
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log('controllers v3.35.0: '+report.count+' checks passed');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
