// v3.34.0 coverage for the features added in v3.25-v3.29 that had no test: containers and their loot, the twelve
// items, weapons (equip with the attack button since v3.36.0, loss on a hit, art for every hero), 1UP ladder, combo ranks, story texts.
// Also F5-F7 of the v3.29.0 audit: best-score saving, remembered volumes, slider labels.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',args:['--mute-audio']});
try{
const out=path.resolve('verification/features-v3340');fs.mkdirSync(out,{recursive:true});
const ctx=await b.newContext({viewport:{width:1280,height:720}});
const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
const url=pathToFileURL(path.resolve('ai_studio_code.html')).href;
await p.goto(url,{timeout:180000});
const report=await p.evaluate(async()=>{
  await Promise.all([FighterSprites.ready,StageArt.ready,BeltArt.ready]);
  sound.init=()=>{};sound.playBGM=()=>{};sound.announce=()=>{};fighterVoice.play=()=>false;game.awaitStart=false;
  const checks=[],check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
  const step=(n,keys={},just={})=>{const s=game.street;for(let i=0;i<n;i++){input.keys=keys;input.just=i===0?just:{};s.update();}};
  const fresh=(hero,stage)=>{input.keys={};input.just={};game.startStreet(hero,stage);const s=game.street;s.intro=0;s.storyBanner=null;return s;};
  const room=(s,area)=>{s.area=area;s.wave=0;s.enemies=[];s.items=[];s.locked=true;s.wait=-1e9;s.metroEvent=null;s.bossIntro=0;
    s.camera=s.areaData().left;s.backWall=s.areaData().left+45;s.gate=s.areaData().right-65;s.player.x=s.areaData().left+300;s.player.y=550;};
  const canvas=()=>{const cv=document.createElement('canvas');cv.width=520;cv.height=480;return cv.getContext('2d',{willReadFrequently:true});};
  const opaque=c=>{const d=c.getImageData(0,0,520,480).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>170)n++;return n;};
  const ITEMS=['food','ramen','steak','drink','cash','gold','overdrive','pipe','bat','knife','katana','crowbar'];
  const BOXES=['crate','barrel','oil_drum','locker','vending','safe'];

  // ---- containers: every one of stages 1-4 opens, gives what it holds, and is drawn
  { const seenBox=new Set(),seenLoot=new Set();let total=0;
    for(let stage=0;stage<4;stage++){const s=fresh(1,stage);room(s,0);check(s.props.length>=10,'stage '+(stage+1)+' has its containers',s.props.length);
      for(const prop of s.props.slice()){total++;seenBox.add(prop.type);seenLoot.add(prop.loot);
        check(BOXES.includes(prop.type)&&ITEMS.includes(prop.loot),'known container and loot: '+prop.type+' / '+prop.loot);
        const c=canvas();c.translate(260-prop.x,400-prop.y);s.drawProp(c,prop);check(opaque(c)>800,'container is drawn: stage '+(stage+1)+' '+prop.id+' ('+prop.type+')');
        const score=s.score,items=s.items.length,waves=s.shockwaves.length;s.damageProp(prop,999);
        const drop=s.items[s.items.length-1];
        check(prop.hp<=0&&s.items.length===items+1&&drop.type===prop.loot&&drop.x===prop.x&&drop.y===prop.y,'breaking gives the loot: stage '+(stage+1)+' '+prop.id);
        check(s.score-score===(prop.type==='safe'?250:100),'breaking scores: '+prop.type,s.score-score);
        if(prop.type==='oil_drum')check(s.shockwaves.length>waves,'an oil drum explodes: stage '+(stage+1)+' '+prop.id);
        s.hitstop=0; } }
    check(BOXES.every(t=>seenBox.has(t)),'all six container kinds are used',[...seenBox]);
    check(ITEMS.filter(t=>t!=='cash'&&t!=='pipe').every(t=>seenLoot.has(t)),'containers hold every kind of item (cash comes from brutes, the pipe from stage 3)',[...seenLoot]);
    checks.push('containers checked: '+total); }
  { const s=fresh(1,0);room(s,0);const drum=s.props.find(q=>q.type==='oil_drum');const e=s.spawnEnemy('punk',drum.x+60,drum.y);e.cooldown=1e9;const hp=e.hp,pl=s.player;pl.x=drum.x-60;pl.y=drum.y;const php=pl.hp;
    s.damageProp(drum,999);check(e.hp<hp&&e.burnTicks>0&&pl.hp===php,'the explosion burns enemies and spares the hero',{enemy:hp-e.hp}); }
  { const s=fresh(1,0);room(s,0);const e=s.spawnEnemy('brute',s.player.x+200,550);e.hp=0;s.kill(e);check(s.items.some(it=>it.type==='cash'),'a brute drops cash'); }

  // ---- items
  { const take=(type,setup)=>{const s=fresh(1,0);room(s,0);s.props=[];const pl=s.player;if(setup)setup(pl,s);s.items.push({type,x:pl.x,y:pl.y,age:0});const before={hp:pl.hp,score:s.score};step(1,{KeyJ:1},{KeyJ:1});return {s,pl,before,taken:!s.items.some(it=>it.type===type)};};
    let r=take('food',pl=>pl.hp=10);check(r.taken&&r.pl.hp===10+Math.round(r.pl.maxHp*.36),'food restores 36 %');
    r=take('ramen',pl=>pl.hp=10);check(r.taken&&r.pl.hp===10+Math.round(r.pl.maxHp*.58),'ramen restores 58 %');
    r=take('steak',pl=>pl.hp=10);check(r.taken&&r.pl.hp===r.pl.maxHp,'steak restores everything');
    r=take('food');check(!r.taken&&!!r.pl.attack,'food is left on the ground at full life (the button attacks)');
    r=take('drink',pl=>{pl.hp=10;pl.cooldown=50;pl.exCooldown=50;pl.risingCooldown=30;});check(r.taken&&r.pl.hp===10+Math.round(r.pl.maxHp*.22)&&r.pl.cooldown<=0&&r.pl.exCooldown<=0&&r.pl.risingCooldown<=0,'the drink restores 22 % and readies every move');
    r=take('cash');check(r.taken&&r.s.score-r.before.score===1200,'cash scores 1200');
    r=take('gold');check(r.taken&&r.s.score-r.before.score===3500,'gold scores 3500');
    r=take('overdrive',pl=>{pl.cooldown=50;});check(r.taken&&r.pl.overdriveTicks>590&&r.pl.cooldown<=0,'overdrive lasts ten seconds');
    { const {s,pl}=r;for(let i=0;i<90;i++)step(1); // v3.36.0: the button press of take() now also throws a punch (items are collected by touch); let that chain run out
      const e=s.spawnEnemy('punk',pl.x+70,550);e.cooldown=1e9;e.hp=e.maxHp=1e6;for(let i=0;i<40&&pl.attack;i++)step(1);step(1,{KeyJ:1},{KeyJ:1});for(let i=0;i<20;i++)step(1);
      check(e.maxHp-e.hp===Math.round(30*pl.power*1.35),'overdrive adds 35 % to a punch',e.maxHp-e.hp); }
    for(const w of ['pipe','bat','knife','katana','crowbar']){r=take(w);check(r.taken&&r.pl.weaponType===w&&r.pl.weapon===STREET.weapons[w].uses,'picking up the '+w+' arms the hero',{type:r.pl.weaponType,uses:r.pl.weapon});}
    // drawn
    const s=fresh(1,0);room(s,0);for(const type of ITEMS){const c=canvas(),item={type,x:260,y:400,age:30};s.drawItem(c,item);check(opaque(c)>250,'item is drawn: '+type,opaque(c));} }

  // ---- weapons
  { const s=fresh(1,0);room(s,0);s.props=[];const pl=s.player;s.items.push({type:'bat',x:pl.x+60,y:pl.y,age:0});step(40,{KeyD:1});
    check(pl.weapon===0&&s.items.length===1,'walking over a weapon does not equip it (v3.36.0)');
    pl.x=s.items[0].x;step(1);step(1,{KeyJ:1},{KeyJ:1});for(let i=0;i<40&&pl.attack;i++)step(1);
    check(pl.weaponType==='bat'&&pl.weapon===STREET.weapons.bat.uses,'the attack button on top of a weapon equips it');
    const e=s.spawnEnemy('punk',pl.x+70,550);e.cooldown=1e9;pl.invuln=0;s.hurt(pl,5,-1,false);
    check(pl.weapon===0&&pl.weaponType===null&&s.lostWeapons.length===1&&s.lostWeapons[0].type==='bat','a hit knocks the weapon away');
    step(80);check(s.lostWeapons.length===0,'the lost weapon disappears'); }
  { for(let hero=0;hero<6;hero++){const s=fresh(hero,0);room(s,0);s.props=[];const pl=s.player,id=pl.data.id;
      for(const w of ['pipe','bat','knife','katana','crowbar']){pl.weapon=5;pl.weaponType=w;pl.attack=null;pl.invuln=0;pl.flashTimer=0;
        for(const [state,setup] of [['IDLE',()=>{}],['WALK_F',()=>{pl.gait=14;pl.walkBack=false;}],['STREET_DASH',()=>{}],['JUMP',()=>{}]]){pl.state=state;pl.f=3;setup();
          const c=canvas();c.translate(260,420);const drawn=BeltArt.drawWeaponHold(pl,c);check(drawn&&opaque(c)>4000,'carrying art: '+id+' '+w+' '+state,opaque(c));}
        pl.state='ATK_H';pl.attack={active:5,until:9,end:18,hit:new Set(),props:new Set()};
        for(const f of [1,7,14]){pl.f=f;const c=canvas();c.translate(260,420);const drawn=BeltArt.drawWeaponAttack(pl,c);check(drawn&&opaque(c)>4000,'attack art: '+id+' '+w+' frame '+f,opaque(c));}
        pl.attack=null; } } }

  // ---- throw direction
  { for(const dir of [-1,1]){const s=fresh(1,0);room(s,0);s.props=[];const pl=s.player;pl.x=s.areaData().left+600;const e=s.spawnEnemy('punk',pl.x+50,550);e.cooldown=1e9;e.hp=e.maxHp=1e6;pl.facing=1;s.beginGrab(e);
      check(pl.state==='HOLD','enemy is held');step(25);const key=dir<0?'KeyA':'KeyD';step(1,{[key]:1,KeyJ:1},{KeyJ:1});const x0=e.x;let flew=0;for(let i=0;i<70;i++){step(1);if(e.state==='HIT_AIR')flew=e.x-x0;}
      check(Math.sign(flew)===dir&&Math.abs(flew)>60,'holding '+(dir<0?'left':'right')+' throws that way',flew);} }

  // ---- 1UP ladder and combo ranks
  { const s=fresh(1,0);room(s,0);check(s.lives===3&&s.nextExtendScore()===20000,'first 1UP at 20,000');
    const ladder=[];for(const target of [19999,20000,80000,160000,250000,999999]){s.addScore(target-s.score);ladder.push(s.lives);}
    check(ladder.join()==='3,4,5,6,7,7'&&s.nextExtendScore()===null,'1UP at 20,000 / 80,000 / 160,000 / 250,000, then no more',ladder);
    const t=fresh(1,0);t.lives=9;t.addScore(20000);check(t.lives===9,'lives stop at nine');
    const ranks=[1,2,3,5,9,14,20,60].map(n=>{s.combo=n;return s.comboRank().grade;});check(ranks.join()==='D,D,C,B,A,S,SS,SS','combo ranks D / C / B / A / S / SS at 3 / 5 / 9 / 14 / 20 hits',ranks); }

  // ---- story
  { check(STREET.story.length===8&&STREET.story.length===STREET_STAGES.length,'eight chapters');
    STREET.story.forEach((ch,i)=>{check(!!ch.chapter&&ch.briefing.length>20,'chapter '+(i+1)+' has a briefing');
      check(CHARACTERS.every(d=>typeof ch.quotes[d.id]==='string'&&ch.quotes[d.id].length>4),'chapter '+(i+1)+' has a line for each of the six heroes');
      check(Array.isArray(ch.radio)&&ch.radio.filter(Boolean).every(t=>t.length<=66),'chapter '+(i+1)+' radio lines fit the banner',ch.radio.filter(Boolean).map(t=>t.length)); });
    for(let stage=0;stage<4;stage++){const s=fresh(1,stage);for(let area=1;area<5;area++){s.storyBanner=null;s.triggerStoryRadio(area);check(!!s.storyBanner&&s.storyBanner.text===STREET.story[stage].radio[area],'radio line: stage '+(stage+1)+' area '+(area+1));}}
    input.keys={};input.just={};game.startStreet(3,2);game.draw();check(game.street.intro===STREET.introFrames,'the briefing is shown when a stage starts'); }

  // ---- F5: the best score is written when it matters, not on every point
  { localStorage.removeItem('neon_uprising_best');const s=fresh(1,0);room(s,0);let writes=0;const real=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='neon_uprising_best')writes++;return real.call(this,k,v);};
    for(let i=0;i<50;i++)s.addScore(100);check(writes===0&&s.bestScore===5000,'F5 scoring does not write to storage',writes);
    game.togglePause();check(writes===1&&localStorage.getItem('neon_uprising_best')==='5000','F5 pausing saves the best score');game.togglePause();
    game.togglePause();game.togglePause();check(writes===1,'F5 nothing is written when the score did not change');
    s.addScore(100);s.finish(false);check(writes===2,'F5 game over saves it');
    const t=fresh(1,0);check(t.bestScore===5100,'F5 the saved best score is read back',t.bestScore);t.addScore(9000);game.openHub();check(writes===3&&localStorage.getItem('neon_uprising_best')==='9000','F5 leaving the stage saves it');
    Storage.prototype.setItem=real;localStorage.removeItem('neon_uprising_best'); }

  // ---- F7: sliders have names
  for(const id of ['bgmVol','seVol','voiceVol'])check((document.getElementById(id).getAttribute('aria-label')||'').length>2,'F7 slider '+id+' has a label for screen readers');
  return {version:STREET.version,checks};
});

