// Integration tests for the Eclipse encounters. Scripted states and finishing blows,
// not a playthrough. Set ECLIPSE_ART_SHOTS to a folder for rendered evidence.
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {pathToFileURL}=require('node:url');
(async()=>{
  const out=process.env.ECLIPSE_ART_SHOTS;
  if(out)fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({headless:true,args:['--mute-audio'],
    executablePath:process.env.CHROME_BIN||path.join(os.homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe')});
  try{
    const p=await browser.newPage();p.setDefaultTimeout(180000);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>window.requestAnimationFrame=()=>0);
    if(out)await p.exposeFunction('save', (n,b)=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from(b.split(',')[1],'base64')));
    await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
    const result=await p.evaluate(async shots=>{
      await Promise.all([BeltArt.ready,StageArt.ready,FighterSprites.ready]);
      let checks=0,draws=0;const check=(ok,msg)=>{if(!ok)throw Error(msg);checks++;};
      check(!BeltArt.errors.length&&!CB_ASSETS.failed.length,'decode');
      check([...BeltArt.images.keys()].filter(k=>k.startsWith('eclipse-')).length===24,'eclipse count');
      check([...BeltArt.images.keys()].filter(k=>k.startsWith('sun-')).length===23,'sunrise count');
      check([...BeltArt.images.keys()].filter(k=>k.startsWith('rq-')).length===12,'requiem count');
      check(RequiemArt.atlas.size===7,'requiem atlas');
      for(const [id,frames] of RequiemArt.atlas){
        check(frames.length===16,'frame count '+id);
        for(const frame of frames){
          const data=frame.getContext('2d').getImageData(0,0,frame.width,frame.height).data;
          let count=0;
          for(let i=3;i<data.length;i+=4)if(data[i]>140)count++;
          check(count>12000&&count<frame.width*frame.height*.94,'silhouette '+id+' '+frames.indexOf(frame));
        }
      }
      sound.init=()=>{};fighterVoice.play=fighterVoice.playCry=()=>false;
      game.awaitStart=false;input.keys={};input.just={};game.openHub();
      const snap=async name=>{
        const s=game.street;
        const before=s&&JSON.stringify([s.tick,s.timer,s.enemies.map(a=>[a.x,a.y,a.f,a.hp])]);
        game.draw();draws++;
        check(!s||before===JSON.stringify([s.tick,s.timer,s.enemies.map(a=>[a.x,a.y,a.f,a.hp])]),'render state '+name);
        if(shots&&name)await window.save(name,ctx.canvas.toDataURL());
      };
      game.streetStageMenu=true;game.streetStageCursor=7;await snap('stage-menu');
      const fresh=(hero=0)=>{game.startStreet(hero,7);return game.street;};
      const play=(s,n)=>{for(let i=0;i<n;i++){input.keys={};input.just={};s.update()}};
      const s=fresh();const ex=s.eclipse;
      play(s,115);await snap('briefing');
      const moves=new Set();
      for(let i=0;i<7;i++){
        ex.enter(s,i);ex.intro(s);play(s,58);
        await snap('intro-'+i);
        ex.scene='';const e=ex.leader;e.pose('IDLE');const p=s.player;
        p.invuln=0;await snap('arena-'+i);
        check(s.alive().length===(i===6?3:1),'roster '+i);
        if(i===6)check(s.twins.every(a=>a.enraged)&&s.twins.length===2,'rage');
        for(const m of ['rush','quake','fist','core']){
          e.enraged=true;e.darkMove=m;e.darkTime=0;e.darkLane=536;e.darkX=306;
          e.x=m==='fist'?461:914;e.y=536;e.facing=-1;e.duration=106;e.pose('ECLIPSE');
          p.x=306;p.y=536;p.invuln=10000;
          ex.clearDangers(s);
          for(let f=0;f<100;f++){
            e.f=f;e.animTick++;s.tick++;ex.moveTick(s,e);ex.effectsTick(s);s.updateBossClimax();
            if(f===30||f===47||f===62||f===85)
              await snap(f===47?m+'-'+i:f===30&&m==='rush'?'tell-'+i:null);
          }
          moves.add(i+'-'+m);
        }
        ex.clearDangers(s);
        if(i===6){
          const seen=new Set();
          e.pose('IDLE');e.x=850;e.cooldown=128;ex.nextStrike=Infinity;
          for(let seq=0;seq<4;seq++){
            for(const a of s.twins){a.pose('IDLE');a.cooldown=0;}
            ex.nextDuo=0;ex.duet(s);
            check(s.twins.every(a=>a.state==='SERAPH'&&a.planN===seq&&a.duo),'duet '+seq);
            seen.add(s.twinCall);play(s,46);await snap('duet-'+seq);play(s,43);
          }
          check(seen.size===4,'duet titles');
          continue;
        }
        e.pose('IDLE');e.enraged=false;e.hp=Math.floor(e.maxHp*.47);e.cooldown=88;e.x=841;
        ex.ai(s,e);
        check(e.enraged&&e.state==='ECLIPSE'&&e.ultimate&&e.invuln>0,'awakening '+i);
        for(let j=0;j<Math.ceil(e.duration*.4)+3;j++){e.f++;ex.moveTick(s,e);}
        check(s.bossHazards.length+ex.rays.length+ex.pulses.length+ex.bolts.length>0,'special '+i);
        await snap('awaken-'+i);
        ex.clearDangers(s);
      }
      // All six copies wake with the configured HP. A warning is harmless.
      // The actual blast clips exactly one partner and never its own caster.
      for(let round=7;round<=9;round++){
        const s=fresh(),ex=s.eclipse;ex.enter(s,round);ex.startBattle(s);
        const [a,b]=ex.members;
        for(const e of [a,b])check(e.copy&&e.hp===Math.round(.30*EclipseStage.roster[e.gateId][4]),'copy '+e.label);
        check(ex.link?.k===round-7&&a.state==='PACT'&&b.state==='PACT','linked');
        b.invuln=0;
        const h={kind:'meteor',x:b.x,y:b.y,owner:a,age:30,warn:30,fall:15,damage:25};
        s.bossHazards.push(h);ex.extraTick(s);
        check(a.hp===a.maxHp&&b.hp===b.maxHp,'warning hit');
        h.age=45;ex.extraTick(s);
        const hp=b.hp;
        check(hp<b.maxHp&&a.hp===a.maxHp&&ex.crossfire===1,'crossfire '+round);
        b.pose('IDLE');b.invuln=0;ex.extraTick(s);
        check(b.hp===hp&&ex.crossfire===1,'double crossfire');
        ex.linkTick(s);check(!ex.link&&a.state!=='PACT','interrupted link');
        b.hp=0;ex.linkTick(s);check(a.avenging&&a.damage>62&&!ex.link,'revenge');
      }
      for(const [round,kind] of [[7,'wind'],[8,'cross'],[9,'acid']]){
        const s=fresh(),ex=s.eclipse;ex.enter(s,round);ex.startBattle(s);
        s.player.invuln=300;play(s,18);
        check(ex.hazards.some(q=>q.type===kind&&q.t<0),'pair warning '+kind);
        await snap('link-'+round);
        play(s,130);
        check(!ex.link&&ex.members.every(a=>a.state!=='PACT'),'pair release '+round);
      }
      for(const dodge of [false,true]){
        const s=fresh(),ex=s.eclipse;ex.enter(s,6);ex.beginAct(s,5);
        const e=ex.leader,p=s.player;
        check(e.undead&&e.hp===1260&&e.maxHp===1260&&e.drawHeight>362,'transformation');
        ex.beginPattern(s,'grave');e.hp=800;p.invuln=0;
        const life=p.hp;
        for(let j=0;j<36;j++)ex.advancePattern(s); // v4.2.1 [FAIR-445] the drain lands on frame 37
        check(p.hp===life&&e.hp===800,'siphon windup');
        if(dodge)p.y-=80;
        ex.advancePattern(s);
        check(dodge?e.hp===800&&p.hp===life:e.hp===892&&p.hp<life,'siphon collision');
        await snap(dodge?'siphon-dodged':'siphon-hit');
      }
      {
        const s=fresh(),ex=s.eclipse;ex.enter(s,6);ex.scene='';
        const [e,l,m]=ex.members;
        ex.nextDuo=0;l.pose('IDLE');m.pose('HIT_AIR');ex.duet(s);
        check(l.state!=='SERAPH','phantom duet');
        m.dead=true;m.hp=0;ex.duet(s);
        check(l.state==='SERAPH'&&!l.duo&&s.twinCall==='紅蓮脚','solo');
        for(const n of [1,2,3,4]){
          ex.phase=n;e.hp=LastAct.floor[n]+1;
          s.grapple={attacker:s.player,victim:e};s.hurtHeld(5000);
          check(e.hp===LastAct.floor[n],'held floor '+n);s.grapple=null;
        }
      }
      // All six target orders. The sisters can be disabled, but no longer
      // award a kill. A lethal blow on the commander must stop at each cue.
      const orders=['012','021','102','120','201','210'],clears=[];
      for(const [j,order] of orders.entries()){
        const s=fresh(j),ex=s.eclipse;ex.enter(s,6);ex.startBattle(s);play(s,150);ex.leader.pose('IDLE');
        s.player.invuln=99999;
        const hit=e=>{
          e.invuln=0;e.pose('IDLE');e.settle();
          check(s.hurt(e,9999,1,true,'dash'),'damage '+order+' '+e.label);
        };
        for(const index of order){
          const target=ex.members[+index];
          hit(target);
          check(!s.finale&&!s.result&&target.hp===(+index?0:1574),'phase lock '+order+index);
        }
        for(const [n,scene,move] of [[2,'overheat','press'],[3,'lift','dive'],[4,'last','storm'],[5,'undead','feral']]){
          let budget=450;
          while(!ex.scene&&--budget)play(s,1);
          check(ex.scene===scene&&!s.result&&!s.finale,'scene '+scene+' / '+order);
          if(!j){play(s,105);await snap(scene);}
          while(ex.scene&&--budget)play(s,1);
          check(ex.phase===n&&ex.pattern?.id===move&&ex.music===(n===2?1:n===5?4:3),'act '+n+' '+order+' '+ex.music);
          check(s.alive().length===(n===2?3:1),'live counts '+n);
          while(ex.pattern&&--budget)play(s,1);
          check(budget>0,'stuck '+n);
          hit(ex.leader);
        }
        check(s.finale?.phase==='slow','missing finale '+order);
        play(s,29);if(!j)await snap('finish');
        play(s,630);
        check(s.result==='clear'&&s.kills===1,'ending '+order+' '+s.result+' '+s.kills);
        if(s.resultTick<FirstLight.hero+137)play(s,FirstLight.hero+137-s.resultTick);
        check(ex.music===2,'credits music');
        await snap('ending-'+j);clears.push(order);
      }
      check(moves.size===28,'move count');
      return {checks,draws,moves:moves.size,clears};
    },!!out);
    if(errors.length)throw Error(errors.join(';'));
    console.log(JSON.stringify(result));if(out)fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
