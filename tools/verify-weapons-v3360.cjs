// v3.36.0: the armed run (eight cells), the repaired weapon-attack sheets, and how items are picked up.
//   R  [ART-285]  an armed dash cycles eight run cells instead of sliding along as one still picture
//   W  [ART-286]  swing trails that were cut off at the cell edge are joined again (prepareWeaponSheet)
//   I  [ITEM-287] food, drinks and valuables are collected by touch; weapons only with the attack button
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/weapons-v3360');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
const report=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};sound.playPickup=()=>{};fighterVoice.play=()=>false;fighterVoice.playCry=()=>false;game.awaitStart=false;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const step=(n,keys={},just={})=>{const s=game.street;for(let i=0;i<n;i++){input.keys=keys;input.just=i===0?just:{};s.update();}};
  const fresh=(hero,stage=0)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const room=(s,area=0)=>{s.area=area;s.wave=0;s.enemies=[];s.items=[];s.props=[];s.locked=true;s.wait=-1e9;s.metroEvent=null;s.bossIntro=0;
    s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;};
  const HEROES=['kagura','volt','freya','titan','ayame','celine'],WEAPONS=['pipe','bat','knife','katana','crowbar'];
  const board=()=>{const cv=document.createElement('canvas');cv.width=640;cv.height=520;const c=cv.getContext('2d',{willReadFrequently:true});c.translate(300,440);return c;};
  const pixels=c=>c.getImageData(0,0,640,520).data;
  const differ=(a,b2)=>{let n=0;for(let i=3;i<a.length;i+=4)if((a[i]>128)!==(b2[i]>128))n++;return n;};

  // ---------------- R: armed run
  check(HEROES.every(h=>{const im=BeltArt.weaponRunSheets.get(h);return im&&im.width===2560&&im.height===1600;}),'R1 six armed run sheets of 2560 x 1600',[...BeltArt.weaponRunSheets.keys()]);
  { const real=BeltArt.drawArmedCell,calls=[];BeltArt.drawArmedCell=function(actor,c,sheet,col,row,nudge,trail){calls.push({col,row,trail,run:sheet===BeltArt.weaponRunSheets.get(actor.data.id)});return real.apply(this,arguments);};
    for(let hero=0;hero<6;hero++)for(const wt of [WEAPONS[hero%5],WEAPONS[(hero+2)%5]]){
      const s=fresh(hero);room(s);const pl=s.player;pl.weapon=9;pl.weaponType=wt;step(2);pl.pose('STREET_DASH');pl.facing=1;calls.length=0;
      const seen=[],shots=[];
      for(let i=0;i<8;i++){step(BeltArt.runHold,{KeyD:1});check(pl.state==='STREET_DASH','R2 '+HEROES[hero]+' keeps running',pl.state);
        const c=board();calls.length=0;check(BeltArt.drawWeaponHold(pl,c)===true,'R2 '+HEROES[hero]+' '+wt+': the armed run is drawn');
        check(calls.length===1&&calls[0].run&&calls[0].trail&&calls[0].row===WEAPONS.indexOf(wt),'R2 '+HEROES[hero]+' '+wt+': from the run sheet, own weapon row, with the dash trail',calls);
        seen.push(calls[0].col);shots.push(pixels(c));}
      check(new Set(seen).size===8&&seen.every((v,i)=>i===0||v===(seen[i-1]+1)%8),'R3 '+HEROES[hero]+' '+wt+': eight run cells in order, one every runHold updates',seen);
      for(let i=1;i<8;i++)check(differ(shots[i-1],shots[i])>400,'R4 '+HEROES[hero]+' '+wt+': the picture changes from cell '+(i-1)+' to '+i,differ(shots[i-1],shots[i]));
      // the legs are the unarmed run: same cell index as the unarmed dash at the same moment
      check(seen[7]===BeltArt.runCell(pl.f)-12,'R5 '+HEROES[hero]+' '+wt+': same cell as the unarmed run at this frame',[seen[7],BeltArt.runCell(pl.f)]);
    }
    // unarmed: not drawn by the weapon renderer; walking armed still uses the walk sheet without a trail
    { const s=fresh(1);room(s);const pl=s.player;step(2);pl.pose('STREET_DASH');step(4,{KeyD:1});check(BeltArt.drawWeaponHold(pl,board())===false,'R6 an unarmed dash is not drawn by the weapon renderer');
      pl.pose('IDLE');pl.weapon=9;pl.weaponType='bat';step(12,{KeyD:1});calls.length=0;BeltArt.drawWeaponHold(pl,board());
      check(pl.state==='WALK_F'&&calls.length===1&&!calls[0].run&&!calls[0].trail,'R7 the armed walk still uses the walk sheet, no trail',[pl.state,calls]); }
    // a hero without a run sheet falls back to the old single cell
    { const s=fresh(1);room(s);const pl=s.player,keep=BeltArt.weaponRunSheets.get('volt');pl.weapon=9;pl.weaponType='pipe';step(2);pl.pose('STREET_DASH');step(4,{KeyD:1});
      BeltArt.weaponRunSheets.delete('volt');calls.length=0;const ok=BeltArt.drawWeaponHold(pl,board());BeltArt.weaponRunSheets.set('volt',keep);
      check(ok===true&&calls.length===0,'R8 without a run sheet the old single dash cell is drawn',[ok,calls.length]); }
    BeltArt.drawArmedCell=real; }

  // ---------------- W: repaired weapon-attack sheets
  const W=BeltArt.weaponCellW,repairs={};
  check(W===448&&HEROES.every(h=>{const cv=BeltArt.weaponSheets.get(h);return cv&&cv.width===W*3&&cv.height===384*5;}),'W1 six repaired sheets with 448 px wide cells');
  const count=(cv,x,y,w,h)=>{const d=cv.getContext('2d',{willReadFrequently:true}).getImageData(x,y,w,h).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>24)n++;return n;};
  for(const h of HEROES){const moves=BeltArt.weaponRepairs.get(h),cv=BeltArt.weaponSheets.get(h);repairs[h]=moves;
    for(const m of moves){
      if(m.kind==='right'){
        // the piece is gone from the left of the cell it lay in, and the cell it belongs to now reaches past the old cut
        check(count(cv,m.from*W,m.row*384,44,270)===0,'W2 '+h+' row '+m.row+': nothing is left at the left edge of cell '+m.from,m);
        check(m.reach>345&&m.reach<W&&count(cv,m.to*W+m.reach-3,m.row*384,3,384)>0,'W3 '+h+' row '+m.row+': the trail of cell '+m.to+' continues to x = '+m.reach,m);
      } else if(m.kind==='above'){
        check(m.top>=0&&count(cv,m.to*W,(m.row+1)*384+m.top,384,3)>0,'W4 '+h+' row '+(m.row+1)+': the piece raised overhead is back on top of its cell',m);
      }
    }
  }
  check(repairs.volt.filter(m=>m.kind==='right').length===4&&repairs.titan.filter(m=>m.kind==='right').length===4&&repairs.titan.filter(m=>m.kind==='above').length===3,
    'W5 the known cut-off trails were found (VOLT 4, TITAN 4 and 3 overhead pieces)',{volt:repairs.volt.length,titan:repairs.titan.length});
  { // the joined trail has no gap at the old cut: VOLT's pipe swing, columns on both sides of x = 342
    const cv=BeltArt.weaponSheets.get('volt');check(count(cv,W+341,0,1,384)>6&&count(cv,W+343,0,1,384)>6&&count(cv,W+350,0,1,384)>6,'W6 VOLT pipe swing: the trail runs on across the old cut',[count(cv,W+341,0,1,384),count(cv,W+343,0,1,384)]); }
  { // drawn in the game: the swing cell is drawn from the wide cell, and nothing of the next pose leaks into it
    const real=CanvasRenderingContext2D.prototype.drawImage,calls=[];
    for(let hero=0;hero<6;hero++)for(const wt of WEAPONS){const s=fresh(hero);room(s);const pl=s.player;pl.x+=300;pl.weapon=9;pl.weaponType=wt;step(2);step(1,{KeyJ:1},{KeyJ:1});
      const cols=new Set();
      for(let i=0;i<40&&pl.attack;i++){step(1);if(!pl.attack||pl.state!=='ATK_H')break;const c=board();
        CanvasRenderingContext2D.prototype.drawImage=function(img,sx,sy,sw,sh){if(img===BeltArt.weaponSheets.get(pl.data.id))calls.push([sx,sy,sw,sh]);return real.apply(this,arguments);};
        calls.length=0;const ok=BeltArt.drawWeaponAttack(pl,c);CanvasRenderingContext2D.prototype.drawImage=real;
        check(ok&&calls.length===1&&calls[0][2]===W&&calls[0][0]%W===0&&calls[0][1]===WEAPONS.indexOf(wt)*384,'W7 '+HEROES[hero]+' '+wt+': one whole 448 px cell of the own row',calls);cols.add(calls[0][0]/W);}
      check(cols.size===3,'W8 '+HEROES[hero]+' '+wt+': the swing shows its three cells',[...cols]);}
  }

  // ---------------- I: picking things up
  const H=STREET.hit;
  const setup=(hero=1)=>{const s=fresh(hero);room(s);step(2);return s;};
  { const s=setup(),pl=s.player;pl.hp=pl.maxHp-200;s.items.push({x:pl.x+120,y:pl.y,type:'food',age:0});
    step(40,{KeyD:1});check(s.items.length===0&&pl.hp>pl.maxHp-200,'I1 food is collected by walking over it, no button',[s.items.length,pl.hp]);
    check(['WALK_F','IDLE'].includes(pl.state)&&!pl.attack,'I2 collecting by touch does not stop the walk',pl.state); }
  { const s=setup(),pl=s.player;s.items.push({x:pl.x+120,y:pl.y,type:'food',age:0});step(60,{KeyD:1});
    check(s.items.length===1&&pl.hp===pl.maxHp,'I3 with a full life bar the food stays on the ground',s.items.length); }
  { const s=setup(),pl=s.player;for(const t of ['cash','gold','drink','overdrive'])s.items.push({x:pl.x+90+s.items.length*40,y:pl.y,type:t,age:0});const score=s.score;
    step(90,{KeyD:1});check(s.items.length===0&&s.score===score+4700&&pl.overdriveTicks>0,'I4 valuables, drink and overdrive are collected by touch',[s.items.length,s.score-score]); }
  for(const wt of WEAPONS){ const s=setup(),pl=s.player;s.items.push({x:pl.x+110,y:pl.y,type:wt,age:0});step(70,{KeyD:1});
    check(pl.weapon===0&&s.items.length===1,'I5 walking over a '+wt+' does not equip it',[pl.weapon,s.items.length]);
    pl.x=s.items[0].x;step(1);step(1,{KeyJ:1},{KeyJ:1});
    check(pl.weapon>0&&pl.weaponType===wt&&s.items.length===0,'I6 the attack button on top of the '+wt+' equips it',[pl.weapon,pl.weaponType]); }
  { const s=setup(),pl=s.player;s.items.push({x:pl.x+110,y:pl.y,type:'bat',age:0});pl.pose('STREET_DASH');pl.facing=1;step(50,{KeyD:1});
    check(pl.weapon===0&&s.items.length===1,'I7 dashing over a weapon does not equip it either',[pl.weapon,s.items.length]); }
  { const s=setup(),pl=s.player;pl.hp=pl.maxHp-300;s.items.push({x:pl.x+260,y:pl.y,type:'ramen',age:0});pl.pose('STREET_DASH');pl.facing=1;step(60,{KeyD:1});
    check(s.items.length===0&&pl.hp>pl.maxHp-300,'I8 food is collected while dashing',[s.items.length,pl.state]); }
  { const s=setup(),pl=s.player;pl.hp=pl.maxHp-300;step(3);s.items.push({x:pl.x+10,y:pl.y+6,type:'food',age:0});step(2);
    check(s.items.length===0,'I9 an item that lands on a standing hero is collected',pl.state); }
  { const s=setup(),pl=s.player,e=s.spawnEnemy('punk',pl.x+70,pl.y);e.entering=false;e.cooldown=1e9;s.items.push({x:pl.x,y:pl.y,type:'pipe',age:0});step(1);
    check(s.enemyInReach(),'I10 the enemy counts as within reach');step(1,{KeyJ:1},{KeyJ:1});
    check(pl.weapon===0&&s.items.length===1&&!!pl.attack&&pl.state.startsWith('ATK'),'I10 with an enemy in reach the attack button attacks instead of lifting the weapon',[pl.weapon,pl.state]);
    e.x=pl.x-70;step(40);step(1,{KeyJ:1},{KeyJ:1});check(pl.weapon>0,'I11 an enemy behind the hero does not block lifting',pl.weapon); }
  { const s=setup(),pl=s.player;pl.hp=pl.maxHp-300;s.items.push({x:pl.x+50,y:pl.y,type:'cash',age:0},{x:pl.x+8,y:pl.y,type:'gold',age:0});const score=s.score;
    check(s.pickup('touch')&&s.score===score+3500,'I12 of two items in range the nearer one is taken first',s.score-score); }
  { const s=setup(),pl=s.player;pl.hp=pl.maxHp-300;s.items.push({x:pl.x,y:pl.y,type:'katana',age:0},{x:pl.x+4,y:pl.y,type:'steak',age:0});step(2);
    check(s.items.length===1&&s.items[0].type==='katana'&&pl.hp===pl.maxHp&&pl.weapon===0,'I13 food next to a weapon: the food is taken, the weapon stays',s.items.map(i=>i.type)); }
  { const s=setup(),pl=s.player;pl.weapon=5;pl.weaponType='pipe';s.items.push({x:pl.x,y:pl.y,type:'katana',age:0});step(1);step(1,{KeyJ:1},{KeyJ:1});const laid=s.items.find(i=>i.type==='pipe');
    check(pl.weaponType==='katana'&&laid&&laid.uses===5&&laid.dropped,'I14 swapping with the attack button still lays the old weapon down',[pl.weaponType,laid]); }
  { const s=setup(),pl=s.player;s.items.push({x:pl.x+H.pickupRange-6,y:pl.y,type:'cash',age:0});check(s.pickup()===true,'I15 a direct pickup() still takes any item in range');
    s.items.push({x:pl.x,y:pl.y,type:'pipe',age:0});check(s.pickup('touch')===false&&s.pickup('weapon')===true&&pl.weapon>0,'I15 the touch kind never takes a weapon'); }
  check(typeof game.street.autoEquipWeapon==='undefined','I16 the old auto-equip is gone');
  check(game.street.constructor.toString().includes('アイテムは触れて取得')||document.documentElement.innerHTML.includes('アイテムは触れて取得'),'I17 the on-screen hint tells the new rule');
  return {version:STREET.version,checks,repairs};
});
assert.equal(report.version,require('fs').readFileSync('ai_studio_code.html','utf8').match(/^  Version: ([\d.]+)/m)[1]); // v3.38.1: the version comes from the header, as in verify-dash
// one picture for the record: the six heroes swinging (cell 1) with a pipe
await p.evaluate(()=>{const cv=document.createElement('canvas');cv.id='wshot';cv.width=448*3;cv.height=384*2;cv.style.cssText='position:fixed;left:0;top:0;z-index:9999;width:1344px;height:768px';const g=cv.getContext('2d');g.fillStyle='#3a3e4a';g.fillRect(0,0,cv.width,cv.height);
  ['kagura','volt','freya','titan','ayame','celine'].forEach((h,i)=>g.drawImage(BeltArt.weaponSheets.get(h),448,h==='kagura'?384*3:0,448,384,i%3*448,Math.floor(i/3)*384,448,384));document.body.appendChild(cv);});
await p.setViewportSize({width:1344,height:768});
await p.screenshot({path:path.join(out,'swings.png'),clip:{x:0,y:0,width:1344,height:768}});
assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