// ---- F6: volumes and mute are remembered across visits (same browser profile, new page)
const checks=report.checks,check=(ok,name,detail)=>{if(!ok)throw Error(name+(detail===undefined?'':' :: '+JSON.stringify(detail)));checks.push(name);};
const read=pg=>pg.evaluate(()=>({bgm:document.getElementById('bgmVol').value,se:document.getElementById('seVol').value,voice:document.getElementById('voiceVol').value,
  s:[sound.bgmVol,sound.seVol,fighterVoice.volume,sound.muted],label:document.getElementById('btnMute').textContent,saved:localStorage.getItem('chrono_blitz_audio')}));
await p.evaluate(()=>localStorage.removeItem('chrono_blitz_audio'));
await p.goto(url,{timeout:180000});let v=await read(p);check(v.bgm==='65'&&v.se==='85'&&v.voice==='85'&&v.s[3]===false&&v.saved===null,'F6 defaults on a first visit',v);
await p.evaluate(()=>{const set=(id,val)=>{const el=document.getElementById(id);el.value=val;el.dispatchEvent(new Event('input',{bubbles:true}));};set('bgmVol',20);set('seVol',40);set('voiceVol',0);});
v=await read(p);check(v.saved==='{"bgm":20,"se":40,"voice":0,"muted":false}','F6 moving a slider saves the setting',v.saved);
await p.goto(url,{timeout:180000});v=await read(p);check(v.bgm==='20'&&v.se==='40'&&v.voice==='0'&&v.s[0]===.2&&v.s[1]===.4&&v.s[2]===0&&v.s[3]===false,'F6 the volumes are restored on the next visit',v);
await p.evaluate(()=>{sound.init=()=>{};document.getElementById('btnMute').click();});
await p.goto(url,{timeout:180000});v=await read(p);check(v.s[3]===true&&v.label.includes('OFF'),'F6 mute is restored on the next visit',v.label);
for(const bad of ['not json','{"bgm":900,"se":-5,"voice":"x","muted":"yes"}','[1,2]','null']){
  await p.evaluate(x=>localStorage.setItem('chrono_blitz_audio',x),bad);await p.goto(url,{timeout:180000});v=await read(p);
  check(v.bgm==='65'&&v.se==='85'&&v.voice==='85'&&v.s[0]===.65&&v.s[3]===false,'F6 a broken saved value is ignored: '+bad,v);}
await p.evaluate(()=>localStorage.removeItem('chrono_blitz_audio'));

assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
console.log({version:report.version,checks:report.checks.length,errors});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
