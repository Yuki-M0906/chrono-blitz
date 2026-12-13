// v4.0.1 [FIX-425] Stage 8 follow-up fixes found by the v4.0.0 audit. Scripted states, not a playthrough.
//   1. a picture that failed to load does not stop the briefing, a boss card or the ending
//   2. rooms 1-6: a boss that falls after the hero's last life revives the hero (as every other stage does)
//   3. one GO prompt after a boss falls, not two      4. the time ring is empty at 000
//   5. stage 7 no longer calls its boss "FINAL"        6. unpausing during Krauss's slow finish does not replay the roar
//   7. the ending names both keys it accepts
// usage: node tools/verify-fixes-v401.cjs [html]
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),os=require('node:os');
const {pathToFileURL}=require('node:url');
(async()=>{
  const file=process.argv[2]||'ai_studio_code.html';
  const header=fs.readFileSync(file,'utf8').match(/^  Version: ([\d.]+)/m)[1];
  const browser=await chromium.launch({headless:true,args:['--mute-audio'],
    executablePath:process.env.CHROME_BIN||path.join(os.homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe')});
  try{
    const page=await browser.newPage();page.setDefaultTimeout(180000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>window.requestAnimationFrame=()=>0);
    await page.goto(pathToFileURL(path.resolve(file)).href,{timeout:180000});
    const report=await page.evaluate(async header=>{
      await Promise.all([BeltArt.ready,StageArt.ready,FighterSprites.ready]);
      const checks=[],fails=[];
      const check=(ok,name,detail)=>{checks.push(name);if(!ok)fails.push(name+(detail===undefined?'':' '+JSON.stringify(detail)));};
      sound.init=()=>{};fighterVoice.play=fighterVoice.playCry=()=>false;
      game.awaitStart=false;input.keys={};input.just={};game.openHub();
      const fresh=(hero=0,stage=7)=>{game.startStreet(hero,stage);return game.street;};
      const play=(s,n)=>{for(let i=0;i<n&&!s.result;i++){input.keys={};input.just={};s.update();}};
      const room=(i,hero=0)=>{const s=fresh(hero),ex=s.eclipse;ex.enter(s,i);ex.scene='';ex.leader.pose('IDLE');return s;};
      // Everything STREET.text writes during one frame.
      const texts=()=>{const seen=[],old=STREET.text;STREET.text=function(c,v,...rest){seen.push(String(v));return old.call(this,c,v,...rest);};
        try{game.draw();}finally{STREET.text=old;}return seen;};
      const draws=name=>{try{game.draw();return true;}catch(e){fails.push(name+': '+e.message);return false;}};

      check(STREET.version===header,'version matches the header',[STREET.version,header]);
      {const [a,b,c]=STREET.version.split('.').map(Number);check(a>4||(a===4&&(b>0||c>=1)),'version 4.0.1 or later',STREET.version);}

      // 1. Missing pictures.
      {
        const lost=['eclipse-scene-1','eclipse-plates-a','eclipse-plates-b','eclipse-trinity','eclipse-scene-8'];
        // v4.2.1 [TEST-444] Every picture the cards, the interludes and the ending film use, and every frame that shows them.
        lost.push(...[...BeltArt.images.keys()].filter(k=>/^(sun|rq)-/.test(k)&&!lost.includes(k)));
        const kept=lost.map(k=>[k,BeltArt.images.get(k)]);
        check(kept.every(([,v])=>v),'all test pictures exist before the test');
        for(const k of lost)BeltArt.images.delete(k);
        try{
          const s=fresh(),ex=s.eclipse;
          check(ex.scene==='story'&&draws('briefing without its picture'),'briefing draws without its picture');
          for(const i of [0,4,6]){ex.enter(s,i);ex.intro(s);play(s,24);check(ex.scene==='intro'&&draws('boss card '+i+' without its picture'),'boss card '+i+' draws without its picture');}
          s.finish(true);s.resultTick=60;
          check(s.result==='clear'&&draws('ending without its picture'),'ending draws without its picture');
          let filmOk=true,frames=0;for(let t=0;t<=LastAct.endingReady+60;t+=12){s.resultTick=t;frames++;if(!draws('ending film without pictures, frame '+t)){filmOk=false;break;}}
          check(filmOk&&frames>300,'the whole ending film draws without its pictures',frames);
          for(const i of [0,3,7,8,9,6]){const r=fresh(i%6),rx=r.eclipse;rx.enter(r,i);rx.startBattle(r);play(r,40);check(draws('fight '+i+' without pictures'),'fight in area '+i+' draws without its pictures');}
          for(const [area,scenes] of [[6,['gallery','audience','overheat','lift','last','undead','blast']],[7,['parade']],[9,['parade']]]){
            const r=fresh(),rx=r.eclipse;rx.enter(r,area);
            for(const scene of scenes){let ok=true;rx.scene=scene;for(rx.age=0;rx.age<=780&&ok;rx.age+=6)ok=draws('interlude '+scene+' without pictures, frame '+rx.age);check(ok,'interlude '+scene+' in area '+area+' draws without its pictures');}
          }
          {const r=fresh(),rx=r.eclipse;rx.enter(r,6);rx.startBattle(r);rx.beginAct(r,5);let ok=true;for(let k=0;k<260&&ok;k+=6){play(r,6);ok=draws('transformation without pictures, step '+k);}check(ok,'the transformation draws without its pictures');}
        }finally{for(const [k,v] of kept)BeltArt.images.set(k,v);}
        const s=fresh();check(draws('briefing with its picture'),'briefing still draws with its picture');
        s.finish(true);s.resultTick=60;check(draws('ending with its picture'),'ending still draws with its picture');
      }

      // 2. The last life in rooms 1-6.
      for(const i of [0,3,5]){
        const s=room(i),p=s.player,e=s.eclipse.leader;
        s.lives=1;s.kill(p);                      // the hero falls: LIFE x0
        check(p.dead&&s.lives===0,'room '+(i+1)+': hero down on the last life',[p.dead,s.lives]);
        play(s,30);e.hp=0;s.kill(e);              // the boss falls 30 frames later (a shot still in flight)
        play(s,140);
        check(!s.result&&!p.dead&&s.lives===1,'room '+(i+1)+': the hero gets up when the boss falls after him',[s.result,p.dead,s.lives]);
        play(s,60);check(!s.locked,'room '+(i+1)+': the exit opens after the revive',s.locked);
      }
      {
        const s=room(2),p=s.player;s.lives=1;s.kill(p);play(s,140);
        check(s.result==='over','a fall on the last life with the boss standing is still GAME OVER',s.result);
      }
      {
        const s=room(1),p=s.player,e=s.eclipse.leader;s.lives=3;s.kill(p);play(s,30);e.hp=0;s.kill(e);play(s,50);
        check(p.dead&&s.lives===2,'with lives left the hero still waits out the fall',[p.dead,s.lives]);
        play(s,90);check(!p.dead&&s.lives===2&&!s.result,'and gets up on the usual clock',[p.dead,s.lives,s.result]);
      }

      // 3. One GO prompt.
      {
        const s=room(0),e=s.eclipse.leader;e.hp=0;s.kill(e);play(s,70);
        const go=texts().filter(v=>/^GO\b/.test(v));
        check(!s.locked&&go.length===1,'stage 8 shows one GO prompt',go);
        const t=fresh(0,0);t.intro=0;t.storyBanner=null;t.enemies=[];t.locked=false;
        check(texts().filter(v=>/^GO\b/.test(v)).length===1,'stage 1 keeps its GO prompt');
      }

      // 4. Time ring.
      {
        const s=room(0),ring=()=>{const seen=[],old=ctx.arc;ctx.arc=function(x,y,r,a,b,...q){if(r===57)seen.push(+(b-a).toFixed(3));return old.call(this,x,y,r,a,b,...q);};
          try{game.draw();}finally{ctx.arc=old;}return seen;};
        s.timer=3600;const half=ring();check(half.length===1&&Math.abs(half[0]-Math.PI)<.01,'ring is half at 060',half);
        s.timer=-40;const none=ring();check(none.length===1&&none[0]===0,'ring is empty below 000',none);
        s.timer=7200;const full=ring();check(full.length===1&&Math.abs(full[0]-2*Math.PI)<.01,'ring is full at 120',full);
      }

      // 5. Stage 7 boss card.
      {
        const s=fresh(0,6);let ai=-1,wi=-1;
        s.stage.areas.forEach((a,i)=>(a.waves||[]).forEach((w,j)=>{if(w.includes('boss')){ai=i;wi=j;}}));
        check(ai>=0,'stage 7 has a boss wave',[ai,wi]);
        s.area=ai;s.wave=wi;s.enemies=[];s.twins=[];s.bossCutIn=null;s.spawnWave();
        check(s.bossCutIn&&s.bossCutIn.title==='CAPTAIN DRAKE'&&!/FINAL/.test(s.bossCutIn.kicker),'stage 7 boss card does not say FINAL',s.bossCutIn&&s.bossCutIn.kicker);
        const c=fresh().eclipse;check(/FINAL/.test(STREET.story[7].chapter),'stage 8 is the final chapter');
      }

      // 6. Unpausing during the slow finish.
      {
        const s=room(6);for(const a of s.enemies.slice()){a.hp=0;s.kill(a);}
        play(s,12);
        check(s.finale&&s.finale.phase==='slow'&&s.finale.voiceId==='krauss','the final trio falls into the slow finish',s.finale&&[s.finale.phase,s.finale.voiceId]);
        const heard=[],old=EclipseAudio.fx;EclipseAudio.fx=function(snd,name,...q){heard.push(name);return false;};
        try{s.resumeVoice();}finally{EclipseAudio.fx=old;}
        check(!heard.includes('death'),'unpausing does not replay the death roar',heard);
      }

      // 7. Ending prompt.
      {
        const s=fresh(2);s.finish(true);s.resultTick=typeof LastAct==='undefined'?60:LastAct.endingReady;const seen=texts();
        check(seen.some(v=>/ENTER\s+\/\s+SPACE/.test(v)&&/ゲーム選択へ/.test(v)),'ending names ENTER and SPACE',seen.filter(v=>/ENTER/.test(v)));
        input.just={Space:true};game.update();check(game.scene==='HUB','SPACE returns to the hub from the ending',game.scene);
      }
      return {version:STREET.version,checks:checks.length,fails};
    },header);
    console.log(JSON.stringify(report));
    if(errors.length||report.fails.length){console.log('FAIL');for(const f of report.fails)console.log(f);for(const e of errors)console.log('page error: '+e);process.exitCode=1;}
    else console.log('PASS v4.0.1 stage 8 fixes — '+report.checks+' checks');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
