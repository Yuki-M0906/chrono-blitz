// v4.1.1. First run uses input only. Then use scripted states to isolate damage paths.
// Run from the project root. Optional DEBUG_SHOTS picks a directory for screenshots.
const {chromium} = require('playwright');
const path = require('node:path'), fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const output = process.env.DEBUG_SHOTS;

async function main() {
  if (output) fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch({headless:true,args:['--mute-audio'],
    executablePath:process.env.CHROME_BIN || path.join(require('node:os').homedir(),'AppData/Local/Google/Chrome/Application/chrome.exe')});
  try {
    const page = await browser.newPage(), errors = [];
    page.setDefaultTimeout(180000);
    page.on('pageerror', e => errors.push(e.message));
    // Supply the same fixed simulation ticks as the game loop, drawing at checkpoints.
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href,{timeout:180000});
    const report = await page.evaluate(async shots => {
      await Promise.all([BeltArt.ready, FighterSprites.ready, StageArt.ready]);
      let checks=0;
      const assert = (ok, what) => {
        checks++;
        if (ok) return;
        const s = game.street;
        throw Error(what + ' ' + JSON.stringify({scene:game.scene, area:s?.area, hero:s?.player.data.id,
          tick:s?.tick, hp:s?.player.hp, lives:s?.lives, result:s?.result, x:s?.player.x,pos:s?.player.state,locked:s?.locked,gate:s?.gate,wave:s?.wave,remaining:s?.alive().map(a=>[a.label,a.state,a.x]),sequence:s?.eclipse?.scene}));
      };
      assert(!BeltArt.errors.length && !FighterSprites.errors.length && !CB_ASSETS.failed.length, 'Image decode');
      sound.init=()=>{};
      const held = new Set(), images = {};
      const event = (type, code) => window.dispatchEvent(new KeyboardEvent(type, {code,bubbles:true,cancelable:true}));
      const keys = list => {
        for (const code of held) if (!list.includes(code)) {event('keyup',code); held.delete(code);}
        for (const code of list) if (!held.has(code)) {event('keydown',code); held.add(code);}
      };
      const step = (...codes) => {keys(codes); game.update();};
      const tap = code => {step(code); keys([]);};
      const click = rect => {
        const b = canvas.getBoundingClientRect();
        const opts = {bubbles:true,button:0,clientX:b.x+(rect.x+rect.w/2)*b.width/W,
          clientY:b.y+(rect.y+rect.h/2)*b.height/H};
        for (const type of ['mousedown','mouseup']) canvas.dispatchEvent(new MouseEvent(type,opts));
        step();
      };
      const draw = id => {
        game.draw();
        if (shots && id) images[id] = canvas.toDataURL('image/jpeg',.91).split(',')[1];
      };
      const collect = () => {
        const result = {...images};
        for (const key of Object.keys(images)) delete images[key];
        return result;
      };

      const best='neon_uprising_best';
      localStorage.setItem(best,'77');
      if(game.awaitStart)tap('Enter');
      assert(game.scene==='HUB'&&!game.streetDebug,'Default off');
      tap('ArrowRight');tap('Enter');
      assert(game.scene==='STREET_SELECT','Enter roster');
      draw('default');
      click({x:W-101,y:58,w:2,h:2});
      assert(game.streetDebug&&game.scene==='STREET_SELECT','Version switch');
      draw('enabled');
      tap('F2');assert(!game.streetDebug,'F2 off');
      tap('F2');assert(game.streetDebug,'F2 on');
      click(game.streetCard(1));
      for(let j=0;game.streetPreparing&&j<1000;j++)await new Promise(r=>setTimeout(r,20));
      assert(game.street?.debugMode&&game.street.stageIndex===0,'Launch');
      const stages=[],clears=[],visited=new Set();
      let previous=null,frame=0;
      for(;game.scene==='STREET'&&frame<120000;frame++){
        const s=game.street,p=s.player,id=s.stageIndex;
        if(previous!==s){
          stages.push(id);previous=s;
          assert(s.debugMode&&s.character===1,'Carry '+id);
        }
        if(p.hp!==p.maxHp||p.dead||s.result==='over')assert(false,'Damage in debug mode');
        if(s.result&&clears.at(-1)!==id){clears.push(id);draw('result-'+id);}
        if(s.eclipse&&!s.eclipse.scene)visited.add(s.area);
        if(!s.bonus&&!s.intro&&!s.finale&&!s.result&&p.state==='BURST'&&p.f===4&&!images['burst-'+id])draw('burst-'+id);
        if(frame%631===0)game.draw();
        const list=[];
        if(s.result||s.eclipse?.scene||s.intro>0||s.bossIntro>0){
          if(frame%16===0)list.push('Enter');
        }else if(!s.finale){
          if(s.bonus){
            if(p.y>471)list.push('KeyW');
            if(s.bonus.integrity[0]===0&&p.x<940)list.push('KeyD');
          }else if(frame%90!==0)list.push('KeyD'); // Re-press after events reset held inputs.
          if((s.bonus||s.alive().length)&&!p.cooldown&&frame%4===0)list.push(frame%8===0?'KeyL':'KeyC');
        }
        step(...list);
      }
      keys([]);
      assert(game.scene==='HUB'&&!game.streetDebug,'Exit and auto reset, route '+stages);
      assert(stages.join()==='0,1,2,3,-1,4,5,6,7'&&clears.join()===stages.join(),'All stages and bonus');
      assert(visited.size===10,'Eclipse encounters '+[...visited]);
      assert(localStorage.getItem(best)==='77','Debug run left high score intact');
      const fresh=(debug,stage=0,hero=0)=>{
        game.streetDebug=debug;
        game.startStreet(hero,stage);
        const s=game.street;s.intro=0;s.storyBanner=null;return s;
      };
      for(const hero of [0,1,2,3,4,5]){
        const s=fresh(true,0,hero),p=s.player;const e=s.enemies[0];
        p.weaponType='katana';p.weapon=5;p.invuln=0;
        const hp=p.hp;
        assert(!s.hurt(p,50000,1,true,'boss')&&p.hp===hp&&p.weapon===5&&p.state==='IDLE','Invulnerable '+hero);
        s.timer=1;step();step();assert(p.hp===hp&&!p.dead&&s.timer===1,'Timeout');
        e.invuln=0;e.x=p.x+54;e.y=p.y;
        s.attack(p);s.swing(p,p.attack);assert(e.hp===0,'Punch '+hero);
        const a=fresh(true,0,hero),b=a.player;
        b.hp=1;b.x=90;b.y=448;
        const target=a.spawnEnemy('boss',1201,617);target.invuln=150;
        tap(hero%2?'KeyC':'KeyL');
        assert(!a.burstCost()&&b.hp===1&&target.hp===0&&a.finale,'One HP full-screen burst '+hero);
      }
      for(const kind of ['throw','knee','rise','ex']){
        const s=fresh(true),p=s.player,e=s.enemies[0];e.x=p.x+46;e.y=p.y;
        if(kind==='ex'){
          s.startHeroEX();
          s.updateHeroProjectiles();
        }else{
          s.beginGrab(e);
          if(kind==='throw'){s.throwHeld(1);for(let i=0;s.grapple&&i<80;i++)s.updateGrab();}
          if(kind==='knee'){s.grapple.rest=0;tap('KeyJ');}
          if(kind==='rise'){s.startRising();for(let i=0;i<6;i++)s.updateActor(p);}
        }
        assert(!e.hp,'One hit '+kind+' '+e.state+' '+e.hp);
      }
      {
        const s=fresh(true,7),x=s.eclipse;x.enter(s,6);x.startBattle(s);
        const e=x.leader;e.invuln=90;
        assert(s.hurt(e,1,1)&&!e.hp&&s.finale?.boss===e&&!s.alive().length,'Commander falls before sisters');
        for(let j=0;!s.result&&j<950;j++)step();
        assert(s.result==='clear','Commander ending');
      }
      {
        const s=fresh(true,7),x=s.eclipse;x.enter(s,7);x.startBattle(s);
        const [a,b]=x.members;
        x.collateral(s,{owner:a,damage:14},()=>true);
        assert(a.hp===a.maxHp&&b.hp>0&&b.hp<b.maxHp,'Clone crossfire unchanged');
        s.addScore(123456);tap('Escape');assert(game.paused,'Pause');
        tap('KeyQ');assert(game.scene==='HUB'&&!game.streetDebug&&localStorage.getItem(best)==='77','Quit resets');
      }
      tap('Enter');assert(game.scene==='STREET_SELECT','Re-enter roster');
      tap('F2');tap('Escape');assert(game.scene==='HUB'&&!game.streetDebug,'Cancel resets');
      {
        const s=fresh(false),p=s.player,e=s.enemies[0];
        const hp=p.hp,eh=e.hp;p.invuln=0;
        assert(s.hurt(p,8,-1)&&p.hp===hp-8,'Normal damage');
        assert(s.hurt(e,1,1)&&e.hp===eh-1,'Normal enemy');
        s.addScore(1250);assert(s.saveBest()&&localStorage.getItem(best)===String(s.score),'Normal records');
        const a=fresh(false),cost=a.burstCost(),b=a.player;
        a.enemies[0].x=b.x+41;a.enemies[0].y=b.y;
        const far=a.spawnEnemy('boss',1180,584);
        tap('KeyL');
        assert(cost===Math.ceil(b.maxHp*.075)&&b.hp===b.maxHp-cost&&far.hp===far.maxHp,'Normal burst');
      }
      return {checks,frame,stages,clears,encounters:visited.size,images:collect()};
    },Boolean(output));
    if(errors.length)throw Error(errors.join(' | '));
    for(const [name,data] of Object.entries(report.images))fs.writeFileSync(path.join(output,name+'.jpg'),Buffer.from(data,'base64'));
    delete report.images;console.log('PASS DEBUG',JSON.stringify(report));
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
