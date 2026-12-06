// v3.40.0 Breaker Yard Complete Overhaul verification + visual capture (zero-dependency CDP runner)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'verification', 'breaker-yard-v3400');
fs.mkdirSync(OUT, { recursive: true });

const BROWSERS = [
  process.env.CHROME_BIN,
  'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].filter(Boolean);
const BROWSER = BROWSERS.find(p => fs.existsSync(p));
if (!BROWSER) throw new Error('No Chrome/Edge binary found');

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-v3400-'));
const port = 9640 + Math.floor(Math.random() * 200);

const proc = spawn(BROWSER, [
  '--headless=new',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${userDataDir}`,
  '--window-size=1280,760',
  '--mute-audio',
  '--autoplay-policy=no-user-gesture-required',
  '--disable-gpu-sandbox',
  '--allow-file-access-from-files',
  '--no-first-run',
  '--no-default-browser-check',
  'about:blank'
], { stdio: 'ignore' });

async function waitForDebugger(portNum, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${portNum}/json/list`);
      const targets = await res.json();
      const page = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) return page;
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for browser CDP');
}

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.listeners = new Map();
    ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
      } else if (msg.method) {
        for (const fn of (this.listeners.get(msg.method) || [])) fn(msg.params);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) throw new Error('JS Exception: ' + (res.exceptionDetails.exception?.description || res.exceptionDetails.text));
    return res.result?.value;
  }
}

