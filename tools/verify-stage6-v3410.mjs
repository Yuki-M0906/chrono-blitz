// v3.41.0 Stage 6 (BLACKGATE PENITENTIARY) complete verification + 8 visual captures (zero-dependency CDP runner)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'verification', 'stage6-v3410');
fs.mkdirSync(OUT, { recursive: true });

const BROWSERS = [
  process.env.CHROME_BIN,
  'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].filter(Boolean);
const BROWSER = BROWSERS.find(p => fs.existsSync(p));
if (!BROWSER) throw new Error('No Chrome/Edge binary found');

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-s6-'));
const port = 9690 + Math.floor(Math.random() * 200);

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

  const report = await cdp.eval(`(async () => {
    await Promise.all([BeltArt.ready, FighterSprites.ready]);
    sound.init();
    if (sound.ctx.state !== 'running') await sound.ctx.resume();
    await fighterVoice.ready;

    const checks = [];
    const check = (ok, name, detail) => {
      if (!ok) throw new Error('FAIL: ' + name + (detail !== undefined ? ' :: ' + JSON.stringify(detail) : ''));
      checks.push(name);
    };

    // 1. Assets, voice & stage registry checks
    check(STREET_STAGES.length === 7, '7 stages registered', STREET_STAGES.length); // v3.49.0 [TEST-399]: stage 7 added
    check(STREET_STAGES[5].title === 'BLACKGATE PENITENTIARY', 'Stage 6 title', STREET_STAGES[5].title);
    check(STREET_STAGES[5].areas.length === 7, 'Stage 6 has 7 distinct areas', STREET_STAGES[5].areas.length);
    check(BeltArt.prisonBoards.size === 7, 'all 7 prison backgrounds prepared', BeltArt.prisonBoards.size);
    check(Boolean(BeltArt.prisonP2Board), 'Phase-2 lockdown background prepared');
    check(Boolean(BeltArt.images.get('v3410-cutin-warden')) && Boolean(BeltArt.images.get('v3410-cutin-twins')), 'both Stage 6 cut-ins decoded');
    for (const k of ['guard', 'inmate', 'robot', 'warden', 'luka', 'misha']) {
      const sh = BeltArt.prisonSheets.get(k);
      check(sh && sh.naturalWidth === 1152 && sh.naturalHeight === 768, 'bespoke 3x2 sheet decoded: ' + k, sh ? [sh.naturalWidth, sh.naturalHeight] : null);
    }
    for (const ev of ['intro', 'gatling', 'robots', 'defeat']) {
      const b = fighterVoice.buffers.get('warden-' + ev);
      check(b && b.duration > 1.0, 'warden-' + ev + ' decoded', b?.duration);
    }

    // 2. Stage 5 -> Stage 6 campaign transition check
    sound.playBGM = () => {};
    const voiceLog = [];
    const origPlay = fighterVoice.play.bind(fighterVoice);
    fighterVoice.play = (id, ev, pan, prio) => { voiceLog.push(id + ':' + ev); return origPlay(id, ev, pan, prio); };

    game.startStreet(0, 4);
    game.street.finish(true);
    game.street.resultTick = 50;
    input.just = { Enter: true };
    game.update();
    input.just = {};
    check(game.scene === 'STREET' && game.street.stageIndex === 5, 'Stage 5 clear advances to Stage 6', { scene: game.scene, stageIndex: game.street?.stageIndex });

    const s = game.street;
    s.intro = 0;
    const shots = {};
    const snap = (name) => { game.draw(); shots[name] = canvas.toDataURL('image/png').split(',')[1]; };

    // Area 0: Reef Causeway (Guards + Convicts)
    for (let f = 0; f < 25; f++) game.update();
    check(s.area === 0 && s.alive().length === 3, 'Area 0 Reef Causeway wave spawned', s.alive().map(e => e.kind));
    snap('01-reef-causeway');

    // Area 1: Iron Cellblock D
    s.enemies = []; s.area = 1; s.wave = 0;
    s.camera = s.areaData().left; s.backWall = s.camera + 45; s.gate = s.areaData().right - 65;
    s.player.x = s.camera + 260; s.player.y = 545;
    s.spawnWave();
    for (let f = 0; f < 20; f++) game.update();
    check(s.alive().some(e => e.prisonRole === 'inmate'), 'Area 1 Cellblock spawns violent convicts');
    snap('02-cellblock');

    // Area 3: Maximum Solitary — Mid-Boss BLACKGATE LUKA & MISHA (New Costume & Stronger!)
    s.enemies = []; s.twins = []; s.area = 3; s.wave = 0;
    s.camera = s.areaData().left; s.backWall = s.camera + 45; s.gate = s.areaData().right - 65;
    s.player.x = s.camera + 280; s.player.y = 545;
    s.spawnWave();
    check(s.bossCutIn && s.bossCutIn.stage === 6, 'Mid-Boss Twins Cut-In triggered', s.bossCutIn);
    check(s.twins.length === 2 && s.twins[0].maxHp > RESORT_ENEMIES.luka.hp && s.twins[0].damage > RESORT_ENEMIES.luka.damage, 'Blackgate Twins significantly stronger than Stage 3', { hp: s.twins[0]?.maxHp, dmg: s.twins[0]?.damage });
    for (let f = 0; f < 30; f++) game.update();
    snap('03-midboss-cutin');
    s.bossIntro = 0; s.bossCutIn = null;
    for (let f = 0; f < 40; f++) game.update();
    snap('04-midboss-battle');

    // Verify Mid-Boss defeat drops steak & resets bossPhase cleanly (does NOT finish stage early!)
    for (const e of s.alive()) s.kill(e);
    for (let f = 0; f < 85; f++) game.update();
    check(!s.result && !s.locked && s.twins.length === 0 && s.items.some(i => i.type === 'steak'), 'Mid-Boss defeat opens gate & drops steak', { result: s.result, locked: s.locked, items: s.items.map(i => i.type) });

    // Area 5: Automaton Foundry (Robots & Gunbots)
    s.enemies = []; s.area = 5; s.wave = 0;
    s.camera = s.areaData().left; s.backWall = s.camera + 45; s.gate = s.areaData().right - 65;
    s.player.x = s.camera + 260; s.player.y = 545;
    s.spawnWave();
    for (let f = 0; f < 25; f++) game.update();
    check(s.alive().some(e => e.robot && e.shooter), 'Area 5 Automaton Foundry spawns combat robots & gunbots');
    snap('05-foundry-robots');

    // Area 6: Warden's Sanctum — Final Boss WARDEN MALAKOV!
    voiceLog.length = 0;
    s.enemies = []; s.area = 6; s.wave = 0;
    s.camera = s.areaData().left; s.backWall = s.camera + 45; s.gate = s.areaData().right - 65;
    s.player.x = s.camera + 260; s.player.y = 545;
    s.spawnWave();
    const warden = s.alive().find(e => e.warden);
    check(Boolean(warden) && warden.label === 'WARDEN MALAKOV' && warden.maxHp === 3600, 'Warden Malakov final boss spawned', warden?.label);
    check(s.bossCutIn && s.bossCutIn.stage === 5, 'Warden Malakov Cut-In triggered', s.bossCutIn);
    check(voiceLog.includes('warden:intro'), 'Warden intro voice played', voiceLog);
    for (let f = 0; f < 30; f++) game.update();
    snap('06-warden-cutin');

    // Test Warden Gatling Machine Gun Barrage + Robot Deployment!
    s.bossIntro = 0; s.bossCutIn = null;
    warden.x = s.camera + 840; warden.y = 545; warden.facing = -1;
    warden.plan = 'gatling_sweep'; warden.gatlingShots = 12; warden.gatlingAim = 10;
    warden.pose('GATLING_AIM');
    let sawBullets = false;
    for (let f = 0; f < 45; f++) {
      game.update();
      if (s.prisonBullets.length >= 3) sawBullets = true;
    }
    check(sawBullets && voiceLog.includes('warden:gatling'), 'Warden Gatling fires tracer bullets & speaks', { bullets: s.prisonBullets.length, voiceLog });
    // Also deploy drop-pod robots
    const deployed = s.deployWardenRobots(warden, 2);
    check(deployed >= 1 && voiceLog.includes('warden:robots'), 'Warden deploys drop-pod combat robots', { deployed, voiceLog });
    for (let f = 0; f < 8; f++) game.update();
    snap('07-warden-gatling');

    // Test Warden Phase-2 Lockdown Awakening!
    warden.hp = Math.floor(warden.maxHp * 0.45);
    warden.pose('IDLE');
    for (let f = 0; f < 60; f++) game.update();
    check(s.bossPhase === 2 && s.bossPhaseBlend > 0.9, 'Warden Phase-2 Blackgate Lockdown activated', { phase: s.bossPhase, blend: s.bossPhaseBlend });
    snap('08-warden-phase2');

    // Stage 6 clear -> leads on to Stage 7 with the score kept (v3.49.0 [TEST-399]; it was the ending until v3.48.0)
    s.finish(true); s.resultTick = 50;
    input.just = { Enter: true }; game.update();
    check(game.scene === 'STREET' && game.street !== s && game.street.stageIndex === 6 && game.street.score === s.score, 'Clearing Stage 6 leads to Stage 7', [game.scene, game.street.stageIndex]);

    fighterVoice.play = origPlay;
    return { checksCount: checks.length, shots };
  })()`);

  for (const [name, b64] of Object.entries(report.shots)) {
    fs.writeFileSync(path.join(OUT, `stage6-${name}.png`), Buffer.from(b64, 'base64'));
  }
  delete report.shots;
  console.log(JSON.stringify(report, null, 2));
  console.log('Errors:', errors.length ? errors : 'NONE');
  if (errors.length) process.exitCode = 1;
  ws.close();
} finally {
  proc.kill();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
