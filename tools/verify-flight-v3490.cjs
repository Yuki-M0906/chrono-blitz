// v3.49.0. From the project root with playwright installed. CHROME_BIN and FLIGHT_SHOTS optional.
// Play the shipped game with simulated key presses. Do not inject damage, health, stock, time or warps.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({headless:true,args:['--mute-audio'],
    executablePath:process.env.CHROME_BIN||path.join(require('os').homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe')});
  try{
    const page=await browser.newPage(),errors=[],out=process.env.FLIGHT_SHOTS;
    if(out)fs.mkdirSync(out,{recursive:true});
    page.setDefaultTimeout(180000);page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
    await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
    const init=await page.evaluate(async shots=>{
      await Promise.all([BeltArt.ready,FighterSprites.ready,StageArt.ready]);
      if(BeltArt.errors.length||FighterSprites.errors.length||CB_ASSETS.failed.length)throw Error('asset decode failed');
      const images=[...BeltArt.images.keys()].filter(id=>id.startsWith('flight-'));
      if(images.length!==30||FLIGHT_AREAS.length!==12||STREET_STARTS[7].id!==7||STREET_STARTS[8].id!=='bonus')throw Error('flight manifest');
      window.music=[];sound.init=()=>{};sound.playBGM=id=>music.push(id);
      fighterVoice.play=fighterVoice.playCry=()=>false;
      window.snap=()=>ctx.canvas.toDataURL('image/jpeg',.91).split(',')[1];
      input.keys={};input.just={Enter:1};game.update();
      const click=r=>{input.clicked=true;input.mouseX=r.x+r.w/2;input.mouseY=r.y+r.h/2;game.update();};
      click(game.streetStageButton());game.draw();const menu=shots?snap():null;
      click(game.streetStageOption(6));
      if(game.streetStartStage!==6||game.hubChoice!==1)throw Error('stage picker');
      input.just.Enter=1;game.update();input.just.Enter=1;game.update();
      // Wait on preparation tasks, not on a display frame.
      for(let j=0;j<900&&game.streetPreparing;j++)await new Promise(r=>setTimeout(r,15));
      if(game.street?.stageIndex!==6||game.scene!=='STREET')throw Error('stage launch');
      return {menu,images:images.length};
    },!!out);
    if(init.menu)fs.writeFileSync(path.join(out,'menu.jpg'),Buffer.from(init.menu,'base64'));
    for(let hero=0;hero<6;hero++){
      const stats=await page.evaluate(({hero,shots})=>{
        if(hero)game.startStreet(hero,6);
        const s=game.street,p=s.player,rooms=new Set(),waves=new Set(),crew=new Set(),cuts=new Set(),twin=new Set(),pilot=new Set(),frames={};
        const check=(v,k)=>{if(!v)throw Error(k+' '+[s.area,s.wave,s.tick,p.data.id,p.state,s.result]);};
        check(s.character===hero,'wrong starter');
        let last={},ticks=0,draws=0,landed=0,solo=false,images={},phase=false,paused=false;
        const capture=id=>{
          if(frames[id])return;
          frames[id]=true;game.draw();draws++;
          if(shots && (!hero||id==='controls'))images[id==='controls'?id+'-'+hero:id]=snap();
        };
        for(;ticks<96000&&!s.result;ticks++){
          const keys={};
          if(s.intro||s.bossIntro){if(ticks%5===0)keys.Enter=1;}
          else if(!p.dead&&!s.finale&&!s.flightTransition&&!s.flightLanding){
            const d=a=>Math.hypot(a.x-p.x,(a.y-p.y)*1.5);
            const e=s.alive().filter(a=>!['HIT_AIR','KNOCKDOWN','WAKEUP','DROP'].includes(a.state)).sort((a,b)=>d(a)-d(b))[0];
            if(!s.alive().length)keys.KeyD=1;
            else if(p.state==='HOLD'){if(ticks%5===0)keys.KeyJ=1;}
            else if(e){
              const dx=e.x-p.x,dy=e.y-p.y;
              if(Math.abs(dx)>p.reach-10||dx*p.facing<0)keys[dx>0?'KeyD':'KeyA']=1;
              if(Math.abs(dy)>12)keys[dy>0?'KeyS':'KeyW']=1;
              if(dx*p.facing>=-8&&Math.abs(dy)<48&&Math.abs(dx)<p.reach){
                if(p.exCooldown<=0&&!p.attack&&!s.rising&&ticks%3===0)keys.KeyU=1;
                else if(ticks%5===0)keys.KeyJ=1;
              }
            }
          }
          input.keys=keys;input.just=Object.fromEntries(Object.entries(keys).filter(([k])=>!last[k]));last=keys;
          game.update();rooms.add(s.area);
          if(s.alive().length)waves.add(s.area+'/'+s.wave);
          for(const a of [p,...s.enemies]){
            check([a.x,a.y,a.z,a.vz,a.displayY()].every(Number.isFinite)&&a.z>=0,'position');
            if(a.crew)crew.add(a.crew+'-'+a.crewHue);
            if(a.twin&&a.state==='TWIN_ATTACK'){twin.add(a.twinMode);capture('twins');}
            if(a.flightBoss==='drake'){
              if(a.enraged)phase=true;
              if(['CHARGE','ATK_H','SLAM'].includes(a.state)){pilot.add(a.plan);capture('drake-'+a.plan);}
            }
          }
          if(s.twins.length&&s.alive().length===1)solo=true;
          if(s.bossCutIn?.age===45)capture('intro-'+s.area+'-'+s.bossPhase);
          if(s.flightTransition){
            const e=s.flightTransition;cuts.add(e.from);
            if(e.from===5&&[45,94,180,233,308].includes(e.f))capture('takeoff-'+e.f);
            if(e.from===9&&e.f===65)capture('approach');
          }else if(s.flightLanding){
            const t=s.flight.landing;landed=t;
            if(t===52)capture('controls');
            if([143,197,233,269,286,421].includes(t))capture('landing-'+t);
            if(t===277&&!paused){
              game.togglePause();game.update();check(t===s.flight.landing,'pause');game.togglePause();paused=true;
            }
          }else if(!s.intro&&!s.bossIntro&&!s.finale&&s.alive().length&&!s.bossCutIn){
            if(p.x-s.areaData().left>440||s.area===11)capture('area-'+s.area);
            if(p.x-s.areaData().left>1490)capture('far-'+s.area);
          }
          if(ticks%(hero?326:25)===0){game.draw();draws++;}
        }
        check(s.result==='clear'&&s.kills===75&&rooms.size===12&&waves.size===26&&crew.size===24,'campaign');
        check(solo&&twin.size>=3&&phase&&pilot.has('super_drake'),'boss moves');
        check(cuts.size===11&&s.flightLanded&&s.flight.landing===455&&landed===454&&paused,'touchdown');
        capture('result');
        check([9,10,11,7].every(id=>music.includes(id)),'music');
        input.keys={};for(let j=0;j<49;j++)game.update();
        input.just={Enter:true};game.update();
        check(game.scene==='STREET'&&game.street.eclipse&&game.street.stageIndex===7
          &&game.street.score===s.score&&game.street.lives===s.lives&&game.street.kills===s.kills,'carry to eclipse');
        const tracks=music.slice();music.length=0;
        return {hero:p.data.id,ticks,draws,kills:s.kills,crew:crew.size,rooms:rooms.size,waves:waves.size,landed:s.flight.landing,tracks,images};
      },{hero,shots:!!out});
      for(const [k,data] of Object.entries(stats.images))fs.writeFileSync(path.join(out,k+'.jpg'),Buffer.from(data,'base64'));
      delete stats.images;console.log(JSON.stringify(stats));
    }
    if(errors.length)throw Error(errors.join(' '));
    console.log('PASS stage 7 and all six pilots');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
