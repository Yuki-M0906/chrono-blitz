// v3.39.0 Audio & Voice Overhaul verification (zero-dependency CDP runner using Chrome/Edge + Node built-in WebSocket)
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HEADER_VERSION = fs.readFileSync(path.join(ROOT, 'ai_studio_code.html'), 'utf8').match(/^  Version: ([\d.]+)/m)[1];
const BROWSERS = [
  process.env.CHROME_BIN,
  'C:/Users/User/AppData/Local/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
].filter(Boolean);
const BROWSER = BROWSERS.find(p => fs.existsSync(p));
if (!BROWSER) throw new Error('No Chrome/Edge binary found for verification');

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cb-v3390-'));
const port = 9570 + Math.floor(Math.random() * 200);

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
  await cdp.send('Page.setWebLifecycleState', { state: 'active' }).catch(() => {});
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 640, y: 360, button: 'left', clickCount: 1 });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 640, y: 360, button: 'left', clickCount: 1 });
  await new Promise(r => setTimeout(r, 150));

  const report = await cdp.eval(`(async () => {
    await Promise.all([FighterSprites.ready, BeltArt.ready]);
    const checks = [];
    const headerVersion = ${JSON.stringify(HEADER_VERSION)};
    const check = (ok, name, detail) => {
      if (!ok) throw new Error('FAIL: ' + name + (detail !== undefined ? ' :: ' + JSON.stringify(detail) : ''));
      checks.push(name);
    };

    // v3.39.1: the version comes from the header comment, as in verify-dash and verify-weapons-v3360
    check(STREET.version === headerVersion, 'version matches the header', [STREET.version, headerVersion]);

    // 1. Offline SFX bank checks (verify-audio.cjs parity + stereo impact resonator)
    const sfxReport = await (async () => {
      const rate = 24000;
      const keys = ['punch0','heavy0','slash0','metal0','wood0','swing','swingHeavy','catch','landing','energy','reverse','rising2','fireHit','yard-panel','yard-glass','yard-frame'];
      const offline = new OfflineAudioContext(2, rate * (keys.length * 1.5 + 1), rate);
      const e = new SoundEngine(); e.attach(offline, false);
      keys.forEach((k, i) => e.sample(k, 0.1 + i * 1.5, 1, 1, 0, null, e.seGain, 'effect'));
      const buf = await offline.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1);
      let invalid = 0;
      for (let i = 0; i < l.length; i++) if (!Number.isFinite(l[i] + r[i])) invalid++;
      const windows = keys.map((k, i) => {
        const s0 = Math.floor((0.1 + i * 1.5) * rate), s1 = s0 + rate;
        let sum = 0, peak = 0, tailSum = 0, stereoDiff = 0;
        const tailStart = s0 + Math.floor(0.12 * rate), tailEnd = s0 + Math.floor(0.45 * rate);
        for (let j = s0; j < s1; j++) {
          const v = l[j]; sum += v * v; peak = Math.max(peak, Math.abs(v), Math.abs(r[j]));
          stereoDiff += (l[j] - r[j]) ** 2;
          if (j >= tailStart && j < tailEnd) tailSum += v * v;
        }
        return { key: k, rms: +(Math.sqrt(sum / rate)).toFixed(4), peak: +peak.toFixed(4), tailRms: +(Math.sqrt(tailSum / (tailEnd - tailStart))).toFixed(4), stereo: +(Math.sqrt(stereoDiff / rate)).toFixed(4) };
      });
      return { bank: e.bank.size, invalid, started: e.stats.started, ended: e.stats.ended, windows };
    })();
    check(sfxReport.bank === 45, 'bank has exactly 45 keys', sfxReport.bank);
    check(sfxReport.invalid === 0, 'zero invalid PCM samples');
    check(sfxReport.started === sfxReport.ended, 'all offline SFX voices released');
    for (const w of sfxReport.windows) {
      check(w.rms > 0.004 && w.peak < 0.99, 'SFX bounds ' + w.key, w);
      check(w.stereo > 0.001, 'SE stereo resonator active on ' + w.key, w.stereo);
    }

    // 2. Weight layer low-band check (verify-weight-v350.cjs parity)
    const weightCases = [];
    {
      const rate = 24000;
      const lowRms = async (items) => {
        const ctx = new OfflineAudioContext(2, rate * 2, rate), e = new SoundEngine(); e.attach(ctx, false);
        for (const [key, vol, r] of items) e.sample(key, 0.1, vol, r, 0, null, e.seGain, 'effect');
        const d = (await ctx.startRendering()).getChannelData(0);
        let lp = 0, sum = 0;
        for (let j = Math.floor(0.1 * rate); j < Math.floor(1.1 * rate); j++) { lp += 0.045 * (d[j] - lp); sum += lp * lp; }
        return Math.sqrt(sum / rate);
      };
      for (const [base, layer, vol, lvol] of [['punch', 'impactBody', 1, 0.8], ['heavy', 'impactCrush', 1.08, 0.95]]) {
        for (let v = 0; v < 3; v++) {
          for (const r of [0.96, 1.005, 1.05]) {
            const ratio = (await lowRms([[layer, lvol, 1], [base + v, vol, r]])) / (await lowRms([[base + v, vol, r]]));
            weightCases.push({ key: base + v, rate: r, ratio: +ratio.toFixed(3) });
            check(ratio > 1.08, 'weight low-band gain ' + base + v + '@' + r, ratio);
          }
        }
      }
    }

    // 3. All 9 BGM tracks intact (4-bar sample per track to keep runtime fast)
    const bgmSummary = [];
    for (let id = 0; id < ARCADE_TRACKS.length; id++) {
      const cfg = ARCADE_TRACKS[id], rate = 24000, seconds = 4 * 240 / cfg.bpm;
      const offline = new OfflineAudioContext(2, Math.ceil((seconds + 1.6) * rate), rate);
      const e = new SoundEngine(); e.attach(offline, false);
      for (let step = 0; step < 64; step++) e.tick(id, step, 0.05 + step * 60 / cfg.bpm / 4);
      const buf = await offline.startRendering(), l = buf.getChannelData(0), r = buf.getChannelData(1);
      let peak = 0, sum = 0, diff = 0, invalid = 0;
      for (let i = 0; i < l.length; i++) {
        peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
        sum += l[i] * l[i] + r[i] * r[i];
        diff += (l[i] - r[i]) ** 2;
        if (!Number.isFinite(l[i] + r[i])) invalid++;
      }
      const rms = Math.sqrt(sum / (l.length * 2)), stereo = Math.sqrt(diff / l.length);
      check(invalid === 0 && peak > 0.05 && peak < 0.99 && rms > 0.008 && rms < 0.24 && stereo > 0.001 && e.stats.started === e.stats.ended, 'BGM track intact ' + cfg.name, { peak, rms, stereo, started: e.stats.started, ended: e.stats.ended });
      bgmSummary.push({ id, name: cfg.name, peak: +peak.toFixed(3), rms: +rms.toFixed(3) });
    }

    // 4. Live AudioContext: Voices decode, Mook screams (D1), Hero dash/throw_release, Mute & Stress test
    sound.init();
    if (sound.ctx.state !== 'running') await sound.ctx.resume();
    await fighterVoice.ready;
    check(fighterVoice.errors.length === 0, 'zero voice decode errors', fighterVoice.errors);
    check(fighterVoice.buffers.size === Object.keys(VOICE_SOURCES).length, 'all 155 voice clips decoded', fighterVoice.buffers.size);

    // Caricatured mook KO screams
    const mookDurs = {};
    for (const [id, n] of [['mook_m', 4], ['mook_f', 3]]) {
      for (let i = 0; i < n; i++) {
        const k = id + '-ko' + i;
        const dur = fighterVoice.buffers.get(k)?.duration || 0;
        mookDurs[k] = +dur.toFixed(3);
        check(dur >= 0.70 && dur <= 1.60, 'caricatured mook scream duration ' + k, dur);
      }
    }

    // Hero dash (kiai only, no spoken sentence) & throw_release (Oryah-style kiai)
    const heroKiais = {};
    for (const c of CHARACTERS) {
      const dLine = VOICE_PROFILES[c.id].lines.dash;
      const tLine = VOICE_PROFILES[c.id].lines.throw_release;
      const dDur = fighterVoice.buffers.get(c.id + '-dash')?.duration || 0;
      const tDur = fighterVoice.buffers.get(c.id + '-throw_release')?.duration || 0;
      heroKiais[c.id] = { dash: dLine + ' (' + dDur.toFixed(3) + 's)', throw_release: tLine + ' (' + tDur.toFixed(3) + 's)' };
      check(!dLine.includes(' ') && dDur > 0.20 && dDur < 0.65, 'dash is single kiai only ' + c.id, heroKiais[c.id]);
      check(!tLine.includes(' ') && tDur > 0.45 && tDur < 1.15, 'throw_release is single kiai ' + c.id, heroKiais[c.id]);
    }

    // Live D1 mook scream pool check (verify-sound-v3320.cjs parity)
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    sound.playBGM = () => {}; sound.stopBGM();
    fighterVoice.debug = true;
    fighterVoice.stopAll(); fighterVoice.history.length = 0;
    const a = fighterVoice.playCry('mook_m', 4, 0), b2 = fighterVoice.playCry('mook_m', 4, 0), c3 = fighterVoice.playCry('mook_m', 4, 0), d4 = fighterVoice.playCry('mook_m', 4, 0);
    check(a === 'mook_m-ko0' && b2 === 'mook_m-ko1' && c3 === 'mook_m-ko2' && d4 === false, 'D1 cry pool 3 unique + drop 4th', { res: [a, b2, c3, d4], hidden: document.hidden, state: sound.ctx.state });
    const cryHist = fighterVoice.history.filter(h => h.cry);
    check(cryHist[1].time - cryHist[0].time >= 0.049 && cryHist[2].time - cryHist[1].time >= 0.049, 'D1 0.05s cry stagger');
    fighterVoice.stopAll();

    // Belt-mode throw timing: fires throw_release once at heave apex (frame 22), also on boss finish
    {
      const calls = [];
      const origPlay = fighterVoice.play.bind(fighterVoice);
      fighterVoice.play = (id, ev, p, prio) => { calls.push(id + ':' + ev); return origPlay(id, ev, p, prio); };
      game.startStreet(0, 0);
      const s = game.street; s.intro = 0; s.enemies = []; s.props = []; s.player.x = 450; s.player.y = 550;
      const e = s.spawnEnemy('punk', 510, 550);
      calls.length = 0;
      s.beginGrab(e); s.throwHeld(1);
      for (let t = 0; t < 30; t++) s.updateGrab();
      check(calls.filter(x => x === 'kagura:throw_release').length === 1, 'belt throw fires throw_release once', calls);

      // Belt dash fires dash kiai once
      calls.length = 0;
      s.player.speak('dash', 45);
      check(calls.filter(x => x === 'kagura:dash').length === 1, 'belt dash kiai playable', calls);
      fighterVoice.play = origPlay;
    }

    // Versus-mode throw check (verify-throws.cjs parity: all 5 milestones once)
    {
      const calls = [];
      const origPlay = fighterVoice.play.bind(fighterVoice);
      fighterVoice.play = (id, ev, p, prio) => { calls.push(ev); return true; };
      game.mode = 2; game.p1Char = 0; game.p2Char = 1; game.stageIdx = 0; game.startMatch();
      game.bannerTimer = game.superFreeze = game.hitstop = 0; game.paused = false;
      game.f1.x = 700; game.f2.x = 770; game.f1.facing = 1; game.f2.facing = -1;
      calls.length = 0;
      game.f1.setState('THROW');
      for (let t = 0; t < 150; t++) game.updateBattle();
      for (const ev of ['throw', 'grabbed', 'throw_release', 'thrown', 'throw_impact']) {
        check(calls.filter(x => x === ev).length === 1, 'versus throw milestone ' + ev, calls);
      }
      fighterVoice.play = origPlay;
    }

    // Live SE bus mute & 80-hit stress test (verify-audio.cjs parity including seReverb/seWet)
    {
      const se = sound.ctx.createAnalyser(); se.fftSize = 2048; sound.comp.connect(se);
      const sig = () => { const d = new Float32Array(2048); se.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); };
      sound.muted = false; sound.seVol = 0.85; sound.bgmVol = 0; sound.updateVol();
      await sleep(80);
      sound.playHit('heavy'); await sleep(40);
      const hitSignal = sig();
      check(hitSignal > 0.02, 'live heavy hit audible with seReverb', hitSignal);

      let effectPeak = 0;
      for (let i = 0; i < 80; i++) {
        sound.playHit(i % 2 ? 'heavy' : 'slash');
        effectPeak = Math.max(effectPeak, [...sound.active].filter(v => v.group === 'effect' && !v.stolen).length);
        await sleep(23);
      }
      const stressSignal = sig();
      check(sound.stats.dropped === 0 && effectPeak <= 32 && sound.stats.stolen > 0 && stressSignal > 0.01, '80-hit stress cap & zero drops', { dropped: sound.stats.dropped, effectPeak, stolen: sound.stats.stolen, stressSignal });

      // Instant mute must silence SE + seReverb/seWet completely
      sound.muted = true; sound.updateVol();
      await sleep(300);
      const muteSigBefore = sig();
      sound.playSuper(); await sleep(120);
      const muteSigAfter = sig();
      check(muteSigBefore < 0.001 && muteSigAfter < 0.001, 'mute silences SE + seReverb completely', { muteSigBefore, muteSigAfter });
      sound.muted = false; sound.updateVol();
    }

    return {
      checksCount: checks.length,
      minWeightRatio: Math.min(...weightCases.map(x => x.ratio)),
      bgmTracksVerified: bgmSummary.length,
      sfxSummary: sfxReport.windows.filter(w => ['punch0','heavy0','slash0','metal0','landing','energy'].includes(w.key)),
      mookDurs,
      heroKiais
    };
  })()`);

  console.log(JSON.stringify(report, null, 2));
  console.log('Errors:', errors.length ? errors : 'NONE');
  if (errors.length) process.exitCode = 1;
  ws.close();
} finally {
  proc.kill();
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
