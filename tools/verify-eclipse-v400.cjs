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
    await page.goto(pathToFileURL(path.resolve('ai_studio_code.html')).href);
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
        // Freya and Titan keep pursuing the commander. Release an incidental
        // grab with the jump key. The four other fighters take the nearest foe.
        const leaderFirst = s.area===6 && (p.data.id==='freya' || p.data.id==='titan');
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
        if (available(e) && facing && lane < 44) {
          const id = p.data.id;
          const range = {kagura:415,volt:220,freya:305,titan:193,ayame:190,celine:210}[id];
          if (!p.exCooldown && dist<range && (id!=='freya' || dist>50)) return ['KeyU'];
          if (p.state==='STREET_DASH' && dist<205) return [forward,'KeyJ'];
          if (!p.risingCooldown && dist < p.reach+16) return rise();
          if (dist<p.reach) return ['KeyJ'];
        }
        if (dist > 220 && p.state!=='STREET_DASH' && s.dashTapKey===forward && input.keys[forward])
          return []; // release once, then tap the same direction to run
        if (!facing) return [forward];
        return walk(dx,dy,available(e)?p.reach-6:85);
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
    const leaderOrder = new Set();
    for (let hero=0;hero<6;hero++) {
      const stats = await page.evaluate(async hero => {
        const {assert,launch,step,tap,pause,draw,collect,drive,order}=window.eclipseCheck;
        if (hero) await launch(hero);
        const s=game.street, ec=s.eclipse, p=s.player, id=p.data.id;
        let ticks=0, slow=false, victory=false, gatePaused=false, withoutLeader=0;
        const intros=new Set(), gates=new Set(), fights=[], down=[], seen=new Set();
        const moves={ex:0,dash:0,rising:0}, names=[...order,'luka','misha'];
        const once = name => {
          if (seen.has(name)) return;
          seen.add(name);
          draw(!hero || name.startsWith('twins-alone-') ? name : null);
        };
        const valid = a => [a.x,a.y,a.z,a.vz,a.hp,a.displayY()].every(Number.isFinite) && a.z>=0;
        while (!s.result && ++ticks<=100000) {
          assert(game.scene==='STREET' && s===game.street, 'Unexpected exit');
          assert(valid(p) && s.enemies.every(valid), 'Invalid coordinates or HP');
          if (ec.scene) {
            if (ec.scene==='intro') intros.add(s.area);
            if (ec.scene==='gate' && ec.age===20) {
              gates.add(s.area);
              if (!hero && !gatePaused) {pause('pause-gate'); gatePaused=true;}
            }
            if (ec.age===28) once(ec.scene+'-'+s.area);
            if (ec.scene==='gate' && ec.age===33) once('closed-'+s.area);
            if (hero && ec.scene!=='gate' && ec.age===32) {
              const from=ec.scene;
              tap(s.area%2?'Space':'Enter');
              assert(ec.scene!==from, 'Skip '+from);
            } else step();
            continue;
          }
          if (s.finale) {
            assert(s.area===6 && !s.alive().length, 'Premature finale');
            if (s.finale.phase==='slow') slow=true;
            if (s.finale.phase==='victory') victory=true;
            once('finale-'+s.finale.phase);
            step();continue;
          }
          if (fights.length===s.area) {
            const members=ec.members.map(a=>a.eclipseId);
            assert(members.join() === (s.area===6 ? 'krauss,luka,misha' : order[s.area]), 'Wrong arena');
            assert(s.kills===s.area && ec.rounds.length===s.area, 'Round accounting');
            fights.push(members.join('+'));
          }
          if (!s.locked) once('break-'+s.area);
          else if (s.tick-ec.startTick>48) once('fight-'+s.area);
          const ex=p.exCooldown, state=p.state;
          step(...drive(s));
          if (p.exCooldown>ex) moves.ex++;
          else if (state!=='DASH_ATTACK' && p.state==='DASH_ATTACK') moves.dash++;
          if (state!=='SP_2' && p.state==='SP_2') moves.rising++;
          for (const a of ec.members) if (!a.hp && !down.includes(a.eclipseId)) down.push(a.eclipseId);
          if (s.area===6 && !s.finale) {
            once('remaining-'+s.alive().length);
            if (!ec.leader.hp && s.alive().length) {
              if (++withoutLeader===75) once('twins-alone-'+id);
            }
          }
          if (ticks%500===0) draw();
        }
        const result = s.result || 'timeout';
        const stats = {hero:id,result,fights,down,kills:s.kills,lives:s.lives,hp:p.hp,ticks,moves,
          gates:gates.size,intros:intros.size,slow,victory,score:s.score,withoutLeader,
          roundHP:ec.rounds.map(r=>r.hp),
          remaining:s.alive().map(a=>[a.eclipseId,a.hp,a.state])};
        if (result==='clear') {
          assert(fights.length===7 && ec.rounds.map(r=>r.boss).join()===order.slice(0,6).join() &&
            gates.size===6 && intros.size===7 && slow && victory && s.kills===9 &&
            names.every(name=>down.includes(name)) && !p.dead && p.hp>0, 'Campaign completion');
          assert(moves.ex && moves.rising && moves.dash, 'Missing move coverage');
          for (let j=0;j<65;j++) step();
          draw('ending-'+id);
          tap('Enter');
        } else {
          draw('stopped-'+id);
          tap('Escape');
          if (game.isPaused()) tap('KeyQ');
        }
        assert(game.scene==='HUB' && !game.street && !game.paused, 'Return to hub');
        return {...stats,hub:true,images:collect()};
      },hero);
      report(stats);
      if (stats.result==='clear') clears++;
      if (stats.withoutLeader || stats.down.at(-1)==='krauss')
        leaderOrder.add(stats.down.indexOf('krauss')-5);
    }
    if (errors.length) throw Error(errors.join('\n'));
    if (clears!==6) throw Error('Cleared '+clears+'/6 runs. See individual results above.');
    console.log('PASS ECLIPSE CITADEL — six full runs, nine opponents each, ending and HUB');
    console.log('Krauss defeat order in final trio (1=first, 3=last):',Array.from(leaderOrder).sort());
  } finally {
    await browser.close();
  }
}
main().catch(error => {console.error(error); process.exitCode=1;});
