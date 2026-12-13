// Run from the project root with Playwright installed. CHROME_BIN is optional.
// ECLIPSE_SHOTS selects a screenshot directory. No writes by default.
// One browser, one page. Mouse / keyboard events go through Input. No debug commands,
// forced state transitions, injected attacks, HP changes or edits to stage settings.
const {chromium} = require('playwright');
const path = require('node:path'), fs = require('node:fs');
const {pathToFileURL} = require('node:url');
const output = process.env.ECLIPSE_SHOTS;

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
    await page.evaluate(async shots => {
      await Promise.all([BeltArt.ready, FighterSprites.ready, StageArt.ready]);
      const assert = (ok, what) => {
        if (ok) return;
        const s = game.street;
        throw Error(what + ' ' + JSON.stringify({scene:game.scene, area:s?.area, hero:s?.player.data.id,
          tick:s?.tick, hp:s?.player.hp, lives:s?.lives, result:s?.result, sequence:s?.eclipse?.scene}));
      };
      assert(!BeltArt.errors.length && !FighterSprites.errors.length && !CB_ASSETS.failed.length, 'Image decode');
      const order = ['voss','maw','oswald','vesper','warden','drake','krauss'];
      assert(typeof EclipseStage !== 'undefined' && STREET_STARTS[7]?.title === 'ECLIPSE CITADEL' &&
        STREET_STARTS[8]?.id === 'bonus' && CHARACTERS.length === 6, 'Stage / fighter menu');
      const atlas = ['plates-a','plates-b','trinity', ...order.slice(0,-1),
        ...Krauss.sheets.map(id => 'krauss-' + id), ...Array.from({length:8}, (_,i) => 'scene-' + (i+1))];
      for (const id of atlas) assert(BeltArt.images.has('eclipse-'+id), 'Missing '+id);
      // Audio is not under test. Avoid filling an audio queue faster than real time.
      sound.init = () => {};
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
      const launch = async hero => {
        assert(game.scene === 'HUB', 'Hub before selection');
        click(game.streetStageButton());
        assert(game.streetStageMenu, 'Stage list');
        if (!hero) draw('select');
        click(game.streetStageOption(7));
        assert(game.hubChoice === 1 && game.streetStartStage === 7 && !game.streetStageMenu, 'Pick stage 8');
        tap('Enter');
        assert(game.scene === 'STREET_SELECT', 'Roster screen');
        click(game.streetCard(hero));
        for (let j=0;game.streetPreparing && j<900;j++) await new Promise(r=>setTimeout(r,15));
        const s = game.street;
        assert(game.scene === 'STREET' && s?.character === hero && s.stageIndex === 7 &&
          s.player.data.id === CHARACTERS[hero].id && s.eclipse?.scene === 'story', 'Stage launch');
      };
      const pause = id => {
        const s = game.street;
        const snapshot = () => JSON.stringify([s.tick,s.timer,s.area,s.eclipse.scene,s.eclipse.age,
          ...[s.player,...s.enemies].map(a=>[a.f,a.state,a.x,a.y,a.z,a.hp])]);
        const before = snapshot();
        tap('Escape');
        assert(game.isPaused(), 'Pause');
        draw(id);
        for (let i=0;i<12;i++) step('KeyD','KeyJ');
        assert(before === snapshot(), 'World moved during pause');
        tap('Escape');
        assert(!game.isPaused() && s.tick === JSON.parse(before)[0]+1, 'Resume');
      };
      // Choose moves and movement only. Read target locations from the live game.
      const drive = s => {
        const p=s.player, live=s.alive();
        if (p.dead || s.finale || s.hitstop || s.rising || p.z || p.attack) return [];
        const rise = () => input.keys.KeyS ? (s.riseTap != null ? ['KeyW'] : []) : ['KeyS'];
        // Different EX ranges favor different spacing while waiting for a wakeup.
        const id=p.data.id,short=id==='kagura'||id==='celine';
        const leaderFirst=s.area===6 && (short||id==='freya'||id==='titan');
        const edge=short?42:id==='ayame'?38:44;
        const gap=id==='ayame'||id==='volt'?105:id==='celine'?165:180;
        if (leaderFirst && p.state==='HOLD' && s.grapple?.victim.twin && s.eclipse.leader.hp>0)
          return input.keys.KeyK ? [] : ['KeyK'];
        if (p.state === 'HOLD') return p.risingCooldown <= 0 ? rise() : (input.keys.KeyJ ? [] : ['KeyJ']);
        if (!STREET.ready(p) && p.state !== 'STREET_DASH') return [];
        const walk = (dx,dy,tolerance) => {
          const list = [];
          if (Math.abs(dx)>tolerance) list.push(dx>0?'KeyD':'KeyA');
          if (Math.abs(dy)>10) list.push(dy>0?'KeyS':'KeyW');
          return list;
        };
        if (!live.length) {
          if (s.locked || s.area===6) return [];
          // Collect recovery and overdrive on the way to the gate.
          const item = s.items.find(i => p.hp < p.maxHp && ['food','ramen','steak'].includes(i.type)) ||
            s.items.find(i => i.type==='overdrive');
          return item ? walk(item.x-p.x,item.y-p.y,10) : ['KeyD'];
        }
        const available = e => !e.invuln && !['KNOCKDOWN','HIT_AIR','WAKEUP','GRABBED'].includes(e.state);
        const cost = e => leaderFirst && e.eclipseId==='krauss' ? -1 :
          (available(e) ? 0 : 1300) + Math.hypot(e.x-p.x,1.8*(e.y-p.y));
        const e = live.sort((a,b)=>cost(a)-cost(b))[0];
        const dx=e.x-p.x, dy=e.y-p.y, dist=Math.abs(dx), lane=Math.abs(dy);
        const forward = dx>0?'KeyD':'KeyA', facing=dx*p.facing>=-8;
        const b=s.eclipse.pattern;
        const danger=y=>[y>538?'KeyW':'KeyS',...(dist>175?[forward]:[])];
        let keep=list=>list;
        if(s.area===6&&s.eclipse.phase<5){
        // v4.2.1 [BOT-447] Threat map. Every attack in this stage fixes its place and time when it is announced, so the
        // bot works out how many frames remain before something lands where it stands (or would stand) and leaves for
        // the nearest lane that stays clear while it can still get there. It no longer waits inside a marked zone when
        // the boss cannot be attacked, and it does not start a long move that would hold it through the next impact.
        const ex=s.eclipse, NONE=1e9;
        const laneSpeed={kagura:2.4,volt:3,freya:2.2,titan:2.1,ayame:2.7,celine:2.4}[id]; // measured, pixels a frame
        // Everything that will land on (x,y): frames from now, how long it stays, and the height it reaches.
        const threats=(x,y)=>{
          const list=[];
          const at=(t,ok,len=0,z=120)=>{if(ok&&t+len>=0)list.push({t:Math.max(0,t),len:len+Math.min(0,t),z});};
          const zone=(t,len,zx,zy,w,d,z=120)=>at(t,Math.abs(x-zx)<w+12&&Math.abs(y-zy)<d+8,len,z);
          const b=ex.pattern;
          if(s.area===6&&b){
            const t=b.t,L=ex.leader;
            if(b.id==='trinity')zone(89-t,0,b.x,b.y,220,58);
            if(b.id==='press'){
              zone(54-t,0,b.x,b.y,154,48);zone(86-t,0,b.x,b.y,132,38);zone(122-t,0,b.x,b.y,132,38);
              if(t<65)for(const off of [-194,0,194])zone(101-t+Math.round(Math.abs(off)/18),13,b.x+off,b.y,64,32,NONE);
              if(!b.interrupted)zone(177-t,0,b.x,b.y,142,50);
            }
            if(b.id==='dive'&&!b.interrupted)zone(64-t,0,b.x,b.y,142,50);
            if(b.id==='storm'&&!b.interrupted)for(const [hit,lane] of [[70,b.y],[101,b.y>535?b.y-79:b.y+79]])
              at(hit-t,(x-(L.x+L.facing*67))*L.facing>=-28&&Math.abs(y-lane)<40,16,118);
            if(b.id==='feral'&&!b.interrupted&&t<=129)zone(33-(t-1)%43,0,b.x,b.y,146,47);
            if(b.id==='grave'&&!b.interrupted)for(const hit of [37,81])zone(hit-t,0,b.x,b.y,118,43,94);
          }
          for(const q of ex.hazards){
            if(q.t>9)continue;
            if(q.type==='cross')at(-q.t,Math.abs(Math.abs(y-q.y)-Math.abs(x-q.x)*.205)<32,9,105);
            else zone(-q.t,9,q.x,q.y,q.w,q.d,91);
          }
          for(const h of s.bossHazards){
            const dx=Math.abs(x-h.x),dy=Math.abs(y-h.y);
            if(h.kind==='lightning'||h.kind==='geyser')at(h.warn-h.age,dx<h.r+10&&dy<40,h.active,NONE);
            else if(h.kind==='meteor')at(h.warn+h.fall-h.age,dx<78&&dy<42,6,92);
            else if(h.kind==='quake'){const ahead=(x-h.x)*h.dir;at(Math.max(0,-h.age)+(ahead-42)/10.2,ahead>-42&&h.age<h.maxAge&&dy<42&&ahead<(h.maxAge-Math.max(0,h.age))*10.2,9,46);}
            else if(h.kind==='tsunami')at(h.warn-h.age,dx<72&&dy<44,20,92);
            else if(h.kind==='crescent')at(0,dx<120&&dy<38,12,115);
          }
          for(const r of ex.rays)at(-r.age,r.age<r.life&&(x-r.x)*r.dir>=-28&&Math.abs(y-r.y)<40,r.life,118);
          for(const o of ex.bolts)for(let k=1;k<=30;k++){
            const n=Math.max(0,o.age+k);
            if(n&&Math.abs(o.x+o.vx*n-x)<47&&Math.abs(o.y+o.vy*n-y)<28){at(k-1,true,3,76);break;}
          }
          for(const h of ex.pulses){const g=Math.hypot(x-h.x,(y-h.y)*2.55)-h.age*14;at((g-40)/14,g>-33&&h.age<18,5,32);}
          for(const a of s.enemies)if(a.state==='ECLIPSE'&&a.hp>0&&a.duration){
            const impact=Math.ceil(.4*a.duration),end=Math.floor(.68*a.duration);
            if(a.f>end)continue;
            const core=a.darkMove==='core';
            at(impact-a.f,(x-a.x)*a.facing>-55&&Math.abs(y-a.y)<54,core?(a.gateId===6?27:12):a.darkMove==='rush'?end-impact:10,core?118:106);
            if(a.undead&&!a.returning)zone(impact+19-a.f,9,a.darkX,a.darkLane,125,53,91);
          }
          return list.sort((m,n)=>m.t-n.t);
        };
        const first=(x,y)=>{const l=threats(x,y);return l.length?l[0].t:NONE;};
        // The jump is the same for all six heroes: 45 frames, apex 182 (measured). Height on frame f of a jump:
        const arc=f=>f<=0||f>=45?0:182*(1-((f-22.5)/22.5)**2);
        const clears=(list,wait)=>list.every(q=>q.t>wait+47||(q.z<NONE&&arc(q.t-wait-2)>=q.z+5&&arc(q.t+q.len-wait+1)>=q.z+5));
        const here=p.invuln>30?[]:threats(p.x,p.y), now=here.length?here[0].t:NONE;
        let slack=NONE;
        if(now<NONE){
          let best=null;
          for(let y=STREET.top+4;y<=STREET.bottom-4;y+=6){
            const cost=Math.abs(y-p.y);
            if(first(p.x,y)>75&&(!best||cost<best.cost))best={y,cost};
          }
          slack=best?now-best.cost/laneSpeed:-1;
          if(slack>=0){if(best.cost>3&&slack<=7)return [best.y<p.y?'KeyW':'KeyS'];}
          else{
            // Too late to walk: the earliest jump that is above every hit due on this spot while it lasts.
            let wait=-1;for(let k=0;k<=now;k++)if(clears(here,k)){wait=k;break;}
            if(wait===0)return ['KeyK'];
            if(wait>0)slack=wait-1;
            else if(best)return [best.y<p.y?'KeyW':'KeyS'];
            else{const c=ex.pattern||ex.leader;return [p.x>=c.x?(p.x<W-70?'KeyD':'KeyA'):(p.x>70?'KeyA':'KeyD')];}
          }
        }
        if (s.eclipse.link && s.eclipse.link.t<72 && Math.abs(p.y-s.eclipse.link.y)<59 && !p.invuln) return danger(s.eclipse.link.y);
        // Walking toward the target must not step into a lane that is about to be hit.
        keep=list=>list.filter(k=>!((k==='KeyW'||k==='KeyS')&&threats(p.x,p.y+(k==='KeyW'?-9:9)).some(q=>q.z>=NONE&&q.t<60)));
        if (available(e) && facing && lane < edge) {
          const range = {kagura:155,volt:265,freya:305,titan:193,ayame:355,celine:200}[id];
          if (!p.exCooldown && dist<range && (id!=='freya' || dist>50) && slack>26) return ['KeyU'];
          if (p.state==='STREET_DASH' && dist<205 && slack>42) return [forward,'KeyJ'];
          if (!p.risingCooldown && dist < p.reach+16 && slack>=NONE && s.area!==6 && e.state!=='ECLIPSE' && (e.cooldown||0)>4) return rise();
          if (dist<p.reach && slack>16) return ['KeyJ'];
        }
        }else{
        // Follow the warning markers. Side-step the target lane and close in
        // during recovery, rather than walking into an armored wind-up.
        if (!p.invuln && (s.area!==6||s.eclipse.phase===5||id!=='freya')) {
          if (b && !b.interrupted && ['feral','grave'].includes(b.id) && Math.abs(b.y-p.y)<54 &&
              (b.id==='feral'?b.t<129&&b.t%43<35:b.t<38||b.t>=45&&b.t<82)) return danger(b.y); // v4.2.1 [FAIR-445] the new warning windows
          if (s.eclipse.link && s.eclipse.link.t<72 && Math.abs(p.y-s.eclipse.link.y)<59) return danger(s.eclipse.link.y);
          if (e.state==='ECLIPSE' && e.darkTime<.63 && (e.invuln || dist>gap || e.darkTime>.24)
            && Math.abs(e.darkLane-p.y)<56) return danger(e.darkLane);
          for(const q of s.eclipse.hazards)if(q.t>=-16&&q.t<=8&&Math.abs(q.y-p.y)<q.d+4&&Math.abs(p.x-q.x)<q.w)
            return danger(q.y);
        }
        if (available(e) && facing && lane < edge) {
          const range = {kagura:155,volt:265,freya:305,titan:193,ayame:355,celine:200}[id];
          if (!p.exCooldown && dist<range && (id!=='freya' || dist>50)) return ['KeyU'];
          if (p.state==='STREET_DASH' && dist<205) return [forward,'KeyJ'];
          if (!p.risingCooldown && dist < p.reach+16) return rise();
          if (dist<p.reach) return ['KeyJ'];
        }
        }
        if (dist > 220 && p.state!=='STREET_DASH' && s.dashTapKey===forward && input.keys[forward])
          return []; // release once, then tap the same direction to run
        if (!facing) return [forward];
        return keep(walk(dx,dy,available(e)?p.reach-6:85));
      };
      if (game.awaitStart) tap('Enter');
      window.eclipseCheck = {assert,order,step,tap,draw,collect,launch,pause,drive};
    }, !!output);
    const report = stats => {
      for (const [name,data] of Object.entries(stats.images))
        fs.writeFileSync(path.join(output,name+'.jpg'),Buffer.from(data,'base64'));
      delete stats.images;
      console.log(JSON.stringify(stats));
    };
    // Lose a fresh run through enemy attacks, then use the offered retry.
    report(await page.evaluate(async () => {
      const {assert,launch,step,tap,pause,draw,collect} = window.eclipseCheck;
      await launch(0);
      const s = game.street, ec = s.eclipse, lives=s.lives;
      tap('Enter');
      assert(ec.scene==='story', 'Opening guard');
      while (ec.age<28) step();
      pause('pause-story');
      tap('Space');
      assert(ec.scene==='intro' && ec.age===0, 'Space skip story');
      for (let i=0;i<30;i++) step();
      tap('Enter');
      assert(!ec.scene && s.area===0, 'Enter skip intro');
      pause('pause-fight');
      let ticks=0;
      while (!s.result && ++ticks<=32000) step();
      assert(s.result==='over' && !s.lives && !s.kills, 'Natural defeat');
      for (let i=0;i<52;i++) step();
      draw('defeat');
      tap('Enter');
      const retry=game.street;
      assert(game.scene==='STREET' && retry!==s && retry.stageIndex===7 && retry.area===0 &&
        retry.character===0 && retry.eclipse.scene==='story' && retry.lives===lives && retry.kills===0 &&
        retry.player.hp===retry.player.maxHp && !retry.result, 'Retry');
      return {checks:['picker','skip','pause','defeat','retry'],ticks,lives,images:collect()};
    }));
    let clears = 0;
    for (let hero=0;hero<6;hero++) {
      const stats=await page.evaluate(async hero=>{
        const {assert,launch,step,tap,pause,draw,collect,drive,order}=window.eclipseCheck;
        if(hero)await launch(hero);
        const s=game.street,ec=s.eclipse,p=s.player,id=p.data.id;
        let ticks=0,gatePaused=false;
        const fights=[],chapters=new Set(),stages=new Set(),patterns=new Set(),seen=new Set(),awaken=new Set();
        const moves={ex:0,dash:0,rising:0};
        const once=(name,all=false)=>{
          if(seen.has(name))return;
          seen.add(name);draw(!hero||all?name:null);
        };
        const valid=a=>[a.x,a.y,a.z,a.vz,a.hp,a.displayY()].every(Number.isFinite)&&a.z>=0;
        while(!s.result&&++ticks<=100000){
          assert(game.scene==='STREET'&&s===game.street,'Unexpected exit');
          assert(valid(p)&&s.enemies.every(valid),'Coordinates');
          if(ec.scene){
            const slot=ec.scene+'-'+s.area;
            chapters.add(slot);
            if([28,98,156,220,290,378,464,600,816,960].includes(ec.age))once(slot+'-'+ec.age);
            if(!hero&&!gatePaused&&ec.scene==='gate'&&ec.age===20){pause('pause-gate');gatePaused=true;}
            if(hero&&ec.age===32&&ec.scene!=='gate'){
              const prev=ec.scene;tap(s.area%2?'Space':'Enter');assert(ec.scene!==prev,'Skip '+prev);
            }else step();
            continue;
          }
          if(s.finale){
            assert(s.area===6&&ec.phase===5&&s.finale.boss===ec.leader&&s.finale.boss.hp===0,'Premature finish');
            stages.add(s.finale.phase);
            if([7,25,71,136].includes(s.finale.frame))once('impact-'+s.finale.phase+s.finale.frame);
            step();continue;
          }
          if(fights.length===ec.route){
            const group=ec.members.map(a=>a.eclipseId).join('+');
            const lineup=[...order.slice(0,6),'voss+drake','oswald+warden','maw+vesper','krauss+luka+misha'];
            assert(group===lineup[fights.length],'Wrong roster '+group);
            assert(ec.rounds.length===ec.route && s.kills===(ec.route<6?ec.route:6+(ec.route-6)*2),'Round accounting');
            fights.push(group);
          }
          if(s.area===6){
            stages.add(ec.phase);
            if(ec.pattern){patterns.add(ec.pattern.id);if([31,53,69,93,119,164].includes(ec.pattern.t))once(ec.pattern.id+'-'+ec.pattern.t);}
            if(!ec.pattern)once('royal-'+ec.phase);
          }else if(!s.locked)once('break-'+s.area);
          else if(s.tick-ec.startTick>50)once('fight-'+s.area);
          if(ec.focus===14)once('awaken-'+s.area);
          if(ec.leader.ultimate&&ec.leader.darkTime>=.4)awaken.add(s.area);
          const ex=p.exCooldown, state=p.state;
          step(...drive(s));
          if(p.exCooldown>ex)moves.ex++;
          if(state!=='DASH_ATTACK'&&p.state==='DASH_ATTACK')moves.dash++;
          if(state!=='SP_2'&&p.state==='SP_2')moves.rising++;
          if(ticks%417===0)draw();
        }
        const result=s.result||'timeout';
        assert(result==='clear'&&p.hp>0&&!p.dead&&s.kills===13&&fights.length===10,'Campaign completion '+id+' '+s.area+' '+ec.phase+' '+ec.leader.hp+' '+result);
        assert([...stages].join()==='1,2,3,4,5,slow,victory','Phase order '+[...stages]);
        for(const key of ['trinity','press','dive','storm','feral','grave'])assert(patterns.has(key),key);
        for(const key of ['blast-9','gallery-9','audience-6','lift-6','last-6','undead-6','intro-6'])assert(chapters.has(key),key);
        assert(ec.crossfire>0&&moves.ex&&moves.dash&&moves.rising,'Collateral or player moves');
        assert(awaken.size===6,'Awaken '+[...awaken]);
        for(let i=0;i<LastAct.endingReady+40;i++){
          if(s.resultTick===FirstLight.hero+148)once('epilogue-'+id,true);
          if(!hero){
            const line=FirstLight.cue(s.resultTick);
            if(line&&s.resultTick===line.start+63)once('line-'+line.id);
            if([FirstLight.escape+60,FirstLight.credits+288,FirstLight.ready+1].includes(s.resultTick))once('end-'+s.resultTick);
          }
          if(hero&&hero%2===1&&i>39&&i%48===0&&s.resultTick<LastAct.endingReady&&(s.resultTick<FirstLight.hero||s.resultTick>FirstLight.hero+220))tap('Enter');else step();
          if(s.resultTick>LastAct.endingReady&&hero&&hero%2===1)break;
        }
        assert(s.resultTick>=LastAct.endingReady&&ec.music===-1,'Credits and relics');tap('Enter');
        assert(game.scene==='HUB'&&!game.street&&!game.paused,'Back to selection');
        return {hero:id,result,ticks,kills:s.kills,lives:s.lives,crossfire:ec.crossfire,phases:[...stages],moves,images:collect()};
      },hero);
      report(stats);clears++;
    }
    if(errors.length)throw Error(errors.join('\n'));
    if(clears!==6)throw Error('Not all heroes completed the campaign');
    console.log('PASS ECLIPSE CITADEL 4.2 — 6 heroes, 10 fights, 4 phases with redline, credits and hub');
  } finally {await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