try {
  const target = await waitForDebugger(port);
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res, { once: true }); ws.addEventListener('error', rej, { once: true }); });
  const cdp = new CDP(ws);
  const errors = [];
  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true }).catch(() => {});
  await cdp.send('Page.setWebLifecycleState', { state: 'active' }).catch(() => {});
  cdp.on('Runtime.exceptionThrown', p => errors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text));
  cdp.on('Runtime.consoleAPICalled', p => {
    const txt = (p.args || []).map(a => a.value ?? a.description ?? '').join(' ');
    if (p.type === 'error') errors.push('console.error: ' + txt);
  });
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.requestAnimationFrame = () => 0;' });

  const loadDone = new Promise(r => cdp.on('Page.loadEventFired', r));
  await cdp.send('Page.navigate', { url: pathToFileURL(path.join(ROOT, 'ai_studio_code.html')).href });
  await loadDone;
  await cdp.send('Page.bringToFront');
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 640, y: 360, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 640, y: 360, button: 'left', clickCount: 1 });
  await new Promise(r => setTimeout(r, 150));

  const result = await cdp.eval(`(async () => {
    await Promise.all([BeltArt.ready, FighterSprites.ready]);
    sound.init();
    if (sound.ctx.state !== 'running') await sound.ctx.resume();
    await fighterVoice.ready;

    const checks = [];
    const check = (ok, label, detail) => {
      if (!ok) throw new Error('FAIL: ' + label + (detail !== undefined ? ' :: ' + JSON.stringify(detail) : ''));
      checks.push(label);
    };

    // 1. Assets & voice checks
    const sheet = BeltArt.images.get('yard-gt');
    check(sheet?.naturalWidth === 1024 && sheet.naturalHeight === 1536, 'GT damage atlas decoded');
    const debris = BeltArt.images.get('yard-debris');
    check(debris?.naturalWidth === 960 && debris.naturalHeight === 640, 'yard-debris 960x640 decoded');
    check(BeltArt.mookSheets.has('mook-punk-m') && BeltArt.mookSheets.has('mook-punk-m-locomotion'), 'mook-punk-m owner sheets ready');
    const omgBuf = fighterVoice.buffers.get('yard_owner-ohmygod');
    check(omgBuf && omgBuf.duration >= 1.0 && omgBuf.duration <= 2.2, 'yard_owner-ohmygod voice decoded', omgBuf?.duration);

    // 2. Upgraded destruction audio offline bounds + verify-audio.cjs 19s window parity!
    const audioMetrics = await (async () => {
      const rate = 24000;
      const keys = ['punch0','heavy0','slash0','metal0','wood0','swingHeavy','catch','landing','energy','yard-panel','yard-glass','yard-frame'];
      const offline = new OfflineAudioContext(2, rate * 19, rate);
      const e = new SoundEngine(); e.attach(offline, false);
      keys.forEach((k, i) => e.sample(k, 0.1 + i * 1.5, 1, 1, 0, null, e.seGain, 'effect'));
      const buf = await offline.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1);
      const out = {};
      for (let i = 9; i < 12; i++) {
        const k = keys[i], s0 = Math.floor((0.1 + i * 1.5) * rate), s1 = s0 + rate;
        let sum = 0, peak = 0, diff = 0;
        for (let j = s0; j < s1; j++) { sum += l[j]*l[j]; peak = Math.max(peak, Math.abs(l[j]), Math.abs(r[j])); diff += (l[j]-r[j])**2; }
        out[k] = { rms: +Math.sqrt(sum/rate).toFixed(4), peak: +peak.toFixed(4), stereo: +Math.sqrt(diff/rate).toFixed(4) };
        check(out[k].rms > 0.004 && out[k].peak < 0.99 && out[k].stereo > 0.001, 'wreck SFX bounds ' + k, out[k]);
      }
      check(e.bank.size === 45, 'sound bank size stays 45', e.bank.size);
      check(e.stats.started === e.stats.ended, 'all 12 offline SFX end inside 19s window', e.stats);
      return out;
    })();

    // 3. Full verify-breaker-yard.cjs parity across ALL 6 characters + visual captures on char 0!
    sound.playBGM = () => {};
    const voiceLog = [];
    const origPlay = fighterVoice.play.bind(fighterVoice);
    fighterVoice.play = (id, ev, pan, prio) => { voiceLog.push(id + ':' + ev); return false; };
    const shots = {};
    const snap = (name) => { game.draw(); shots[name] = canvas.toDataURL('image/png').split(',')[1]; };

    for (let id = 0; id < 6; id++) {
      game.startStreet(id, 3);
      let street = game.street;
      street.finish(true); street.resultTick = 50;
      const score = street.score;
      input.just = { Enter: true }; game.update(); street = game.street;
      const yard = street.bonus, hero = street.player;
      check(yard && street.score === score && street.character === id && !street.enemies.length, 'handoff ' + id);
      for (let frame = 0; frame < 84; frame++) game.update();
      check(street.intro === 0, 'intro ' + id);
      if (id === 0) snap('01-pristine');

      game.paused = true; game.update(); check(yard.elapsed === 0, 'clock paused ' + id); game.paused = false;
      const attack = { damage: 20, reach: 100, depth: 50 };
      hero.x = 100; street.swing(hero, attack);
      hero.x = 350; hero.facing = -1; street.swing(hero, attack); hero.facing = 1; hero.y = 440; street.swing(hero, attack);
      check(yard.hp === yard.max, 'miss distance direction depth ' + id);
      hero.y = 552;
      street.swing(hero, attack); street.swing(hero, attack);
      check(yard.hp === yard.max - 20, 'one hit per swing ' + id, yard.max - yard.hp);
      hero.x = 940; hero.facing = -1; street.swing(hero, { ...attack, carHit: false });
      check(yard.hp === yard.max - 40, 'right side ' + id, yard.max - yard.hp);

      const first = id % 2, dir = first ? -1 : 1;
      hero.x = first ? 945 : 335; hero.facing = dir;
      let crossed = false, capturedLeft = false, capturedMid = false;
      for (let frame = 0; !street.result && frame < 5000; frame++) {
        input.keys = {};
        if (!yard.integrity[first] && !crossed) {
          check(!yard.finish && yard.integrity[1 - first] === yard.sideMax - 20, 'one side cannot finish ' + id);
          if (id === 0 && !capturedLeft) { capturedLeft = true; snap('02-left-crushed'); }
          if (hero.facing === dir && Math.abs(hero.x - 640) > 268) {
            const hits = yard.hits, points = street.score;
            street.swing(hero, { damage: 9999, reach: 100, depth: 80, carHit: false });
            check(yard.hits === hits && street.score === points, 'no score on wrecked side ' + id);
          }
          if (hero.y < 585) input.keys.ArrowDown = true;
          else if ((hero.x - (first ? 348 : 932)) * dir < 0) input.keys[first ? 'ArrowLeft' : 'ArrowRight'] = true;
          else { input.keys[first ? 'ArrowRight' : 'ArrowLeft'] = true; crossed = true; }
        } else if (frame % 5 === 0) input.just = { KeyJ: true };
        game.update();
        if (id === 0 && !capturedMid && yard.level >= 9 && !yard.finish) { capturedMid = true; snap('03-mid-destruction'); }
      }
      check(crossed && yard.hp === 0 && street.result === 'perfect' && yard.award >= 10000, 'perfect using attack button ' + id);
      check(street.score === score + yard.max * 5 + 3000 + yard.award, 'one complete score award ' + id);
      check(yard.maxCombo >= 8 && yard.settled.length >= 2, 'gameplay combo & persistent floor debris ' + id, { maxCombo: yard.maxCombo, settled: yard.settled.length });

      if (id === 0) {
        snap('04-total-wreck');
        // Watch the ENTIRE hero-exit -> mook-owner -> "OH MY GOD!!!!!!" -> despair epilogue!
        voiceLog.length = 0;
        let sawHeroExit = false, sawOwnerWalk = false, sawKeyClick = false, sawDoubleTake = false, sawScream = false, sawDespair = false;
        for (let f = 0; f < 260; f++) {
          input.keys = {}; input.just = {};
          game.update();
          const ph = yard.epilogue?.phase;
          if (ph === 'hero_exit' && hero.x > 1100) sawHeroExit = true;
          if (ph === 'owner_walk' && !sawOwnerWalk && yard.epilogue.ownerX > 220) { sawOwnerWalk = true; snap('05-owner-walk'); }
          if (ph === 'key_click') sawKeyClick = true;
          if (ph === 'double_take') sawDoubleTake = true;
          if (ph === 'scream' && !sawScream && yard.finish >= 205) { sawScream = true; snap('06-ohmygod'); }
          if (ph === 'despair' && !sawDespair && yard.finish >= 266) { sawDespair = true; snap('07-despair'); }
        }
        check(yard.epilogue.actor !== null && yard.epilogue.actor.kind === 'punk', 'RAZOR mook owner actor spawned', yard.epilogue.actor?.kind);
        check(sawHeroExit && hero.x > 1280, 'epilogue hero exited screen', hero.x);
        check(sawOwnerWalk && sawKeyClick && sawDoubleTake && sawScream && sawDespair, 'epilogue all 5 comedy phases played', { sawOwnerWalk, sawKeyClick, sawDoubleTake, sawScream, sawDespair });
        check(voiceLog.filter(v => v === 'yard_owner:ohmygod').length === 1, 'yard_owner OH MY GOD voice fired once', voiceLog);
        check(yard.epilogue.droppedProps.length === 3, 'coffee + bag + keyfob dropped on double-take', yard.epilogue.droppedProps.length);
      } else {
        for (let frame = 0; frame < 90; frame++) game.update();
      }

      input.just = { Enter: true }; game.update();
      check(game.scene === 'STREET' && game.street.lift && game.street.character === id && game.street.score === street.score, 'stage 5 handoff ' + id);
    }

    fighterVoice.play = origPlay;
    return {
      checksCount: checks.length,
      omgDuration: +omgBuf.duration.toFixed(3),
      audioMetrics,
      shots
    };
  })()`);

  for (const [name, b64] of Object.entries(result.shots)) {
    fs.writeFileSync(path.join(OUT, `v3400-${name}.png`), Buffer.from(b64, 'base64'));
  }
  delete result.shots;
  console.log(JSON.stringify(result, null, 2));
  console.log('Errors:', errors.length ? errors : 'NONE');
  if (errors.length) process.exitCode = 1;
  ws.close();
} finally {
  proc.kill();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
