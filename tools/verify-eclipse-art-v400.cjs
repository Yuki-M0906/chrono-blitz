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
    await p.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href);
    const result=await p.evaluate(async shots=>{
      await Promise.all([BeltArt.ready,StageArt.ready,FighterSprites.ready]);
      let checks=0,draws=0;const check=(ok,msg)=>{if(!ok)throw Error(msg);checks++;};
      check(!BeltArt.errors.length&&!CB_ASSETS.failed.length,'decode');
      check([...BeltArt.images.keys()].filter(k=>k.startsWith('eclipse-')).length===24,'eclipse count');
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
        e.pose('IDLE');e.enraged=false;e.hp=Math.floor(e.maxHp*.47);e.cooldown=88;e.x=841;
        ex.ai(s,e);
        check(e.enraged&&e.state==='ECLIPSE'&&e.ultimate&&e.invuln>0,'awakening '+i);
        for(let j=0;j<Math.ceil(e.duration*.4)+3;j++){e.f++;ex.moveTick(s,e);}
        check(s.bossHazards.length+ex.rays.length+ex.pulses.length+ex.bolts.length>0,'special '+i);
        await snap('awaken-'+i);
        ex.clearDangers(s);
        if(i===6){
          s.twinNext=0;for(const a of s.twins){a.pose('IDLE');a.cooldown=0;}
          e.pose('IDLE');e.x=850;e.cooldown=128;ex.duet(s);play(s,64);await snap('trio');
        }
      }
      const orders=['012','021','102','120','201','210'];const clears=[];
      for(const [j,order] of orders.entries()){
        const s=fresh(j),ex=s.eclipse;ex.enter(s,6);ex.scene='';ex.leader.pose('IDLE');
        s.player.invuln=800;
        for(let q=0;q<3;q++){
          const e=ex.members[Number(order[q])];e.invuln=0;e.pose('IDLE');e.settle();
          check(s.hurt(e,9999,1,true,'dash'),'defeat '+order+q);
          if(q<2){
            play(s,85);
            check(!s.finale&&!s.result&&s.alive().length===2-q,'early win '+order+q);
          }
        }
        check(s.finale?.phase==='slow','missing finale '+order);
        play(s,29);if(!j)await snap('finish');
        play(s,630);
        check(s.result==='clear'&&s.kills===3&&ex.music===2,'ending '+order+' '+s.result+' '+s.kills);
        await snap('ending-'+j);
        clears.push(order);
      }
      check(moves.size===28,'move count');
      return {checks,draws,moves:moves.size,clears};
    },!!out);
    if(errors.length)throw Error(errors.join(';'));
    console.log(JSON.stringify(result));if(out)fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(result,null,2));
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
