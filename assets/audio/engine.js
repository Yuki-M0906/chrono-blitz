// v3.51.0 — High-Groove Arcade Beat-'Em-Up Sound Engine + Deep Gut-Punching Physical Foley.
// No remote requests, sample licenses or game RNG. All acoustic & synth PCM is synthesized locally once per AudioContext.
const ARCADE_TRACKS = [
  {
    id: 0,
    name: 'NIGHT SIGNAL',
    subtitle: 'Neon Cyber-Funk Overture',
    bpm: 120,
    root: 50, // D3
    scale: [0, 2, 3, 5, 7, 8, 10], // D Aeolian
    prog: [0, 5, 2, 6, 3, 0, 5, 4],
    progB: [5, 6, 0, 2, 3, 5, 6, 0],
    lead: 'lead',
    sub: 'horn',
    padInst: 'lowStrings',
    keyInst: 'piano',
    style: 'overture',
    swing: 0.042
  },
  {
    id: 1,
    name: 'CRIMSON IGNITION',
    subtitle: 'Infernal Foundry Drive',
    bpm: 136,
    root: 52, // E3
    scale: [0, 2, 3, 5, 7, 8, 10], // E Aeolian
    prog: [0, 5, 6, 0, 3, 5, 6, 4],
    progB: [5, 6, 2, 0, 3, 5, 6, 0],
    lead: 'wind',
    sub: 'guitar',
    padInst: 'lowStrings',
    keyInst: 'harp',
    style: 'castle',
    swing: 0.018
  },
  {
    id: 2,
    name: 'NEON CIRCUIT',
    subtitle: 'Turbo Overdrive Anthem',
    bpm: 138,
    root: 57, // A3
    scale: [0, 2, 3, 5, 7, 8, 10], // A Aeolian
    prog: [0, 6, 5, 6, 0, 2, 3, 4],
    progB: [5, 6, 0, 2, 3, 5, 4, 0],
    lead: 'lead',
    sub: 'trumpet',
    padInst: 'lowStrings',
    keyInst: 'piano',
    style: 'metropolis',
    swing: 0.028
  },
  {
    id: 3,
    name: 'FROZEN CROWN',
    subtitle: 'Runaway Express Pulse',
    bpm: 142,
    root: 54, // F#3
    scale: [0, 2, 3, 5, 7, 8, 10], // F# Aeolian
    prog: [0, 5, 3, 4, 0, 2, 5, 6],
    progB: [3, 5, 6, 0, 3, 5, 4, 0],
    lead: 'lead',
    sub: 'choir',
    padInst: 'organ',
    keyInst: 'piano',
    style: 'cathedral',
    swing: 0.014
  },
  {
    id: 4,
    name: 'AMBER RUN',
    subtitle: 'Azure Mirage Tropical Funk',
    bpm: 126,
    root: 55, // G3
    scale: [0, 2, 3, 5, 7, 9, 10], // G Dorian
    prog: [0, 3, 6, 2, 0, 3, 4, 6],
    progB: [2, 6, 3, 0, 3, 4, 6, 0],
    lead: 'trumpet',
    sub: 'strings',
    padInst: 'lowStrings',
    keyInst: 'acguitar',
    style: 'harbor',
    swing: 0.052
  },
  {
    id: 5,
    name: 'BLACK VEIN / AFTER DARK',
    subtitle: 'Midnight Street-House Groove',
    bpm: 128,
    root: 49, // C#3
    scale: [0, 2, 3, 5, 7, 8, 10], // C# Aeolian
    prog: [0, 5, 3, 4, 0, 2, 5, 6],
    progB: [5, 6, 0, 2, 3, 5, 6, 0],
    lead: 'lead',
    sub: 'horn',
    padInst: 'lowStrings',
    keyInst: 'piano',
    style: 'noir',
    swing: 0.046
  },
  {
    id: 6,
    name: 'IRON REIGN',
    subtitle: 'Full-Throttle Boss Showdown',
    bpm: 148,
    root: 48, // C3
    scale: [0, 2, 3, 5, 7, 8, 10], // C Aeolian
    prog: [0, 5, 6, 0, 3, 5, 4, 6],
    progB: [5, 6, 0, 2, 3, 5, 6, 0],
    lead: 'trumpet',
    sub: 'lead',
    padInst: 'organ',
    keyInst: 'spiccato',
    style: 'requiem',
    swing: 0.012
  },
  {
    id: 7,
    name: 'BREAK THE DAWN',
    subtitle: 'Victory Funk Fanfare',
    bpm: 126,
    root: 50, // D3
    scale: [0, 2, 4, 5, 7, 9, 11], // D Major
    prog: [0, 4, 5, 3, 1, 4, 3, 4],
    progB: [3, 4, 5, 0, 3, 0, 4, 0],
    lead: 'trumpet',
    sub: 'strings',
    padInst: 'choir',
    keyInst: 'piano',
    style: 'coronation',
    swing: 0.044
  },
  {
    id: 8, name: 'REDLINE RIG', subtitle: 'Skyhook Ascent', bpm: 156,
    root: 40, scale: [0,2,3,5,7,8,10], style: 'industrial', swing: .035
  },
  // CB-707. High-altitude electro-funk & brass flight suite.
  {id:9, name:'LAST CALL', subtitle:'Aster International', bpm:134, root:40, style:'airside', swing:.052},
  {id:10,name:'ABOVE THE STORM', subtitle:'Flight CB-707', bpm:150, root:38, style:'airside', swing:.022},
  {id:11,name:'TERMINAL VELOCITY', subtitle:'The Captain', bpm:164, root:36, style:'airside', swing:0},
  // Stage 6 dedicated maximum-security prison riot industrial-funk anthem.
  {id:12,name:'BLACKGATE RIOT', subtitle:'Maximum Security Lockdown', bpm:140, root:38, scale:[0,2,3,5,7,8,10], style:'prison', swing:.028}
];

// Each phrase entry: [degOffset, lenSteps, velocity, isChordRelative]
const TRACK_COMPOSITIONS = [
  // 0: NIGHT SIGNAL — Grand Overture (D Minor, 84 BPM)
  {
    melA1: [
      [0, 6, 0.86, 1], null, null, null, null, null, [2, 2, 0.80, 1], null,
      [4, 6, 0.90, 1], null, null, null, null, null, [2, 2, 0.82, 1], null
    ],
    melA2: [
      [4, 4, 0.88, 1], null, null, null, [5, 4, 0.92, 1], null, null, null,
      [4, 6, 0.90, 1], null, null, null, null, null, [2, 2, 0.82, 1], null
    ],
    melB1: [
      [7, 6, 0.96, 1], null, null, null, null, null, [6, 2, 0.90, 1], null,
      [7, 4, 0.94, 1], null, null, null, [4, 4, 0.90, 1], null, null, null
    ],
    melB2: [
      [9, 4, 0.98, 1], null, null, null, [7, 4, 0.95, 1], null, null, null,
      [4, 8, 0.96, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, null, null, [2, 4, 0.72, 1], null, null, null,
      null, null, null, null, [0, 4, 0.70, 1], null, null, null
    ],
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    arpDegs: [0, 4, 7, 9, 11, 9, 7, 4],
    bassRhythm: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    bassDegs: [0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 2, 0]
  },
  // 1: CRIMSON IGNITION — Scarlet Bushido Symphony (E Minor, 102 BPM)
  {
    melA1: [
      [4, 4, 0.90, 1], null, null, null, [3, 2, 0.84, 1], null, [2, 2, 0.86, 1], null,
      [0, 6, 0.92, 1], null, null, null, null, null, [2, 2, 0.82, 1], null
    ],
    melA2: [
      [4, 4, 0.92, 1], null, null, null, [6, 2, 0.88, 1], null, [7, 2, 0.94, 1], null,
      [4, 8, 0.94, 1], null, null, null, null, null, null, null
    ],
    melB1: [
      [7, 4, 0.98, 1], null, null, null, [9, 2, 0.94, 1], null, [7, 2, 0.92, 1], null,
      [6, 4, 0.94, 1], null, null, null, [4, 4, 0.90, 1], null, null, null
    ],
    melB2: [
      [9, 4, 1.00, 1], null, null, null, [7, 2, 0.94, 1], null, [6, 2, 0.92, 1], null,
      [7, 8, 0.98, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, null, null, null, null, null, null,
      [4, 4, 0.78, 1], null, null, null, [2, 4, 0.74, 1], null, null, null
    ],
    arpSteps: [0, 3, 6, 8, 11, 14],
    arpDegs: [0, 4, 7, 9, 7, 4],
    bassRhythm: [1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    bassDegs: [0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 4, 0, 0, 0]
  },
  // 2: NEON CIRCUIT — Spire of Horizon Neo-Classical (A Minor, 112 BPM)
  {
    melA1: [
      [7, 4, 0.90, 1], null, null, null, [4, 2, 0.86, 1], null, [6, 2, 0.88, 1], null,
      [7, 4, 0.92, 1], null, null, null, [2, 4, 0.88, 1], null, null, null
    ],
    melA2: [
      [4, 4, 0.90, 1], null, null, null, [6, 2, 0.88, 1], null, [7, 2, 0.94, 1], null,
      [9, 6, 0.96, 1], null, null, null, null, null, [7, 2, 0.88, 1], null
    ],
    melB1: [
      [9, 4, 0.96, 1], null, null, null, [11, 2, 0.94, 1], null, [9, 2, 0.92, 1], null,
      [7, 4, 0.94, 1], null, null, null, [4, 4, 0.90, 1], null, null, null
    ],
    melB2: [
      [11, 4, 1.00, 1], null, null, null, [9, 2, 0.94, 1], null, [7, 2, 0.92, 1], null,
      [7, 8, 0.98, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, [0, 2, 0.74, 1], null, null, null, null, null,
      null, null, [4, 2, 0.76, 1], null, null, null, [2, 2, 0.72, 1], null
    ],
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    arpDegs: [0, 4, 7, 4, 9, 7, 4, 2],
    bassRhythm: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    bassDegs: [0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4, 0, 7, 0]
  },
  // 3: FROZEN CROWN — Cathedral of Ice (F# Minor, 80 BPM)
  {
    melA1: [
      [0, 6, 0.86, 1], null, null, null, null, null, [2, 2, 0.82, 1], null,
      [4, 8, 0.90, 1], null, null, null, null, null, null, null
    ],
    melA2: [
      [6, 4, 0.88, 1], null, null, null, [4, 4, 0.86, 1], null, null, null,
      [2, 6, 0.88, 1], null, null, null, null, null, [0, 2, 0.80, 1], null
    ],
    melB1: [
      [7, 6, 0.96, 1], null, null, null, null, null, [6, 2, 0.90, 1], null,
      [4, 8, 0.94, 1], null, null, null, null, null, null, null
    ],
    melB2: [
      [7, 4, 0.96, 1], null, null, null, [9, 4, 0.98, 1], null, null, null,
      [7, 8, 0.96, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, null, null, [4, 4, 0.74, 1], null, null, null,
      null, null, null, null, [2, 4, 0.72, 1], null, null, null
    ],
    arpSteps: [0, 2, 4, 8, 10, 12],
    arpDegs: [0, 4, 7, 9, 7, 4],
    bassRhythm: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
    bassDegs: [0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0]
  },
  // 4: AMBER RUN — Golden Horizon (G Dorian, 96 BPM)
  {
    melA1: [
      [2, 4, 0.88, 1], null, null, null, [4, 2, 0.84, 1], null, [6, 2, 0.88, 1], null,
      [7, 6, 0.92, 1], null, null, null, null, null, [4, 2, 0.84, 1], null
    ],
    melA2: [
      [6, 4, 0.90, 1], null, null, null, [4, 2, 0.86, 1], null, [2, 2, 0.84, 1], null,
      [4, 8, 0.92, 1], null, null, null, null, null, null, null
    ],
    melB1: [
      [9, 4, 0.96, 1], null, null, null, [7, 2, 0.90, 1], null, [6, 2, 0.90, 1], null,
      [7, 4, 0.94, 1], null, null, null, [4, 4, 0.90, 1], null, null, null
    ],
    melB2: [
      [6, 4, 0.94, 1], null, null, null, [7, 2, 0.92, 1], null, [9, 2, 0.96, 1], null,
      [7, 8, 0.96, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, null, null, [0, 4, 0.72, 1], null, null, null,
      null, null, null, null, [2, 4, 0.72, 1], null, null, null
    ],
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    arpDegs: [0, 2, 4, 7, 9, 7, 4, 2],
    bassRhythm: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0],
    bassDegs: [0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 2, 0]
  },
  // 5: BLACK VEIN / AFTER DARK — Iron Nocturne (C# Minor, 90 BPM)
  {
    melA1: [
      [0, 6, 0.90, 1], null, null, null, null, null, [4, 2, 0.86, 1], null,
      [3, 4, 0.88, 1], null, null, null, [2, 4, 0.86, 1], null, null, null
    ],
    melA2: [
      [0, 4, 0.90, 1], null, null, null, [2, 2, 0.86, 1], null, [4, 2, 0.90, 1], null,
      [7, 6, 0.94, 1], null, null, null, null, null, [4, 2, 0.86, 1], null
    ],
    melB1: [
      [7, 4, 0.96, 1], null, null, null, [6, 2, 0.92, 1], null, [4, 2, 0.90, 1], null,
      [7, 6, 0.96, 1], null, null, null, null, null, [2, 2, 0.88, 1], null
    ],
    melB2: [
      [9, 4, 0.98, 1], null, null, null, [7, 2, 0.94, 1], null, [6, 2, 0.92, 1], null,
      [4, 8, 0.96, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, null, null, [7, 4, 0.78, 1], null, null, null,
      null, null, null, null, [4, 4, 0.74, 1], null, null, null
    ],
    arpSteps: [0, 4, 8, 12],
    arpDegs: [0, 4, 7, 9],
    bassRhythm: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    bassDegs: [0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 2, 0, 4, 0]
  },
  // 6: IRON REIGN — Requiem of Steel (C Minor, 104 BPM)
  {
    melA1: [
      [0, 4, 0.96, 1], null, null, null, [4, 4, 0.98, 1], null, null, null,
      [5, 4, 0.96, 1], null, null, null, [4, 4, 0.94, 1], null, null, null
    ],
    melA2: [
      [7, 4, 0.98, 1], null, null, null, [6, 2, 0.94, 1], null, [4, 2, 0.92, 1], null,
      [2, 6, 0.96, 1], null, null, null, null, null, [4, 2, 0.90, 1], null
    ],
    melB1: [
      [7, 4, 1.00, 1], null, null, null, [9, 2, 0.96, 1], null, [7, 2, 0.94, 1], null,
      [11, 4, 1.00, 1], null, null, null, [9, 4, 0.96, 1], null, null, null
    ],
    melB2: [
      [11, 4, 1.00, 1], null, null, null, [9, 2, 0.96, 1], null, [7, 2, 0.94, 1], null,
      [7, 8, 1.00, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, [0, 2, 0.80, 1], null, null, null, [4, 2, 0.82, 1], null,
      null, null, [7, 2, 0.84, 1], null, null, null, [4, 2, 0.80, 1], null
    ],
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    arpDegs: [0, 4, 7, 4, 0, 4, 7, 9],
    bassRhythm: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    bassDegs: [0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 4, 0, 7, 0, 4, 0]
  },
  // 7: BREAK THE DAWN — Coronation Fanfare (D Major, 94 BPM)
  {
    melA1: [
      [4, 4, 0.94, 1], null, null, null, [7, 2, 0.92, 1], null, [9, 2, 0.94, 1], null,
      [11, 6, 0.98, 1], null, null, null, null, null, [9, 2, 0.90, 1], null
    ],
    melA2: [
      [7, 4, 0.94, 1], null, null, null, [6, 2, 0.90, 1], null, [4, 2, 0.90, 1], null,
      [7, 8, 0.98, 1], null, null, null, null, null, null, null
    ],
    melB1: [
      [9, 4, 0.98, 1], null, null, null, [11, 2, 0.96, 1], null, [9, 2, 0.94, 1], null,
      [7, 4, 0.96, 1], null, null, null, [4, 4, 0.94, 1], null, null, null
    ],
    melB2: [
      [11, 4, 1.00, 1], null, null, null, [9, 2, 0.96, 1], null, [11, 2, 0.98, 1], null,
      [14, 8, 1.00, 1], null, null, null, null, null, null, null
    ],
    counter: [
      null, null, null, null, [4, 4, 0.80, 1], null, null, null,
      null, null, null, null, [7, 4, 0.82, 1], null, null, null
    ],
    arpSteps: [0, 2, 4, 6, 8, 10, 12, 14],
    arpDegs: [0, 4, 7, 9, 11, 9, 7, 4],
    bassRhythm: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    bassDegs: [0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 4, 0, 7, 0, 4, 0]
  }
];

const PCM_CACHE = new Map();

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmVol = 0.65;
    this.seVol = 0.85;
    this.currentTrack = -1;
    this.timer = null;
    this.step = 0;
    this.stepDur = 0;
    this.nextStepTime = 0;
    this.bank = new Map();
    this.noteBank = new Map();
    this.active = new Set();
    this.musicBuses = new Set();
    this.cooldowns = new Map();
    this.seed = 0x5a17c9e3;
    this.ducked = false;
    this.voiceBound = false;
    this.musicLevel = 0.48;
    this.stats = { started: 0, ended: 0, dropped: 0, stolen: 0, peakVoices: 0 };
    this.jobs = [];
    this.bankOwner = new Map();
    this.noteBankOwner = new Map();
    this.jobTimer = null;
    this.prebuilt = false;
    this.sampleRate = 24000;
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.voiceBound) return;
        if (document.hidden) {
          if (typeof fighterVoice !== 'undefined') fighterVoice.stopAll();
          this.ctx.suspend();
        } else {
          this.nextStepTime = this.ctx.currentTime + 0.04;
          this.ctx.resume();
        }
      });
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const resume = () => {
        if (this.ctx && !this.offline && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
          this.ctx.resume();
        }
      };
      for (const ev of ['click', 'pointerup', 'mouseup', 'keydown']) {
        window.addEventListener(ev, resume, { passive: true });
      }
    }
  }
  random() {
    let n = this.seed;
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    this.seed = n >>> 0;
    return this.seed / 4294967296;
  }
  mtof(n) {
    return 440 * Math.pow(2, (n - 69) / 12);
  }
  noise(i, seed = 1) {
    const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453123;
    return (x - Math.floor(x)) * 2 - 1;
  }
  metallic(t, base = 360, spread = 1.414) {
    const ratios = [1, 1.342, 1.661, 2.023, 2.519, 3.184];
    let sum = 0;
    for (let idx = 0; idx < ratios.length; idx++) {
      const r = ratios[idx] * (1 + (spread - 1.4) * 0.08 * idx);
      const s = Math.sin(Math.PI * 2 * base * r * t);
      sum += (s >= 0 ? 0.82 : -0.82) * (1 / (1 + idx * 0.22));
    }
    return sum * 0.22;
  }
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.attach(new AC(), true);
  }
  attach(context, bindVoices = false) {
    this.ctx = context;
    this.voiceBound = bindVoices;
    this.offline = typeof context.startRendering === 'function';
    this.comp = context.createDynamicsCompressor();
    Object.assign(this.comp.threshold, { value: -15 });
    this.comp.knee.value = 18;
    this.comp.ratio.value = 3;
    this.comp.attack.value = 0.005;
    this.comp.release.value = 0.14;
    this.limiter = context.createDynamicsCompressor();
    this.limiter.threshold.value = -2;
    this.limiter.knee.value = 0;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.09;
    this.master = context.createGain();
    this.master.gain.value = 0.84;
    this.comp.connect(this.limiter);
    this.limiter.connect(this.master);
    this.master.connect(context.destination);
    this.bgmGain = context.createGain();
    this.seGain = context.createGain();
    // v3.51.0 Deep Gut-Punching SE Bus ("重厚で腹に響く"): massive 115Hz sub-chest authority + 185Hz meaty body + smooth non-fatiguing top
    this.seBodyEQ = context.createBiquadFilter();
    this.seBodyEQ.type = 'lowshelf';
    this.seBodyEQ.frequency.value = 115;
    this.seBodyEQ.gain.value = 5.2;
    this.seWarmEQ = context.createBiquadFilter();
    this.seWarmEQ.type = 'peaking';
    this.seWarmEQ.frequency.value = 185;
    this.seWarmEQ.Q.value = 0.82;
    this.seWarmEQ.gain.value = 2.5;
    this.seAirEQ = context.createBiquadFilter();
    this.seAirEQ.type = 'highshelf';
    this.seAirEQ.frequency.value = 5800;
    this.seAirEQ.gain.value = -2.2;
    this.seGain.connect(this.seBodyEQ);
    this.seBodyEQ.connect(this.seWarmEQ);
    this.seWarmEQ.connect(this.seAirEQ);
    this.seAirEQ.connect(this.comp);
    // Dedicated deep stereo Arena/Warehouse Impact Resonator (weighty 60-350Hz room pressurization + dark tail)
    this.seReverb = context.createConvolver();
    this.seReverb.buffer = this.seImpulse();
    this.seWet = context.createGain();
    this.seWet.gain.value = this.muted || this.seVol <= 0 ? 0 : 0.26;
    this.seAirEQ.connect(this.seReverb);
    this.seReverb.connect(this.seWet);
    this.seWet.connect(this.comp);
    this.musicEQ = context.createBiquadFilter();
    this.musicEQ.type = 'peaking';
    this.musicEQ.frequency.value = 2400;
    this.musicEQ.Q.value = 0.7;
    this.musicEQ.gain.value = -1.6;
    this.musicHigh = context.createBiquadFilter();
    this.musicHigh.type = 'highshelf';
    this.musicHigh.frequency.value = 7200;
    this.musicHigh.gain.value = -1.1;
    this.bgmGain.connect(this.musicEQ);
    this.musicEQ.connect(this.musicHigh);
    this.musicHigh.connect(this.comp);
    this.reverb = context.createConvolver();
    this.reverb.buffer = this.impulse();
    this.wet = context.createGain();
    this.wet.gain.value = 0.25;
    this.reverb.connect(this.wet);
    this.wet.connect(this.bgmGain);
    if (this.jobs.length) this.flushBank();
    else if (!this.bank.size) this.buildBank(context);
    this.adoptBank(context);
    this.musicBus = this.newMusicBus();
    this.bgmGain.gain.value = this.muted ? 0 : this.bgmVol * this.musicLevel;
    this.seGain.gain.value = this.muted ? 0 : this.seVol * 0.86;
    if (bindVoices && typeof fighterVoice !== 'undefined') {
      fighterVoice.bind(this);
      if (fighterVoice.ready && !this.offline) {
        const baseReady = fighterVoice.ready;
        fighterVoice.ready = Promise.resolve(baseReady).then(async () => {
          if (this.ctx && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
            try {
              await this.ctx.resume();
            } catch (e) {}
          }
          const t0 = performance.now();
          while (this.ctx && this.ctx.currentTime === 0 && performance.now() - t0 < 800) {
            await new Promise((r) => setTimeout(r, 12));
          }
        });
      }
      fighterVoice.duck();
    }
    if (!this.offline && context.state === 'suspended' && typeof context.resume === 'function') {
      context.resume();
    }
  }
  impulse() {
    // 2.25s Stereo Symphony Hall / Cathedral Impulse Response (frequency-dependent damping + early stage reflections)
    const rate = this.ctx.sampleRate,
      n = Math.floor(rate * 2.25),
      b = this.ctx.createBuffer(2, n, rate);
    for (let channel = 0; channel < 2; channel++) {
      const d = b.getChannelData(channel);
      let s = (0x9e3779b9 + channel * 0x517cc1b7) >>> 0;
      let lp1 = 0,
        lp2 = 0,
        hp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const nVal = s / 2147483648 - 1;
        const env = (1 - Math.exp(-t * 45)) * (0.58 * Math.exp(-t * 2.35) + 0.42 * Math.exp(-t * 1.15));
        const raw = nVal * env * 0.145;
        // Progressively warmer absorption over time like stone/wood concert hall walls
        const coeff = Math.max(0.06, 0.34 - 0.24 * (i / n));
        lp1 += (raw - lp1) * coeff;
        lp2 += (lp1 - lp2) * (coeff * 0.85);
        hp += (lp2 - hp) * 0.008;
        d[i] = i < rate * 0.016 ? 0 : lp2 - hp;
      }
      // Asymmetric stereo hall early reflections
      const taps = channel === 0
        ? [[0.017, 0.24], [0.029, 0.19], [0.044, 0.15], [0.063, 0.11], [0.089, 0.075]]
        : [[0.021, 0.23], [0.035, 0.18], [0.051, 0.14], [0.071, 0.10], [0.098, 0.07]];
      for (const [time, level] of taps) {
        const idx = Math.floor(time * rate);
        if (idx < n) d[idx] += level;
      }
    }
    return b;
  }
  seImpulse() {
    // v3.51.0 0.74s Heavy Concrete Arena / Warehouse Impact Resonator: deep low-mid room pressurization + dark visceral tail!
    const rate = this.ctx.sampleRate,
      n = Math.floor(rate * 0.74),
      b = this.ctx.createBuffer(2, n, rate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      let s = (0x7f4a7c15 + ch * 0x2c9277b5) >>> 0;
      let lp = 0, lp2 = 0, hp = 0;
      for (let i = 0; i < n; i++) {
        const t = i / rate;
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const nVal = s / 2147483648 - 1;
        const env = (1 - Math.exp(-t * 110)) * (0.70 * Math.exp(-t * 5.2) + 0.30 * Math.exp(-t * 2.6));
        const raw = nVal * env * 0.19;
        const coeff = Math.max(0.045, 0.24 - 0.18 * (i / n));
        lp += (raw - lp) * coeff;
        lp2 += (lp - lp2) * (coeff * 0.9);
        hp += (lp2 - hp) * 0.0055;
        d[i] = i < rate * 0.011 ? 0 : lp2 - hp;
      }
      const taps = ch === 0
        ? [[0.013, 0.32], [0.029, 0.24], [0.052, 0.17], [0.084, 0.11], [0.128, 0.06]]
        : [[0.017, 0.30], [0.035, 0.23], [0.060, 0.16], [0.096, 0.10], [0.144, 0.055]];
      for (const [time, level] of taps) {
        const idx = Math.floor(time * rate);
        if (idx < n) d[idx] += level;
      }
    }
    return b;
  }
  makeBuffer(context, rate, seconds, fn) {
    const length = Math.max(1, Math.ceil(rate * seconds));
    const buffer = context.createBuffer(1, length, rate);
    const data = buffer.getChannelData(0);
    let peak = 0;
    for (let i = 0; i < length; i++) {
      const t = i / rate;
      const edge = Math.min(1, i / 18, (length - 1 - i) / 96);
      const v = fn(t, i, length, rate) * edge;
      data[i] = Number.isFinite(v) ? v : 0;
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
    }
    if (peak > 0.94) {
      const scale = 0.91 / peak;
      for (let i = 0; i < length; i++) data[i] *= scale;
    }
    return buffer;
  }
  // v3.39.0 Bake warm, dark street/arena slapback resonance directly into SFX buffers ("響く" punch without mud!).
  resonateBuffer(buffer, taps, damp = 0.52) {
    const rate = buffer.sampleRate,
      data = buffer.getChannelData(0),
      n = data.length;
    const dry = new Float32Array(data);
    for (const [sec, gain] of taps) {
      const delay = Math.floor(sec * rate);
      if (delay <= 0 || delay >= n) continue;
      let lp = 0;
      for (let i = delay; i < n; i++) {
        lp += (dry[i - delay] - lp) * damp;
        data[i] += lp * gain;
      }
    }
    let peak = 0;
    const fadeOut = Math.min(240, n >> 2);
    for (let i = 0; i < n; i++) {
      if (i > n - fadeOut) data[i] *= (n - i) / fadeOut;
      const a = Math.abs(data[i]);
      if (a > peak) peak = a;
    }
    if (peak > 0.93) {
      const sc = 0.91 / peak;
      for (let i = 0; i < n; i++) data[i] *= sc;
    }
    return buffer;
  }
  synthDrum(context, rate, kind) {
    const dt = 1 / rate;
    if (kind === 'kick') {
      // v3.51.0 Tight, punchy arcade groove kick: 50Hz sub-chest punch + snappy 1.65kHz beater click!
      let phase = 0,
        subPhase = 0,
        clickLp = 0;
      return this.makeBuffer(context, rate, 0.34, (t, i) => {
        const freq = 50 + 165 * Math.exp(-t * 44) + 28 * Math.exp(-t * 16);
        phase += Math.PI * 2 * freq * dt;
        subPhase += Math.PI * 2 * 50 * dt;
        const body = Math.sin(phase) * Math.exp(-t * 8.8) * 0.92;
        const sub = Math.sin(subPhase) * Math.exp(-t * 7.0) * 0.42;
        const rawClick = this.noise(i, 3) * Math.exp(-t * 195);
        clickLp += (rawClick - clickLp) * 0.34;
        const beater = Math.sin(Math.PI * 2 * 1620 * t) * Math.exp(-t * 155) * 0.24 + clickLp * 0.34;
        return Math.tanh((body + sub) * 1.32 + beater) * 0.91;
      });
    }
    if (kind === 'snare') {
      // v3.51.0 Snappy 90s arcade funk/rock snare: fat 192Hz shell + rim crack + tight crisp wires!
      let p1 = 0,
        p2 = 0,
        lp = 0,
        hp = 0;
      return this.makeBuffer(context, rate, 0.28, (t, i) => {
        const f1 = 186 + 115 * Math.exp(-t * 48);
        const f2 = 292 + 140 * Math.exp(-t * 54);
        p1 += Math.PI * 2 * f1 * dt;
        p2 += Math.PI * 2 * f2 * dt;
        const shell = (Math.sin(p1) * 0.72 + Math.sin(p2) * 0.38) * Math.exp(-t * 24) * 0.52;
        const rim = Math.sin(Math.PI * 2 * 1340 * t) * Math.exp(-t * 180) * 0.26;
        const raw = this.noise(i, 7);
        lp += (raw - lp) * 0.54;
        hp += (lp - hp) * 0.095;
        const wires = (lp - hp) * (0.72 * Math.exp(-t * 16.5) + 0.20 * Math.exp(-t * 7.2));
        return Math.tanh((shell + rim + wires) * 1.44) * 0.89;
      });
    }
    if (kind === 'hat' || kind === 'openhat') {
      const dur = kind === 'openhat' ? 0.38 : 0.09;
      const decay = kind === 'openhat' ? 8.2 : 46;
      let hp1 = 0,
        hp2 = 0;
      return this.makeBuffer(context, rate, dur, (t, i) => {
        const raw = this.metallic(t, 415, 1.46) * 0.56 + this.noise(i, 11) * 0.62;
        hp1 += (raw - hp1) * 0.24;
        const s1 = raw - hp1;
        hp2 += (s1 - hp2) * 0.28;
        const sizzle = s1 - hp2;
        const ping = Math.sin(Math.PI * 2 * 6420 * t) * Math.exp(-t * 85) * 0.07;
        return (sizzle * Math.exp(-t * decay) + ping) * 0.7;
      });
    }
    if (kind === 'tom') {
      let phase = 0;
      return this.makeBuffer(context, rate, 0.32, (t, i) => {
        const freq = 88 + 94 * Math.exp(-t * 22);
        phase += Math.PI * 2 * freq * dt;
        const body = (Math.sin(phase) + 0.2 * Math.sin(phase * 2)) * Math.exp(-t * 9.8);
        const attack = this.noise(i, 15) * Math.exp(-t * 120) * 0.22;
        return Math.tanh((body * 0.8 + attack) * 1.3) * 0.84;
      });
    }
    if (kind === 'clap') {
      let bp = 0,
        lp = 0;
      return this.makeBuffer(context, rate, 0.25, (t, i) => {
        const raw = this.noise(i, 19);
        lp += (raw - lp) * 0.34;
        bp += (lp - bp) * 0.09;
        const filtered = lp - bp;
        const bursts =
          (t < 0.009 ? Math.exp(-t * 220) : 0) +
          (t >= 0.009 && t < 0.019 ? Math.exp(-(t - 0.009) * 210) * 0.92 : 0) +
          (t >= 0.019 && t < 0.03 ? Math.exp(-(t - 0.019) * 195) * 0.86 : 0) +
          (t >= 0.03 ? Math.exp(-(t - 0.03) * 15) * 0.6 : 0);
        return Math.tanh(filtered * bursts * 2.0) * 0.78;
      });
    }
    let hp = 0;
    return this.makeBuffer(context, rate, 0.86, (t, i) => {
      const raw = this.metallic(t, 338, 1.52) * 0.62 + this.noise(i, 23) * 0.55;
      hp += (raw - hp) * 0.16;
      const shimmer = (raw - hp) * (0.72 * Math.exp(-t * 3.8) + 0.26 * Math.exp(-t * 1.9));
      return Math.tanh(shimmer * 1.22) * 0.7;
    });
  }
  synthInstrument(context, rate, kind, midi, duration) {
    const freq = this.mtof(midi);
    const dt = 1 / rate;
    let p1 = 0,
      p2 = 0,
      p3 = 0,
      p4 = 0,
      p5 = 0,
      ic1 = 0,
      ic2 = 0,
      cabLp = 0,
      cabHp = 0;
    const svf = (input, cutoff, q = 1.1) => {
      const fc = Math.max(40, Math.min(rate * 0.44, cutoff));
      const g = Math.tan((Math.PI * fc) / rate);
      const k = 1 / Math.max(0.5, q);
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      const v3 = input - ic2;
      const v1 = a1 * ic1 + a2 * v3;
      const v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1;
      ic2 = 2 * v2 - ic2;
      return v2;
    };
    return this.makeBuffer(context, rate, duration, (t, i) => {
      const attack = Math.min(1, t / (kind === 'pad' ? 0.045 : kind === 'brass' ? 0.018 : 0.005));
      const release = Math.exp(-t * (kind === 'pad' ? 1.9 : kind === 'bass' ? 5.0 : kind === 'keys' ? 4.5 : 3.4));
      const env = attack * release;

      if (kind === 'bass') {
        p1 += Math.PI * 2 * freq * dt;
        p2 += Math.PI * 2 * (freq * 0.5) * dt;
        p3 += Math.PI * 2 * (freq * 2.0) * dt;
        const saw = ((p1 / (Math.PI * 2)) % 1) * 2 - 1;
        const sub = Math.sin(p2) * 0.64;
        const fm = Math.sin(p1 + Math.sin(p3) * (1.95 * Math.exp(-t * 18))) * 0.65;
        const click = this.noise(i, 29) * Math.exp(-t * 140) * 0.14;
        const filtered = svf(saw * 0.42 + fm + sub + click, 210 + 1950 * Math.exp(-t * 16), 1.45);
        return Math.tanh(filtered * 1.42) * env * 0.84;
      }
      if (kind === 'guitar') {
        const vib = t > 0.09 ? Math.sin(Math.PI * 2 * 5.6 * (t - 0.09)) * 0.0035 * Math.min(1, (t - 0.09) * 8) : 0;
        const f = freq * (1 + vib);
        p1 += Math.PI * 2 * f * dt;
        p2 += Math.PI * 2 * (f * 1.0032) * dt;
        p3 += Math.PI * 2 * (f * 0.997) * dt;
        const s1 = ((p1 / (Math.PI * 2)) % 1) * 2 - 1;
        const s2 = Math.sin(p2) >= 0 ? 0.7 : -0.7;
        const s3 = Math.sin(p3 + Math.sin(p1 * 2) * (1.25 * Math.exp(-t * 9)));
        const pick = (this.noise(i, 31) * 0.45 + Math.sin(p1 * 4) * 0.45) * Math.exp(-t * 120) * 0.35;
        const driven = Math.tanh((s1 * 0.44 + s2 * 0.25 + s3 * 0.52 + pick) * 2.1);
        const body = svf(driven, 1400 + 2100 * Math.exp(-t * 7.8), 1.25);
        cabLp += (body - cabLp) * 0.42;
        cabHp += (cabLp - cabHp) * 0.015;
        return (cabLp - cabHp) * env * 0.78;
      }
      if (kind === 'lead') {
        const vib = t > 0.08 ? Math.sin(Math.PI * 2 * 5.8 * (t - 0.08)) * 0.0038 * Math.min(1, (t - 0.08) * 9) : 0;
        const f = freq * (1 + vib);
        p1 += Math.PI * 2 * f * dt;
        p2 += Math.PI * 2 * (f * 1.0052) * dt;
        p3 += Math.PI * 2 * (f * 0.9948) * dt;
        const saw1 = ((p1 / (Math.PI * 2)) % 1) * 2 - 1;
        const saw2 = ((p2 / (Math.PI * 2)) % 1) * 2 - 1;
        const pulse = Math.sin(p3) > 0.15 ? 0.75 : -0.75;
        const mix = saw1 * 0.4 + saw2 * 0.36 + pulse * 0.32;
        const filtered = svf(mix, 1550 + 2950 * Math.exp(-t * 9.5), 1.3);
        return Math.tanh(filtered * 1.3) * env * 0.74;
      }
      if (kind === 'keys') {
        p1 += Math.PI * 2 * freq * dt;
        p2 += Math.PI * 2 * (freq * 1.002) * dt;
        p3 += Math.PI * 2 * (freq * 7.0) * dt;
        p4 += Math.PI * 2 * (freq * 14.0) * dt;
        const tine = Math.sin(p1 + Math.sin(p3) * (1.15 * Math.exp(-t * 24)) + Math.sin(p4) * (0.38 * Math.exp(-t * 55)));
        const warm = Math.sin(p2 + Math.sin(p1 * 2) * (0.62 * Math.exp(-t * 8.5)));
        return Math.tanh((tine * 0.44 + warm * 0.62) * 1.18) * env * 0.75;
      }
      if (kind === 'brass') {
        const scoop = 1 - 0.016 * Math.exp(-t * 58);
        const f = freq * scoop;
        p1 += Math.PI * 2 * f * dt;
        p2 += Math.PI * 2 * (f * 1.0042) * dt;
        p3 += Math.PI * 2 * (f * 0.9958) * dt;
        const s1 = ((p1 / (Math.PI * 2)) % 1) * 2 - 1;
        const s2 = ((p2 / (Math.PI * 2)) % 1) * 2 - 1;
        const s3 = ((p3 / (Math.PI * 2)) % 1) * 2 - 1;
        const swell = Math.min(1, t / 0.036) * Math.exp(-t * 3.6);
        const filtered = svf((s1 + s2 + s3) * 0.36, 520 + 2350 * swell, 1.2);
        return Math.tanh(filtered * 1.34) * env * 0.76;
      }
      if (kind === 'pad') {
        p1 += Math.PI * 2 * (freq * 0.993) * dt;
        p2 += Math.PI * 2 * (freq * 0.997) * dt;
        p3 += Math.PI * 2 * freq * dt;
        p4 += Math.PI * 2 * (freq * 1.004) * dt;
        p5 += Math.PI * 2 * (freq * 1.008) * dt;
        const ens =
          (((p1 / (Math.PI * 2)) % 1) * 2 - 1) * 0.2 +
          Math.sin(p2) * 0.28 +
          (((p3 / (Math.PI * 2)) % 1) * 2 - 1) * 0.22 +
          Math.sin(p4 * 2) * 0.15 +
          (((p5 / (Math.PI * 2)) % 1) * 2 - 1) * 0.2;
        const cutoff = 1280 + 380 * Math.sin(Math.PI * 2 * 1.8 * t);
        return svf(ens, cutoff, 0.9) * env * 0.68;
      }
      p1 += Math.PI * 2 * freq * dt;
      p2 += Math.PI * 2 * (freq * 3.5) * dt;
      p3 += Math.PI * 2 * (freq * 5.02) * dt;
      const bell =
        Math.sin(p1 + Math.sin(p2) * (1.6 * Math.exp(-t * 15))) * 0.68 +
        Math.sin(p1 * 2 + Math.sin(p3) * (0.95 * Math.exp(-t * 24))) * 0.32;
      return bell * Math.exp(-t * 5.6) * 0.74;
    });
  }
  makeBiquad(rate, type, freq, q = 1.0, gainDb = 0) {
    const fc = Math.max(25, Math.min(rate * 0.45, freq));
    const w0 = (2 * Math.PI * fc) / rate;
    const c = Math.cos(w0),
      s = Math.sin(w0);
    const alpha = s / (2 * Math.max(0.15, q));
    const A = Math.pow(10, gainDb / 40);
    let b0, b1, b2, a0, a1, a2;
    if (type === 'lp') {
      b0 = (1 - c) / 2;
      b1 = 1 - c;
      b2 = b0;
      a0 = 1 + alpha;
      a1 = -2 * c;
      a2 = 1 - alpha;
    } else if (type === 'bp') {
      b0 = alpha;
      b1 = 0;
      b2 = -alpha;
      a0 = 1 + alpha;
      a1 = -2 * c;
      a2 = 1 - alpha;
    } else {
      b0 = 1 + alpha * A;
      b1 = -2 * c;
      b2 = 1 - alpha * A;
      a0 = 1 + alpha / A;
      a1 = -2 * c;
      a2 = 1 - alpha / A;
    }
    const nb0 = b0 / a0,
      nb1 = b1 / a0,
      nb2 = b2 / a0,
      na1 = a1 / a0,
      na2 = a2 / a0;
    let x1 = 0,
      x2 = 0,
      y1 = 0,
      y2 = 0;
    return (x) => {
      const y = nb0 * x + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      return y;
    };
  }
  buildHarmonicTable(rate, freq, maxH, ampFn, phaseFn = null) {
    const N = 2048;
    const tbl = new Float32Array(N);
    const limit = Math.min(maxH, Math.floor((rate * 0.43) / Math.max(20, freq)));
    const twoPiOverN = (Math.PI * 2) / N;
    for (let k = 1; k <= limit; k++) {
      const w = ampFn(k);
      if (Math.abs(w) < 1e-4) continue;
      const ph = phaseFn ? phaseFn(k) : (k * 0.6180339887) % (Math.PI * 2);
      const step = twoPiOverN * k;
      for (let i = 0; i < N; i++) {
        tbl[i] += w * Math.sin(step * i + ph);
      }
    }
    let pk = 0;
    for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(tbl[i]));
    if (pk > 1e-6) {
      const s = 1 / pk;
      for (let i = 0; i < N; i++) tbl[i] *= s;
    }
    return tbl;
  }
  synthOrchestra(context, rate, kind, midi, duration) {
    const freq = this.mtof(midi);
    const dt = 1 / rate;
    const N = 2048;
    const mask = N - 1;
    const readTbl = (tbl, ph01) => {
      const x = (ph01 - Math.floor(ph01)) * N;
      const i0 = x & mask;
      const f = x - i0;
      return tbl[i0] + (tbl[(i0 + 1) & mask] - tbl[i0]) * f;
    };

    // Modal complex-phasor acoustic instruments: piano, harp, acguitar, chimes
    if (kind === 'piano' || kind === 'harp' || kind === 'acguitar' || kind === 'chimes') {
      const freqs = [],
        ratios = [],
        amps = [],
        decs = [];
      if (kind === 'piano') {
        const reg = Math.max(0, Math.min(1, (midi - 36) / 48));
        const B = 0.00011 * Math.pow(1.07, midi - 36);
        const count = Math.min(14, Math.floor((rate * 0.41) / freq));
        for (let k = 1; k <= count; k++) {
          const fk = k * freq * Math.sqrt(1 + B * k * k);
          if (fk >= rate * 0.43) break;
          // Hammer contact spectral notch around k=7 + warm body rolloff
          const contact = Math.abs(Math.sin(k * Math.PI * 0.138));
          const roll = Math.pow(k, -(0.95 + reg * 0.35));
          const amp = (k === 1 ? 1.0 : roll * (0.55 + 0.55 * contact)) * (1 / (1 + 0.04 * k * reg));
          freqs.push(fk);
          amps.push(amp);
          decs.push(0.55 + reg * 0.85 + Math.pow(k, 1.18) * (0.26 + reg * 0.28));
          // Slight 2nd unison detuned string on fundamentals 1..5 for singing piano shimmer
          if (k <= 4 && k >= 1) {
            freqs.push(fk * (k % 2 ? 1.00072 : 0.99935));
            amps.push(amp * 0.58);
            decs.push(0.58 + reg * 0.85 + Math.pow(k, 1.18) * (0.28 + reg * 0.28));
          }
        }
      } else if (kind === 'harp') {
        const count = Math.min(12, Math.floor((rate * 0.42) / freq));
        for (let k = 1; k <= count; k++) {
          const fk = k * freq;
          freqs.push(fk);
          amps.push(Math.pow(k, -1.55) * (k === 1 ? 1.0 : 0.85 + 0.25 * Math.cos(k * 0.9)));
          decs.push(0.85 + Math.pow(k, 1.25) * 0.72);
        }
      } else if (kind === 'acguitar') {
        const count = Math.min(11, Math.floor((rate * 0.42) / freq));
        for (let k = 1; k <= count; k++) {
          const fk = k * freq * (1 + 0.00025 * k * k);
          freqs.push(fk);
          amps.push(Math.pow(k, -1.32) * (k === 2 ? 0.92 : 1.0) * Math.abs(Math.sin(k * Math.PI * 0.18)));
          decs.push(1.15 + Math.pow(k, 1.18) * 0.58);
        }
      } else {
        // Cathedral Tubular Chimes: classic bell/chime mode ratios with hum & strike octave
        const mRatios = [0.5, 1.0, 1.202, 1.504, 2.0, 2.495, 3.01];
        const mAmps = [0.42, 1.0, 0.48, 0.52, 0.46, 0.24, 0.16];
        const mDecs = [0.55, 0.68, 1.25, 1.05, 1.65, 2.5, 3.4];
        for (let j = 0; j < mRatios.length; j++) {
          const fk = freq * mRatios[j];
          if (fk >= rate * 0.43) continue;
          freqs.push(fk);
          amps.push(mAmps[j]);
          decs.push(mDecs[j]);
        }
      }

      const m = freqs.length;
      const re = new Float64Array(m),
        im = new Float64Array(m),
        cs = new Float64Array(m),
        sn = new Float64Array(m),
        dc = new Float64Array(m);
      for (let j = 0; j < m; j++) {
        const w = (Math.PI * 2 * freqs[j]) * dt;
        const ph = (j * 1.17) % (Math.PI * 2);
        re[j] = amps[j] * Math.cos(ph);
        im[j] = amps[j] * Math.sin(ph);
        cs[j] = Math.cos(w);
        sn[j] = Math.sin(w);
        dc[j] = Math.exp(-decs[j] * dt);
      }

      const body1 = this.makeBiquad(rate, 'pk', kind === 'piano' ? 145 : kind === 'harp' ? 165 : kind === 'acguitar' ? 115 : 220, 1.4, 4.2);
      const body2 = this.makeBiquad(rate, 'pk', kind === 'piano' ? 380 : kind === 'harp' ? 340 : kind === 'acguitar' ? 235 : 880, 1.2, 3.0);
      const warmLp = this.makeBiquad(rate, 'lp', kind === 'piano' ? 5200 : kind === 'chimes' ? 6200 : 3800, 0.72);
      let hammerLp = 0;
      const atkSec = kind === 'piano' ? 0.004 : kind === 'chimes' ? 0.003 : 0.009;

      return this.makeBuffer(context, rate, duration, (t, i) => {
        let sum = 0;
        for (let j = 0; j < m; j++) {
          const r = re[j],
            iv = im[j],
            c = cs[j],
            s = sn[j],
            d = dc[j];
          const nr = (r * c - iv * s) * d;
          const ni = (r * s + iv * c) * d;
          re[j] = nr;
          im[j] = ni;
          sum += nr;
        }
        // Soft acoustic hammer / finger-pluck transient
        const rawN = this.noise(i, midi + 71);
        hammerLp += (rawN - hammerLp) * (kind === 'piano' ? 0.09 : 0.16);
        const knock = hammerLp * Math.exp(-t * (kind === 'piano' ? 95 : 140)) * (kind === 'chimes' ? 0.45 : 0.22);
        const atk = Math.min(1, t / atkSec);
        const tailFade = Math.min(1, (duration - t) / 0.14);
        const shaped = warmLp(body2(body1(sum * 0.38 + knock)));
        return Math.tanh(shaped * 1.15) * atk * tailFade * 0.86;
      });
    }

    // Ensemble & Bowed/Wind/Choir Acoustic Instruments:
    // strings, lowStrings, spiccato, horn, trumpet, lowBrass, choir, organ, wind
    let players = 1;
    let detunes = [0];
    let onsets = [0];
    let vibRates = [5.1];
    let vibPhases = [0.2];
    let subTbl = null;

    const tblWarm = this.buildHarmonicTable(
      rate,
      freq,
      kind === 'wind' ? 4 : kind === 'choir' ? 24 : 20,
      (k) => {
        if (kind === 'wind') return k === 1 ? 1.0 : k === 2 ? 0.26 : k === 3 ? 0.09 : 0.03;
        if (kind === 'organ') {
          // Great Cathedral Organ: 8' Principal + 4' Octave + faint 2-2/3' Nazard + 2' Fifteenth
          const w = k === 1 ? 0.95 : k === 2 ? 0.72 : k === 3 ? 0.34 : k === 4 ? 0.42 : k === 6 ? 0.2 : Math.pow(k, -1.65) * 0.65;
          return w;
        }
        if (kind === 'choir') {
          // Rosenberg glottal harmonic rolloff: rich vocal harmonics for formant filtering
          return Math.pow(k, -1.08) * (1 + 0.15 * Math.cos(k * 0.45));
        }
        if (kind === 'horn' || kind === 'lowBrass') {
          return k === 1 ? 1.0 : Math.pow(k, -1.52) * (k <= 4 ? 1.15 : 0.8);
        }
        if (kind === 'trumpet') return Math.pow(k, -1.25);
        // Bowed strings Helmholtz spectrum with soft fingerboard rolloff
        return Math.pow(k, -1.24) * (1 + 0.22 * Math.cos(k * 0.65));
      }
    );

    const tblBright = this.buildHarmonicTable(
      rate,
      freq,
      kind === 'wind' ? 6 : 22,
      (k) => {
        if (kind === 'horn' || kind === 'lowBrass') return Math.pow(k, -1.22) * (k <= 6 ? 1.15 : 0.85);
        if (kind === 'trumpet') return Math.pow(k, -1.16) * (k <= 5 ? 1.12 : 0.82);
        if (kind === 'organ') return Math.pow(k, -1.28);
        return Math.pow(k, -1.06) * (1 + 0.16 * Math.cos(k * 0.5));
      }
    );

    if (kind === 'strings' || kind === 'lowStrings') {
      players = 6;
      detunes = [-11.5, -5.8, -1.9, +2.1, +6.3, +12.2];
      onsets = kind === 'strings' ? [0.025, 0.055, 0.085, 0.04, 0.105, 0.072] : [0.04, 0.08, 0.115, 0.055, 0.135, 0.09];
      vibRates = [4.75, 5.12, 5.45, 4.92, 5.68, 5.28];
      vibPhases = [0.1, 1.3, 2.7, 3.9, 5.1, 0.8];
    } else if (kind === 'spiccato') {
      players = 4;
      detunes = [-8, -2.4, +2.8, +8.5];
      onsets = [0, 0.005, 0.011, 0.003];
      vibRates = [0, 0, 0, 0];
    } else if (kind === 'horn') {
      players = 4;
      detunes = [-6.2, -1.8, +2.2, +6.8];
      onsets = [0.022, 0.045, 0.064, 0.034];
      vibRates = [4.4, 4.7, 4.9, 4.55];
      vibPhases = [0.4, 1.8, 3.2, 4.6];
    } else if (kind === 'trumpet') {
      players = 3;
      detunes = [-4.4, +0.4, +4.6];
      onsets = [0.012, 0.021, 0.016];
      vibRates = [4.95, 5.25, 5.4];
      vibPhases = [0.2, 2.5, 4.7];
    } else if (kind === 'lowBrass') {
      players = 4;
      detunes = [-7.5, -2.0, +2.4, +7.2];
      onsets = [0.024, 0.052, 0.036, 0.068];
      vibRates = [4.1, 4.35, 4.2, 4.5];
      vibPhases = [0.1, 2.1, 4.2, 5.4];
    } else if (kind === 'choir') {
      players = 7;
      detunes = [-11.5, -6.5, -2.4, 0.2, +2.6, +6.8, +11.8];
      onsets = [0.065, 0.105, 0.145, 0.085, 0.175, 0.125, 0.155];
      vibRates = [4.82, 5.15, 5.42, 4.96, 5.58, 5.26, 5.04];
      vibPhases = [0.5, 1.9, 3.3, 4.5, 5.7, 1.1, 2.6];
    } else if (kind === 'organ') {
      players = 3; // 8'+4' rank + subtle cathedral chorus rank + 16' sub-rank
      detunes = [0, +3.2, -1200]; // -1200 cents = 1 octave subbass!
      onsets = [0.008, 0.014, 0.018];
      vibRates = [4.8, 5.0, 0];
      subTbl = this.buildHarmonicTable(rate, freq * 0.5, 8, (k) => (k === 1 ? 1.0 : k === 2 ? 0.55 : k === 3 ? 0.25 : 0.08));
    }

    const pPh = new Float64Array(players);
    const pMult = detunes.map((c) => Math.pow(2, c / 1200));

    // Formants / Body acoustic EQ per instrument
    let f1, f2, f3, f4, fLp;
    if (kind === 'strings' || kind === 'spiccato') {
      f1 = this.makeBiquad(rate, 'pk', 255, 2.0, 5.5); // A0 Helmholtz cavity
      f2 = this.makeBiquad(rate, 'pk', 480, 2.2, 4.2); // Wood B1- / B1+
      f3 = this.makeBiquad(rate, 'pk', 2100, 1.5, 1.8); // Silk bridge clarity
      fLp = this.makeBiquad(rate, 'lp', kind === 'spiccato' ? 4900 : 3950, 0.72);
    } else if (kind === 'lowStrings') {
      f1 = this.makeBiquad(rate, 'pk', 112, 2.1, 6.0); // Cello A0
      f2 = this.makeBiquad(rate, 'pk', 215, 2.2, 4.5); // Cello wood belly
      f3 = this.makeBiquad(rate, 'pk', 1020, 1.6, 2.5);
      fLp = this.makeBiquad(rate, 'lp', 2850, 0.72);
    } else if (kind === 'choir') {
      const low = midi < 54,
        high = midi >= 65;
      const v1 = low ? 345 : high ? 690 : 485;
      const v2 = low ? 740 : high ? 1120 : 900;
      const v3 = low ? 2260 : high ? 2540 : 2380;
      f1 = this.makeBiquad(rate, 'bp', v1, 4.8);
      f2 = this.makeBiquad(rate, 'bp', v2, 5.8);
      f3 = this.makeBiquad(rate, 'bp', v3, 7.2);
      fLp = this.makeBiquad(rate, 'lp', 3100, 0.72);
    } else if (kind === 'horn' || kind === 'lowBrass') {
      f1 = this.makeBiquad(rate, 'pk', kind === 'horn' ? 310 : 170, 1.5, 5.2);
      f2 = this.makeBiquad(rate, 'pk', kind === 'horn' ? 740 : 410, 1.5, 3.4);
      fLp = this.makeBiquad(rate, 'lp', kind === 'horn' ? 2450 : 1900, 0.75);
    } else if (kind === 'trumpet') {
      f1 = this.makeBiquad(rate, 'pk', 560, 1.4, 4.0);
      f2 = this.makeBiquad(rate, 'pk', 1320, 1.6, 2.8);
      fLp = this.makeBiquad(rate, 'lp', 3450, 0.72);
    } else if (kind === 'organ') {
      f1 = this.makeBiquad(rate, 'pk', 240, 1.2, 3.5);
      f2 = this.makeBiquad(rate, 'pk', 1100, 1.1, 2.2);
      fLp = this.makeBiquad(rate, 'lp', 4200, 0.72);
    } else {
      // wind (Flute / Shakuhachi)
      f1 = this.makeBiquad(rate, 'pk', 680, 1.5, 3.0);
      f2 = this.makeBiquad(rate, 'pk', 1650, 1.4, 1.8);
      fLp = this.makeBiquad(rate, 'lp', 3600, 0.7);
    }

    let nLp = 0,
      nHp = 0,
      subPh = 0;

    return this.makeBuffer(context, rate, duration, (t, i) => {
      // Smooth sustained contour + natural fade before buffer edge
      let globalEnv = 1;
      if (kind === 'spiccato') {
        globalEnv = Math.min(1, t / 0.011) * Math.exp(-t * 9.2);
      } else {
        const atkT = kind === 'trumpet' ? 0.022 : kind === 'wind' ? 0.055 : kind === 'organ' ? 0.028 : kind === 'horn' ? 0.065 : kind === 'choir' ? 0.16 : 0.11;
        const atk = Math.min(1, t / atkT);
        const swell = atk * atk * (3 - 2 * atk);
        const gentleSustain = kind === 'organ' ? 1 : 0.84 + 0.16 * Math.exp(-t * 0.7);
        const endFade = Math.min(1, (duration - t) / 0.22);
        globalEnv = swell * gentleSustain * endFade;
      }

      // Brightness morph curve: brass flares up on attack/bloom, strings bite cleanly on bow start
      let flare = 0.25;
      if (kind === 'horn' || kind === 'trumpet' || kind === 'lowBrass') {
        const bloom = Math.min(1, t / (kind === 'trumpet' ? 0.08 : 0.22));
        flare = Math.min(1, bloom * (0.55 + 0.45 * Math.exp(-t * 0.65)));
      } else if (kind === 'strings' || kind === 'lowStrings' || kind === 'spiccato') {
        flare = 0.25 + 0.65 * Math.exp(-t * 5.2);
      }

      // Embouchure scoop on horn/trumpet/wind onset
      const pitchScoop =
        kind === 'wind'
          ? 1 - 0.014 * Math.exp(-t * 48)
          : kind === 'trumpet' || kind === 'horn'
            ? 1 - 0.011 * Math.exp(-t * 68)
            : 1;

      let raw = 0;
      for (let p = 0; p < players; p++) {
        const pt = Math.max(0, t - onsets[p]);
        const pEnv = onsets[p] > 0 ? Math.min(1, pt / (kind === 'choir' ? 0.14 : 0.065)) : 1;
        const vibDelay = kind === 'organ' || kind === 'spiccato' ? 0 : Math.min(1, Math.max(0, (pt - 0.16) / 0.24));
        const vibDepth = kind === 'choir' ? 0.0055 : kind === 'wind' ? 0.0062 : kind === 'trumpet' ? 0.0032 : 0.0048;
        const vib = vibDelay > 0 ? 1 + Math.sin(Math.PI * 2 * vibRates[p] * pt + vibPhases[p]) * vibDepth * vibDelay : 1;
        const f = freq * pMult[p] * pitchScoop * vib;
        pPh[p] += f * dt;
        const tbl = kind === 'organ' && p === 2 ? subTbl : tblWarm;
        const valWarm = readTbl(tbl, pPh[p]);
        const val = flare > 0.01 && !(kind === 'organ' && p === 2)
          ? valWarm * (1 - flare) + readTbl(tblBright, pPh[p]) * flare
          : valWarm;
        raw += val * pEnv;
      }
      raw /= players;

      // Contrabass sub-octave foundation under Cello lowStrings (below D3)
      if (kind === 'lowStrings' && midi < 50) {
        subPh += freq * 0.5 * dt;
        raw = raw * 0.72 + readTbl(tblWarm, subPh) * 0.42;
      }

      // Acoustic attack noise: bow rosin, breath chiff, lip air, pipe chiff
      const nVal = this.noise(i, midi + 19);
      nLp += (nVal - nLp) * (kind === 'wind' ? 0.22 : 0.36);
      nHp += (nLp - nHp) * 0.08;
      const bpNoise = nLp - nHp;
      let exc = 0;
      if (kind === 'wind') exc = bpNoise * (0.28 * Math.exp(-t * 16) + 0.085);
      else if (kind === 'choir') exc = bpNoise * (0.14 * Math.exp(-t * 8) + 0.032);
      else if (kind === 'organ') exc = bpNoise * 0.16 * Math.exp(-t * 48);
      else if (kind === 'strings' || kind === 'lowStrings' || kind === 'spiccato') {
        exc = bpNoise * 0.14 * Math.exp(-t * (kind === 'spiccato' ? 65 : 18));
      } else {
        exc = bpNoise * 0.11 * Math.exp(-t * 45);
      }

      const mix = raw + exc;
      let out;
      if (kind === 'choir') {
        // Sum 3 parallel vocal tract formant bandpass resonators!
        out = f1(mix) * 1.45 + f2(mix) * 0.85 + f3(mix) * 0.35;
        out = fLp(out);
      } else if (kind === 'horn' || kind === 'lowBrass' || kind === 'trumpet' || kind === 'wind') {
        out = fLp(f2(f1(mix)));
        if (kind === 'lowBrass') out = Math.tanh(out * 1.35) * 0.88;
      } else if (kind === 'organ') {
        // Gentle cathedral tremulant
        const trem = 1 + 0.015 * Math.sin(Math.PI * 2 * 4.8 * t);
        out = fLp(f2(f1(mix))) * trem;
      } else {
        out = fLp(f3(f2(f1(mix))));
      }
      return Math.tanh(out * 1.08) * globalEnv * 0.88;
    });
  }
  synthOrchPerc(context, rate, kind, midi = 42) {
    const dt = 1 / rate;
    if (kind === 'timpani') {
      const f0 = this.mtof(midi);
      // Tuned copper kettle drum circular membrane modes (normalized so fundamental + fifth sing clearly)
      const modes = [1.0, 1.504, 1.985, 2.29, 2.66];
      const weights = [1.0, 0.52, 0.24, 0.14, 0.08];
      const decs = [1.85, 3.2, 5.4, 7.6, 9.8];
      const re = new Float64Array(modes.length),
        im = new Float64Array(modes.length),
        cs = new Float64Array(modes.length),
        sn = new Float64Array(modes.length),
        dc = new Float64Array(modes.length);
      for (let j = 0; j < modes.length; j++) {
        const w = Math.PI * 2 * (f0 * modes[j]) * dt;
        re[j] = weights[j];
        cs[j] = Math.cos(w);
        sn[j] = Math.sin(w);
        dc[j] = Math.exp(-decs[j] * dt);
      }
      const lp = this.makeBiquad(rate, 'lp', 650, 0.85);
      let malletP = 0;
      return this.makeBuffer(context, rate, 1.9, (t, i) => {
        let sum = 0;
        for (let j = 0; j < modes.length; j++) {
          const nr = (re[j] * cs[j] - im[j] * sn[j]) * dc[j];
          const ni = (re[j] * sn[j] + im[j] * cs[j]) * dc[j];
          re[j] = nr;
          im[j] = ni;
          sum += nr;
        }
        malletP += Math.PI * 2 * (f0 * (1 + 1.1 * Math.exp(-t * 48))) * dt;
        const feltThump = Math.sin(malletP) * Math.exp(-t * 28) * 0.45;
        const skinNoise = this.noise(i, midi + 31) * Math.exp(-t * 55) * 0.22;
        const atk = Math.min(1, t / 0.008);
        return Math.tanh(lp(sum * 0.62 + feltThump + skinNoise) * 1.45) * atk * 0.9;
      });
    }
    if (kind === 'grancassa' || kind === 'taiko') {
      const isTaiko = kind === 'taiko';
      const dur = isTaiko ? 1.15 : 1.75;
      const baseHz = isTaiko ? 58 : 40;
      const pitchSweep = isTaiko ? 125 : 88;
      let p1 = 0,
        p2 = 0,
        lp = 0;
      return this.makeBuffer(context, rate, dur, (t, i) => {
        const f = baseHz + pitchSweep * Math.exp(-t * (isTaiko ? 32 : 22));
        p1 += Math.PI * 2 * f * dt;
        p2 += Math.PI * 2 * (f * 1.54) * dt;
        const skin = (Math.sin(p1) * 0.85 + Math.sin(p2) * 0.25) * Math.exp(-t * (isTaiko ? 4.4 : 2.9));
        const raw = this.noise(i, isTaiko ? 83 : 67);
        lp += (raw - lp) * (isTaiko ? 0.14 : 0.08);
        const beater = lp * Math.exp(-t * 36) * 0.65;
        const hall = Math.sin(p1 * 0.5) * Math.exp(-t * 2.1) * 0.28;
        const atk = Math.min(1, t / 0.006);
        return Math.tanh((skin + beater + hall) * 1.45) * atk * 0.92;
      });
    }
    if (kind === 'orchsnare' || kind === 'orchsnare_soft') {
      const soft = kind === 'orchsnare_soft';
      let p1 = 0,
        p2 = 0,
        bp = this.makeBiquad(rate, 'bp', 2400, 0.9);
      return this.makeBuffer(context, rate, soft ? 0.34 : 0.52, (t, i) => {
        p1 += Math.PI * 2 * (175 + 75 * Math.exp(-t * 45)) * dt;
        p2 += Math.PI * 2 * (285 + 95 * Math.exp(-t * 48)) * dt;
        const shell = (Math.sin(p1) * 0.6 + Math.sin(p2) * 0.35) * Math.exp(-t * 22) * (soft ? 0.28 : 0.42);
        const wires = bp(this.noise(i, soft ? 109 : 103)) * (0.7 * Math.exp(-t * (soft ? 19 : 13)) + 0.25 * Math.exp(-t * 6.5));
        const atk = Math.min(1, t / 0.002);
        return Math.tanh((shell + wires * (soft ? 0.72 : 1.05)) * 1.38) * atk * (soft ? 0.68 : 0.86);
      });
    }
    // Piatti (Bronze Clash Cymbals) or Suspended Cymbal Swell
    const isSwell = kind === 'cymbal_swell';
    const dur = isSwell ? 1.55 : 2.15;
    const count = 20;
    const re = new Float64Array(count),
      im = new Float64Array(count),
      cs = new Float64Array(count),
      sn = new Float64Array(count),
      dc = new Float64Array(count);
    for (let m = 0; m < count; m++) {
      const fm = 390 * Math.pow(1.168, m) * (1 + ((m * 37) % 11) * 0.007);
      if (fm >= rate * 0.44) break;
      const w = Math.PI * 2 * fm * dt;
      re[m] = 1 / (1 + m * 0.14);
      cs[m] = Math.cos(w);
      sn[m] = Math.sin(w);
      dc[m] = Math.exp(-(2.4 + m * 0.28) * dt);
    }
    const hp = this.makeBiquad(rate, 'bp', 4400, 0.55);
    let lpS = 0;
    return this.makeBuffer(context, rate, dur, (t, i) => {
      let bronze = 0;
      for (let m = 0; m < count; m++) {
        if (!cs[m]) continue;
        const nr = (re[m] * cs[m] - im[m] * sn[m]) * dc[m];
        const ni = (re[m] * sn[m] + im[m] * cs[m]) * dc[m];
        re[m] = nr;
        im[m] = ni;
        bronze += nr;
      }
      const nVal = this.noise(i, isSwell ? 131 : 127);
      lpS += (nVal - lpS) * 0.55;
      const air = hp(lpS);
      if (isSwell) {
        const p = t / dur;
        const env = p < 0.88 ? Math.pow(p / 0.88, 2.3) : Math.exp(-(p - 0.88) * 28);
        return Math.tanh((air * 0.95 + bronze * 0.12) * env * 1.5) * 0.82;
      }
      const env = Math.min(1, t / 0.004) * (0.68 * Math.exp(-t * 2.4) + 0.32 * Math.exp(-t * 1.25));
      return Math.tanh((bronze * 0.14 + air * 0.72 * Math.exp(-t * 2.1)) * 1.32) * env * 0.85;
    });
  }
  synthImpact(context, rate, kind, variant = 0) {
    // v3.51.0 Two-Path Gut-Punching Impact Engine ("重厚で腹に響く"):
    // Separates clean, undistorted chest/gut pressure waves from saturated mid-body crunch so sub/low-end never intermodulates!
    const dt = 1 / rate;
    const vScale = 1 + variant * 0.045;
    if (kind === 'punch') {
      // Heavy leather-glove & rib-cage wallop (86-235 Hz meaty chest core cleanly above 38 Hz impactBody + warm knuckle thud)
      let pBody = 0,
        pMeat = 0,
        pSnap = 0,
        lp = 0,
        lp2 = 0;
      const buf = this.makeBuffer(context, rate, 0.48, (t, i) => {
        // 1. Clean chest-cavity pressure thump (235 -> 86 Hz, phase-clean above 38 Hz impactBody)
        const fBody = (86 + 149 * Math.exp(-t * 30)) * vScale;
        pBody += Math.PI * 2 * fBody * dt;
        const chest = (Math.sin(pBody) + 0.45 * Math.sin(pBody * 1.98)) * Math.exp(-t * 8.4);

        // 2. Dense muscular low-mid meat impact (440 -> 148 Hz)
        const fMeat = (148 + 292 * Math.exp(-t * 52)) * vScale;
        pMeat += Math.PI * 2 * fMeat * dt;
        const meat = Math.sin(pMeat + Math.sin(pMeat * 1.5) * 0.75) * Math.exp(-t * 17.5);

        // 3. Controlled leather-knuckle snap (1850 -> 240 Hz, non-piercing)
        const fSnap = (240 + 1620 * Math.exp(-t * 165)) * vScale;
        pSnap += Math.PI * 2 * fSnap * dt;
        const snap = Math.sin(pSnap + Math.sin(pSnap * 1.8) * 0.65) * Math.exp(-t * 95) * 0.62;

        // 4. Warm leather/cloth impact transient noise
        const raw = this.noise(i, 41 + variant * 9);
        lp += (raw - lp) * 0.34;
        lp2 += (lp - lp2) * 0.08;
        const thwack = (lp - lp2) * (Math.exp(-t * 72) * 1.15 + (t > 0.008 ? Math.exp(-(t - 0.008) * 26) * 0.55 : 0));

        const midCrunch = Math.tanh((meat * 1.18 + snap + thwack * 1.05) * 1.75);
        return Math.tanh(chest * 1.18 + midCrunch * 0.78) * 0.94;
      });
      return this.resonateBuffer(buf, [[0.034, 0.26], [0.078, 0.15], [0.136, 0.08]], 0.36);
    }
    if (kind === 'heavy') {
      // Cannonball diaphragm-crushing blow: massive 74-240 Hz gut piston (cleanly above 30 Hz impactCrush) + heavy rib crunch + dark shockwave!
      let pGut = 0,
        pRib = 0,
        pSnap = 0,
        ic1 = 0,
        ic2 = 0;
      const buf = this.makeBuffer(context, rate, 0.78, (t, i) => {
        // 1. Pure cannonball gut-piston (245 -> 74 Hz, long muscular chest decay)
        const fGut = (74 + 171 * Math.exp(-t * 23)) * vScale;
        pGut += Math.PI * 2 * fGut * dt;
        const gut = (Math.sin(pGut) + 0.52 * Math.sin(pGut * 2.0) * Math.exp(-t * 9.5)) * Math.exp(-t * 5.2);

        // 2. Heavy bone & armor crunch (390 -> 112 Hz + secondary 12ms hitstop slam!)
        const fRib = (112 + 278 * Math.exp(-t * 34)) * vScale;
        pRib += Math.PI * 2 * fRib * dt;
        const ribEnv = Math.exp(-t * 8.2) + (t > 0.012 ? Math.exp(-(t - 0.012) * 11.5) * 0.68 : 0);
        const rib = Math.sin(pRib + Math.sin(pRib * 1.65) * 1.15) * ribEnv;

        // 3. Controlled heavy leather/fist crack (2100 -> 195 Hz, weighty not shrill)
        const fSnap = (195 + 1950 * Math.exp(-t * 150)) * vScale;
        pSnap += Math.PI * 2 * fSnap * dt;
        const crack = Math.sin(pSnap + Math.sin(pSnap * 1.7) * 0.85) *
          (Math.exp(-t * 80) * 0.72 + (t > 0.012 ? Math.exp(-(t - 0.012) * 58) * 0.54 : 0));

        // 4. Deep air-displacement shockwave blast (2200 -> 240 Hz dark SVF)
        const raw = this.noise(i, 59 + variant * 13);
        const cutoff = Math.max(230, Math.min(rate * 0.42, 2200 * Math.exp(-t * 18) + 240));
        const g = Math.tan((Math.PI * cutoff) / rate);
        const k = 0.52;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        const a3 = g * a2;
        const v3 = raw - ic2;
        const v1 = a1 * ic1 + a2 * v3;
        const v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2 * v1 - ic1;
        ic2 = 2 * v2 - ic2;
        const shockEnv = Math.exp(-t * 26) * 1.15 + (t > 0.014 ? Math.exp(-(t - 0.014) * 11.5) * 0.95 : 0);
        const shock = (v2 * 1.05 + v1 * 0.65) * shockEnv;

        const midPower = Math.tanh((rib * 1.08 + shock * 0.95 + crack) * 1.82);
        return Math.tanh(gut * 1.26 + midPower * 0.82) * 0.95;
      });
      return this.resonateBuffer(buf, [[0.040, 0.30], [0.092, 0.20], [0.158, 0.11]], 0.34);
    }
    if (kind === 'slash') {
      // Heavy broadsword / blade meat-cleave: deep 210->56 Hz air-splitting thud + weighty forged-steel body (zero tinny 6kHz hiss!)
      let pBody = 0,
        pEdge = 0,
        ic1 = 0,
        ic2 = 0;
      const bladeModes = [520, 840, 1280, 1840, 2560, 3420].map((f) => f * vScale);
      const buf = this.makeBuffer(context, rate, 0.58, (t, i) => {
        const fBody = (56 + 185 * Math.exp(-t * 25)) * vScale;
        pBody += Math.PI * 2 * fBody * dt;
        const cleave = (Math.sin(pBody) + 0.48 * Math.sin(pBody * 1.98) + 0.35 * Math.sin(pBody * 0.5)) * Math.exp(-t * 7.5);

        const fEdge = (2850 * Math.exp(-t * 95) + 680) * vScale;
        pEdge += Math.PI * 2 * fEdge * dt;
        const bite = Math.sin(pEdge + Math.sin(pEdge * 1.6) * 0.8) * Math.exp(-t * 34) * 0.62;

        const raw = this.noise(i, 77 + variant * 17);
        const cutoff = Math.max(360, Math.min(rate * 0.43, 3200 * Math.exp(-t * 16) + 380));
        const g = Math.tan((Math.PI * cutoff) / rate);
        const k = 0.48;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        const a3 = g * a2;
        const v3 = raw - ic2;
        const v1 = a1 * ic1 + a2 * v3;
        const v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2 * v1 - ic1;
        ic2 = 2 * v2 - ic2;
        const swish = (v1 * 0.92 + v2 * 0.78) * (Math.exp(-t * 13) * 1.15 + (t > 0.009 ? Math.exp(-(t - 0.009) * 19) * 0.68 : 0));

        let steel = 0;
        const glide = 1 + 0.05 * Math.exp(-t * 24);
        for (let m = 0; m < bladeModes.length; m++) {
          steel += Math.sin(Math.PI * 2 * bladeModes[m] * glide * t) * Math.exp(-t * (8.8 + m * 2.8)) * (0.28 / (1 + m * 0.22));
        }

        const midSteel = Math.tanh((swish * 0.95 + steel * 1.18 + bite) * 1.72);
        return Math.tanh(cleave * 1.24 + midSteel * 0.80) * 0.95;
      });
      return this.resonateBuffer(buf, [[0.036, 0.26], [0.084, 0.16], [0.144, 0.09]], 0.46);
    }
    if (kind === 'metal') {
      // Cast-iron girder & heavy steel pipe wallop: massive 46-195 Hz iron thud + thick low-mid steel bar resonance!
      let pKnock = 0,
        pSub = 0,
        pClank = 0,
        ic1 = 0,
        ic2 = 0;
      const modes = [188, 296, 448, 685, 1040, 1560, 2280].map((f) => f * vScale);
      const weights = [0.46, 0.40, 0.34, 0.28, 0.22, 0.15, 0.10];
      const buf = this.makeBuffer(context, rate, 0.66, (t, i) => {
        const fKnock = (68 + 195 * Math.exp(-t * 32)) * vScale;
        const fSub = (44 + 88 * Math.exp(-t * 20)) * vScale;
        const fClank = (2400 * Math.exp(-t * 155) + 520) * vScale;
        pKnock += Math.PI * 2 * fKnock * dt;
        pSub += Math.PI * 2 * fSub * dt;
        pClank += Math.PI * 2 * fClank * dt;
        const ironMass = (Math.sin(pKnock) * 0.95 + Math.sin(pSub) * 0.92) * Math.exp(-t * 8.2);
        const clank = Math.sin(pClank + Math.sin(pClank * 1.52) * 0.6) * Math.exp(-t * 44) * 0.56;

        const raw = this.noise(i, 91 + variant * 17);
        const cutoff = Math.max(420, Math.min(rate * 0.44, 2900 * Math.exp(-t * 22) + 520));
        const g = Math.tan((Math.PI * cutoff) / rate);
        const k = 0.48;
        const a1 = 1 / (1 + g * (g + k));
        const a2 = g * a1;
        const a3 = g * a2;
        const v3 = raw - ic2;
        const v1 = a1 * ic1 + a2 * v3;
        const v2 = ic2 + a2 * ic1 + a3 * v3;
        ic1 = 2 * v1 - ic1;
        ic2 = 2 * v2 - ic2;
        const strikeBurst = (v1 * 0.85 + v2 * 0.72) * (Math.exp(-t * 40) * 1.1 + (t > 0.009 ? Math.exp(-(t - 0.009) * 24) * 0.65 : 0));
        const fmMod = (Math.sin(Math.PI * 2 * 640 * vScale * t) * 1.25 + raw * 0.45) * Math.exp(-t * 24);

        let clang = 0;
        for (let m = 0; m < modes.length; m++) {
          clang += Math.sin(Math.PI * 2 * modes[m] * t + fmMod * (0.38 + m * 0.08)) * Math.exp(-t * (6.2 + m * 2.2)) * weights[m];
        }
        const midClang = Math.tanh((clang * 1.28 + strikeBurst * 0.9 + clank) * 1.72);
        return Math.tanh(ironMass * 1.18 + midClang * 0.82) * 0.94;
      });
      return this.resonateBuffer(buf, [[0.042, 0.28], [0.096, 0.18], [0.162, 0.10]], 0.48);
    }
    // Heavy cargo crate / thick oak barrel smash: deep 46-175 Hz hollow bass boom + weighty timber fracture!
    let pBox1 = 0,
      pBox2 = 0,
      ic1 = 0,
      ic2 = 0;
    const buf = this.makeBuffer(context, rate, 0.58, (t, i) => {
      const f1 = (46 + 168 * Math.exp(-t * 30)) * vScale;
      const f2 = (108 + 215 * Math.exp(-t * 38)) * vScale;
      pBox1 += Math.PI * 2 * f1 * dt;
      pBox2 += Math.PI * 2 * f2 * dt;
      const boxBoom = (Math.sin(pBox1) * 1.15 + Math.sin(pBox2) * 0.72) * Math.exp(-t * 9.2);

      const raw = this.noise(i, 113 + variant * 19);
      const cutoff = (1150 + 1850 * Math.exp(-t * 22)) * vScale;
      const g = Math.tan((Math.PI * Math.min(rate * 0.44, cutoff)) / rate);
      const k = 0.52;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      const v3 = raw - ic2;
      const v1 = a1 * ic1 + a2 * v3;
      const v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1;
      ic2 = 2 * v2 - ic2;

      const cracks =
        Math.exp(-t * 58) * 1.24 +
        (t > 0.011 ? Math.exp(-(t - 0.011) * 66) * 1.02 : 0) +
        (t > 0.026 ? Math.exp(-(t - 0.026) * 72) * 0.84 : 0) +
        (t > 0.045 ? Math.exp(-(t - 0.045) * 78) * 0.62 : 0) +
        (t > 0.068 ? Math.exp(-(t - 0.068) * 86) * 0.44 : 0);

      const plankModes =
        (Math.sin(Math.PI * 2 * 285 * vScale * t + raw * 0.9) * 0.55 +
          Math.sin(Math.PI * 2 * 620 * vScale * t + raw * 0.7) * 0.36) *
        Math.exp(-t * 20);

      const midWood = Math.tanh(((v2 * 0.95 + v1 * 0.72) * cracks * 1.32 + plankModes) * 1.75);
      return Math.tanh(boxBoom * 1.16 + midWood * 0.82) * 0.94;
    });
    return this.resonateBuffer(buf, [[0.036, 0.26], [0.082, 0.16]], 0.40);
  }
  synthWhoosh(context, rate, seconds, startFreq, endFreq, seed) {
    // v3.51.0 Heavy muscular limb/weapon air-displacement pressure wave
    let ic1 = 0,
      ic2 = 0,
      pSub = 0,
      pBody = 0;
    const dt = 1 / rate;
    const peakFreq = Math.min(rate * 0.40, startFreq * 1.05);
    const lowEnd = Math.max(75, endFreq * 0.78);
    const buf = this.makeBuffer(context, rate, seconds + 0.07, (t, i) => {
      const p = Math.min(1, t / seconds);
      const env = t < seconds ? Math.sin(Math.PI * Math.pow(p, 0.52)) * Math.exp(-p * 0.72) : 0;
      const arch = Math.sin(Math.PI * Math.pow(p, 0.48));
      const cutoff = Math.max(95, Math.min(rate * 0.40, lowEnd + (peakFreq - lowEnd) * arch));
      const raw = this.noise(i, seed);
      const g = Math.tan((Math.PI * cutoff) / rate);
      const k = 0.52;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      const v3 = raw - ic2;
      const v1 = a1 * ic1 + a2 * v3;
      const v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1;
      ic2 = 2 * v2 - ic2;
      const subFreq = Math.max(44, lowEnd * 0.52 + (startFreq * 0.14 - lowEnd * 0.52) * p);
      pSub += Math.PI * 2 * subFreq * dt;
      pBody += Math.PI * 2 * (subFreq * 1.85) * dt;
      const airMass = Math.sin(pSub) * 0.85 + Math.sin(pBody) * 0.36 * arch;
      return Math.tanh((v2 * 1.18 + v1 * 0.74 + airMass) * env * 1.85) * 0.92;
    });
    return this.resonateBuffer(buf, [[0.030, 0.20], [0.068, 0.10]], 0.38);
  }
  synthCatch(context, rate) {
    // v3.51.0 Heavy body-check collar grapple: deep 44-185 Hz chest collision + thick jacket/armor thud!
    let p1 = 0,
      p2 = 0,
      lp = 0,
      lp2 = 0;
    const dt = 1 / rate;
    const buf = this.makeBuffer(context, rate, 0.42, (t, i) => {
      const f1 = 44 + 175 * Math.exp(-t * 30);
      const f2 = 128 + 560 * Math.exp(-t * 95);
      p1 += Math.PI * 2 * f1 * dt;
      p2 += Math.PI * 2 * f2 * dt;
      const bodyCheck = (Math.sin(p1) + 0.46 * Math.sin(p1 * 2)) * Math.exp(-t * 8.2);
      const leatherLock = Math.sin(p2 + Math.sin(p2 * 1.5) * 0.6) * Math.exp(-t * 48) * 0.68;
      const raw = this.noise(i, 79);
      lp += (raw - lp) * 0.32;
      lp2 += (lp - lp2) * 0.08;
      const cloth = (lp - lp2) * (Math.exp(-t * 38) * 1.12 + (t > 0.016 ? Math.exp(-(t - 0.016) * 24) * 0.86 : 0));
      const follow = t > 0.014 ? Math.sin(Math.PI * 2 * 145 * (t - 0.014)) * Math.exp(-(t - 0.014) * 22) * 0.58 : 0;
      return Math.tanh(bodyCheck * 1.24 + Math.tanh((leatherLock + cloth + follow) * 1.65) * 0.78) * 0.94;
    });
    return this.resonateBuffer(buf, [[0.032, 0.24], [0.072, 0.12]], 0.38);
  }
  synthLanding(context, rate) {
    // v3.51.0 Tectonic concrete crater slam: 28Hz seismic drop + 42Hz secondary floor wave + deep rubble boom!
    let p1 = 0,
      p2 = 0,
      pCrunch = 0,
      lp = 0,
      lp2 = 0;
    const dt = 1 / rate;
    const buf = this.makeBuffer(context, rate, 0.94, (t, i) => {
      const f1 = 28 + 158 * Math.exp(-t * 21);
      const fCrunch = 96 + 980 * Math.exp(-t * 95);
      p1 += Math.PI * 2 * f1 * dt;
      pCrunch += Math.PI * 2 * fCrunch * dt;
      const quake = (Math.sin(p1) + 0.54 * Math.sin(p1 * 2.0)) * Math.exp(-t * 3.8);
      const concreteCrack = Math.sin(pCrunch + Math.sin(pCrunch * 1.65) * 0.8) * Math.exp(-t * 42) * 0.74;
      let aftershock = 0;
      if (t >= 0.018) {
        const ts = t - 0.018;
        const f2 = 41 + 128 * Math.exp(-ts * 22);
        p2 += Math.PI * 2 * f2 * dt;
        aftershock = (Math.sin(p2) + 0.40 * Math.sin(p2 * 2)) * Math.exp(-ts * 4.8) * 0.96;
      }
      const raw = this.noise(i, 95);
      lp += (raw - lp) * 0.20;
      lp2 += (lp - lp2) * 0.09;
      const rubble =
        (lp2 * 1.75 + lp * 0.68) *
        (Math.exp(-t * 11) * 1.08 + (t >= 0.018 ? Math.exp(-(t - 0.018) * 6.8) * 0.92 : 0));
      return Math.tanh((quake * 1.22 + aftershock * 0.92) + Math.tanh((concreteCrack + rubble) * 1.68) * 0.78) * 0.95;
    });
    return this.resonateBuffer(buf, [[0.046, 0.32], [0.106, 0.22], [0.184, 0.12]], 0.30);
  }
  synthEnergy(context, rate) {
    // v3.51.0 Deep sub-charged shockwave detonation: 30Hz bass drop + low-brass/power-fifth roar!
    let pSub = 0,
      pPunch = 0,
      ic1 = 0,
      ic2 = 0;
    const dt = 1 / rate;
    const powerFreqs = [73.42, 110.0, 146.83, 220.0, 293.66, 440.0];
    const buf = this.makeBuffer(context, rate, 0.76, (t, i) => {
      const fSub = 30 + 165 * Math.exp(-t * 18);
      const fPunch = 110 + 1250 * Math.exp(-t * 110);
      pSub += Math.PI * 2 * fSub * dt;
      pPunch += Math.PI * 2 * fPunch * dt;
      const sub = (Math.sin(pSub) + 0.48 * Math.sin(pSub * 2)) * Math.exp(-t * 3.9);
      const punch = Math.sin(pPunch + Math.sin(pPunch * 1.6) * 0.7) * Math.exp(-t * 52) * 0.65;
      const raw = this.noise(i, 97);
      const cutoff = Math.min(rate * 0.40, 220 + 2100 * Math.sin(Math.PI * Math.pow(Math.min(1, t / 0.62), 0.50)));
      const g = Math.tan((Math.PI * cutoff) / rate);
      const k = 0.48;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      const v3 = raw - ic2;
      const v1 = a1 * ic1 + a2 * v3;
      const v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1;
      ic2 = 2 * v2 - ic2;
      const blast = (v2 * 1.05 + v1 * 0.72) * Math.min(1, t / 0.008) * Math.exp(-t * 3.4);
      const glide = 1 + 0.10 * (1 - Math.exp(-t * 12));
      let chord = 0;
      for (let c = 0; c < powerFreqs.length; c++) {
        chord += Math.sin(Math.PI * 2 * powerFreqs[c] * glide * t) * Math.exp(-t * (3.6 + c * 0.9)) * (0.28 / (1 + c * 0.22));
      }
      return Math.tanh(sub * 1.24 + Math.tanh((punch + blast + chord) * 1.65) * 0.78) * 0.94;
    });
    return this.resonateBuffer(buf, [[0.044, 0.28], [0.102, 0.18], [0.174, 0.10]], 0.42);
  }
  synthReverse(context, rate) {
    // v3.51.0 Deep vacuum sub-suction swell snapping into heavy pressure release!
    let ic1 = 0,
      ic2 = 0,
      pSub = 0;
    const dt = 1 / rate;
    const baseFreqs = [65.41, 98.0, 130.81, 196.0, 261.63, 392.0];
    const buf = this.makeBuffer(context, rate, 0.52, (t, i) => {
      const p = t / 0.52;
      const swell = p < 0.86 ? Math.pow(p / 0.86, 1.85) : Math.exp(-(p - 0.86) * 24);
      const sweep = 1 + 0.36 * p * p;
      pSub += Math.PI * 2 * (34 + 78 * p * p) * dt;
      const subSwell = (Math.sin(pSub) + 0.35 * Math.sin(pSub * 2)) * swell * 1.08;
      const raw = this.noise(i, 101);
      const cutoff = Math.min(rate * 0.42, 180 + 2200 * p * p);
      const g = Math.tan((Math.PI * cutoff) / rate);
      const k = 0.50;
      const a1 = 1 / (1 + g * (g + k));
      const a2 = g * a1;
      const a3 = g * a2;
      const v3 = raw - ic2;
      const v1 = a1 * ic1 + a2 * v3;
      const v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1;
      ic2 = 2 * v2 - ic2;
      let chord = 0;
      for (let c = 0; c < baseFreqs.length; c++) {
        chord += Math.sin(Math.PI * 2 * baseFreqs[c] * sweep * t) * (0.26 / (1 + c * 0.20));
      }
      const thumpSnap =
        p >= 0.83 && p < 0.97
          ? (Math.sin(Math.PI * 2 * 180 * t) * 0.85 + Math.sin(Math.PI * 2 * 540 * t) * 0.42 + v2 * 0.45) *
            Math.exp(-(p - 0.83) * 34)
          : 0;
      return Math.tanh((subSwell + (v2 * 0.90 + v1 * 0.55 + chord * 0.92) * swell + thumpSnap) * 1.72) * 0.93;
    });
    return this.resonateBuffer(buf, [[0.036, 0.24], [0.082, 0.13]], 0.44);
  }
  buildBank(context = this.ctx, deferred = false) {
    const rate = 24000;
    const fromCacheOrBuild = (cacheKey, builder) => {
      let cached = PCM_CACHE.get(cacheKey);
      if (!cached) {
        const built = builder();
        const raw = new Float32Array(built.length);
        raw.set(built.getChannelData(0));
        cached = { length: built.length, sampleRate: built.sampleRate, data: raw };
        PCM_CACHE.set(cacheKey, cached);
        return built;
      }
      const buf = context.createBuffer(1, cached.length, cached.sampleRate);
      buf.copyToChannel(cached.data, 0);
      return buf;
    };
    const addBank = (key, builder) =>
      this.jobs.push(() => {
        this.bank.set(key, fromCacheOrBuild('bank:' + key, builder));
        this.bankOwner.set(key, context);
      });
    const addNote = (key, builder) =>
      this.jobs.push(() => {
        this.noteBank.set(key, fromCacheOrBuild('note:' + key, builder));
        this.noteBankOwner.set(key, context);
      });

    // Preserve all 42 legacy bank keys intact for UI & Foley/SFX compatibility
    for (const d of ['kick', 'snare', 'hat', 'openhat', 'clap', 'tom', 'crash']) {
      addBank(d, () => this.synthDrum(context, rate, d));
    }
    addBank('bass', () => this.synthInstrument(context, rate, 'bass', 36, 0.56));
    addBank('guitar', () => this.synthInstrument(context, rate, 'guitar', 60, 0.68));
    addBank('keys', () => this.synthOrchestra(context, rate, 'piano', 60, 1.2));
    addBank('pad', () => this.synthOrchestra(context, rate, 'strings', 60, 1.4));
    addBank('lead', () => this.synthInstrument(context, rate, 'lead', 60, 0.62));
    addBank('bell', () => this.synthInstrument(context, rate, 'bell', 72, 0.64));
    addBank('brass', () => this.synthOrchestra(context, rate, 'horn', 60, 1.4));

    const bassPitches = [28, 31, 34, 37, 40, 43, 46, 49, 52, 55];
    for (const midi of bassPitches) {
      addNote(`bass:${midi}`, () => this.synthInstrument(context, rate, 'bass', midi, 0.56));
    }
    const guitarPitches = [43, 47, 51, 55, 59, 63, 67, 71];
    for (const midi of guitarPitches) {
      addNote(`guitar:${midi}`, () => this.synthInstrument(context, rate, 'guitar', midi, 0.66));
    }
    const leadPitches = [52, 56, 60, 64, 68, 72, 76, 80, 84];
    for (const midi of leadPitches) {
      addNote(`lead:${midi}`, () => this.synthInstrument(context, rate, 'lead', midi, 0.64));
    }
    for (const kind of ['keys', 'bell']) {
      for (const midi of [48, 54, 60, 66, 72, 78, 84]) {
        addNote(`${kind}:${midi}`, () => this.synthInstrument(context, rate, kind, midi, 0.6));
      }
    }

    // Live Acoustic Symphony Orchestra & Cathedral Note Banks
    const orchSpecs = {
      strings: { pitches: [48, 53, 58, 63, 68, 73, 78, 83, 88], dur: 2.3 },
      lowStrings: { pitches: [30, 35, 40, 45, 50, 55, 60], dur: 2.4 },
      spiccato: { pitches: [45, 51, 57, 63, 69, 75], dur: 0.42 },
      horn: { pitches: [42, 47, 52, 57, 62, 67, 72], dur: 2.3 },
      trumpet: { pitches: [54, 59, 64, 69, 74, 79, 84], dur: 2.0 },
      lowBrass: { pitches: [28, 33, 38, 43, 48, 53], dur: 2.2 },
      piano: { pitches: [32, 37, 42, 47, 52, 57, 62, 67, 72, 77, 82, 87], dur: 2.3 },
      harp: { pitches: [42, 48, 54, 60, 66, 72, 78, 84], dur: 2.1 },
      choir: { pitches: [42, 47, 52, 57, 62, 67, 72, 77], dur: 2.4 },
      organ: { pitches: [30, 36, 42, 48, 54, 60, 66, 72, 78], dur: 2.4 },
      wind: { pitches: [57, 62, 67, 72, 77, 82], dur: 2.0 },
      acguitar: { pitches: [40, 45, 50, 55, 60, 65, 70, 75], dur: 1.85 },
      chimes: { pitches: [56, 60, 64, 68, 72, 76], dur: 2.3 }
    };
    this.orchPitchLists = {
      bass: bassPitches,
      guitar: guitarPitches,
      lead: leadPitches
    };
    for (const [kind, spec] of Object.entries(orchSpecs)) {
      this.orchPitchLists[kind] = spec.pitches;
      for (const midi of spec.pitches) {
        addNote(`${kind}:${midi}`, () => this.synthOrchestra(context, rate, kind, midi, spec.dur));
      }
    }
    this.orchPitchLists.timpani = [36, 39, 42, 45, 48, 51, 54];
    for (const midi of this.orchPitchLists.timpani) {
      addNote(`timpani:${midi}`, () => this.synthOrchPerc(context, rate, 'timpani', midi));
    }
    for (const perc of ['grancassa', 'orchsnare', 'orchsnare_soft', 'piatti', 'cymbal_swell', 'taiko']) {
      addNote(`orch:${perc}`, () => this.synthOrchPerc(context, rate, perc));
    }

    for (let variant = 0; variant < 3; variant++) {
      addBank('punch' + variant, () => this.synthImpact(context, rate, 'punch', variant));
      addBank('heavy' + variant, () => this.synthImpact(context, rate, 'heavy', variant));
      addBank('slash' + variant, () => this.synthImpact(context, rate, 'slash', variant));
      addBank('wood' + variant, () => this.synthImpact(context, rate, 'wood', variant));
      addBank('metal' + variant, () => this.synthImpact(context, rate, 'metal', variant));
    }
    addBank('swing', () => this.synthWhoosh(context, rate, 0.26, 980, 135, 19));
    addBank('swingHeavy', () => this.synthWhoosh(context, rate, 0.38, 720, 92, 43));
    addBank('catch', () => this.synthCatch(context, rate));
    addBank('landing', () => this.synthLanding(context, rate));
    addBank('energy', () => this.synthEnergy(context, rate));
    addBank('reverse', () => this.synthReverse(context, rate));
    for (let phase = 0; phase < 3; phase++) addBank('rising' + phase, () => this.synthArcadeAction(context, rate, phase));
    addBank('fireLaunch', () => this.synthArcadeAction(context, rate, 3));
    addBank('fireHit', () => this.synthArcadeAction(context, rate, 4));
    addBank('impactBody', () => this.synthImpactBody(context, rate, false));
    addBank('impactCrush', () => this.synthImpactBody(context, rate, true));
    for(const material of ['panel','glass','frame'])
      addBank('yard-'+material,()=>this.synthWreck(context,rate,material));

    if (deferred) this.scheduleJobs();
    else this.flushBank();
  }
  scheduleJobs() {
    clearTimeout(this.jobTimer);
    this.jobTimer = setTimeout(() => {
      const until = performance.now() + 8;
      while (this.jobs.length && performance.now() < until) this.jobs.shift()();
      if (this.jobs.length) this.scheduleJobs();
    }, 0);
  }
  adoptBank(context) {
    for (const [key, buffer] of this.bank) {
      if (this.bankOwner.get(key) === context) continue;
      const copy = context.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) copy.copyToChannel(buffer.getChannelData(ch), ch);
      this.bank.set(key, copy);
      this.bankOwner.set(key, context);
    }
    for (const [key, buffer] of this.noteBank) {
      if (this.noteBankOwner.get(key) === context) continue;
      const copy = context.createBuffer(buffer.numberOfChannels, buffer.length, buffer.sampleRate);
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) copy.copyToChannel(buffer.getChannelData(ch), ch);
      this.noteBank.set(key, copy);
      this.noteBankOwner.set(key, context);
    }
  }
  flushBank() {
    clearTimeout(this.jobTimer);
    this.jobTimer = null;
    while (this.jobs.length) this.jobs.shift()();
  }
  prebuild() {
    if (this.ctx || this.prebuilt) return;
    this.prebuilt = true;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) return;
    let scratch;
    try {
      scratch = new OAC(1, 1, 44100);
    } catch (error) {
      return;
    }
    this.buildBank(scratch, true);
    if (typeof fighterVoice !== 'undefined') fighterVoice.preload(scratch);
  }
  newMusicBus() {
    const bus = this.ctx.createGain();
    bus.connect(this.bgmGain);
    bus.connect(this.reverb);
    this.musicBuses.add(bus);
    return bus;
  }
  duckMusic(active) {
    this.ducked = active;
    if (this.ctx)
      this.bgmGain.gain.setTargetAtTime(
        this.muted ? 0 : this.bgmVol * this.musicLevel * (active ? 0.48 : 1),
        this.ctx.currentTime,
        this.muted ? 0.01 : active ? 0.025 : 0.22
      );
  }
  updateVol() {
    if (!this.ctx) return;
    if (!this.offline && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      this.ctx.resume();
    }
    this.seGain.gain.setTargetAtTime(this.muted ? 0 : this.seVol * 0.86, this.ctx.currentTime, 0.02);
    if (this.seWet) {
      this.seWet.gain.setTargetAtTime(this.muted || this.seVol <= 0 ? 0 : 0.26, this.ctx.currentTime, 0.015);
    }
    this.duckMusic(this.ducked);
    if (this.voiceBound && typeof fighterVoice !== 'undefined') {
      fighterVoice.updateVolume();
      fighterVoice.duck();
    }
  }
  sample(keyOrBuffer, t, volume = 1, rate = 1, pan = 0, duration = null, bus = null, group = 'music') {
    const buffer = typeof keyOrBuffer === 'string'
      ? (keyOrBuffer.startsWith('orch:') ? this.noteBank.get(keyOrBuffer) : this.bank.get(keyOrBuffer))
      : keyOrBuffer;
    if (!buffer || !Number.isFinite(t)) return;
    if (!this.offline && this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      this.ctx.resume();
    }
    const cap = group === 'music' ? 128 : 32;
    if (!this.offline) {
      const voices = [...this.active].filter((v) => v.group === group && !v.stolen);
      if (voices.length >= cap) {
        if (group !== 'effect') {
          this.steal(voices.reduce((a, b) => (b.start < a.start ? b : a)));
        } else {
          this.steal(voices.reduce((a, b) => (b.start < a.start ? b : a)));
        }
      }
    }
    const clampedRate = Math.max(0.25, Math.min(4, rate));
    const at = Math.max(this.ctx.currentTime, t),
      maxDur = buffer.duration / clampedRate,
      length = Math.min(maxDur, duration ?? maxDur),
      release = group === 'music' ? Math.min(0.32, length * 0.36) : Math.min(0.08, length * 0.3);
    const source = this.ctx.createBufferSource(),
      gain = this.ctx.createGain(),
      panner = this.ctx.createStereoPanner();
    source.buffer = buffer;
    source.playbackRate.value = clampedRate;
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + (group === 'music' ? 0.005 : 0.003));
    gain.gain.setValueAtTime(volume, at + Math.max(0.006, length - release));
    gain.gain.linearRampToValueAtTime(0, at + length);
    source.connect(gain);
    gain.connect(panner);
    const destination = bus || (group === 'music' ? this.musicBus : this.seGain);
    panner.connect(destination);
    const entry = { source, gain, panner, group, bus: destination, start: at, end: at + length };
    this.active.add(entry);
    this.stats.started++;
    this.stats.peakVoices = Math.max(this.stats.peakVoices, this.active.size);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      panner.disconnect();
      this.active.delete(entry);
      this.stats.ended++;
    };
    source.start(at);
    source.stop(at + length + 0.005);
    return entry;
  }
  // Fade a playing voice out in a few milliseconds (no click) and release it. It stops counting toward the cap at once.
  steal(entry) {
    const now = this.ctx.currentTime;
    entry.stolen = true;
    this.stats.stolen++;
    entry.gain.gain.cancelScheduledValues(now);
    entry.gain.gain.setTargetAtTime(0, now, 0.004);
    try {
      entry.source.stop(now + 0.03);
    } catch (e) {}
  }
  note(name, midi, t, duration, volume = 0.3, pan = 0, bus = null, group = 'music') {
    const resolved = name === 'brass' ? 'horn' : name === 'pad' ? 'strings' : name;
    let buffer = null;
    let base = 60;
    if (this.noteBank && this.noteBank.size) {
      const pitches =
        (this.orchPitchLists && this.orchPitchLists[resolved]) ||
        (resolved === 'bass' ? [31, 36, 41, 46, 51] : [48, 54, 60, 66, 72, 78, 84]);
      let best = pitches[0];
      let bestDist = Math.abs(midi - best);
      for (let i = 1; i < pitches.length; i++) {
        const d = Math.abs(midi - pitches[i]);
        if (d < bestDist) {
          best = pitches[i];
          bestDist = d;
        }
      }
      const candidate = this.noteBank.get(`${resolved}:${best}`);
      if (candidate) {
        buffer = candidate;
        base = best;
      }
    }
    return this.sample(
      buffer || name,
      t,
      volume,
      Math.pow(2, (midi - base) / 12),
      pan,
      duration,
      bus,
      group
    );
  }
  playBGM(track) {
    this.init();
    if (!this.ctx || !ARCADE_TRACKS[track] || (this.currentTrack === track && this.timer)) return;
    this.stopBGM();
    this.currentTrack = track;
    this.musicBus = this.newMusicBus();
    this.musicBus.gain.setValueAtTime(0, this.ctx.currentTime);
    this.musicBus.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 0.25);
    this.step = 0;
    this.stepDur = 60 / ARCADE_TRACKS[track].bpm / 4;
    this.nextStepTime = this.ctx.currentTime + 0.04;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 25);
  }
  stopBGM() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.currentTrack = -1;
    if (!this.ctx || !this.musicBus) return;
    const old = this.musicBus,
      now = this.ctx.currentTime;
    old.gain.cancelScheduledValues(now);
    old.gain.setTargetAtTime(0, now, 0.04);
    for (const entry of this.active)
      if (entry.bus === old)
        try {
          entry.source.stop(now + 0.15);
        } catch (e) {}
    setTimeout(() => {
      old.disconnect();
      this.musicBuses.delete(old);
    }, 200);
  }
  schedule() {
    if (!this.ctx || this.currentTrack < 0) return;
    if (this.ctx.state !== 'running') {
      this.nextStepTime = this.ctx.currentTime + 0.04;
      return;
    }
    if (this.nextStepTime < this.ctx.currentTime - 0.15) this.nextStepTime = this.ctx.currentTime + 0.02;
    const horizon = this.ctx.currentTime + 0.12;
    while (this.nextStepTime < horizon) {
      if (!this.muted && this.bgmVol > 0) this.tick(this.currentTrack, this.step, this.nextStepTime);
      this.step = (this.step + 1) % 512;
      this.nextStepTime += this.stepDur;
    }
  }
  degreeToSemi(scale, degree) {
    const len = scale.length;
    const oct = Math.floor(degree / len);
    const idx = ((degree % len) + len) % len;
    return oct * 12 + scale[idx];
  }
  chordSemis(cfg, bar) {
    const section = Math.floor((bar % 32) / 8);
    const progList = section === 1 || section === 3 ? cfg.progB || cfg.prog : cfg.prog;
    const deg = progList[bar % progList.length];
    return [
      this.degreeToSemi(cfg.scale, deg),
      this.degreeToSemi(cfg.scale, deg + 2),
      this.degreeToSemi(cfg.scale, deg + 4),
      this.degreeToSemi(cfg.scale, deg + 6),
      this.degreeToSemi(cfg.scale, deg + 8)
    ];
  }
  score(track, step) {
    const cfg = typeof track === 'object' ? track : ARCADE_TRACKS[track] || ARCADE_TRACKS[0];
    const trackId = cfg.id ?? (typeof track === 'number' ? track : 0);
    const events = [];
    const s = step % 16;
    const bar = Math.floor(step / 16) % 32;
    const section = Math.floor(bar / 8); // 0: Exposition, 1: Lift, 2: Sacred/Chamber Bridge, 3: Grand Tutti Climax
    const isIntro = bar < 2;
    const isChamber = bar >= 16 && bar < 20;
    const isSwell = bar >= 20 && bar < 24;
    const isClimax = section === 1 || section === 3 || bar >= 22;
    const isGrand = section === 3 || bar >= 12 && bar < 16;
    const isLastBar = bar === 31;
    const unit = 60 / cfg.bpm / 4;
    // Clamp strictly before OfflineAudioContext end (seconds + 1.3) in verify-audio.cjs
    const safeMaxSec = Math.max(0.08, ((31 - bar) * 16 + (16 - s)) * unit + (isLastBar ? 0.32 : 0.65));
    const clampDur = (sec) => Math.max(0.07, Math.min(sec, safeMaxSec));

    const note = (instrument, midi, lengthSteps, volume, pan = 0) =>
      events.push({ instrument, midi, duration: clampDur(lengthSteps * unit), volume, pan });
    const perc = (instrument, volume, pan = 0, durSec = null) =>
      events.push({
        instrument,
        midi: null,
        duration: bar >= 30 ? clampDur(durSec ?? 1.5) : durSec,
        volume,
        pan,
        rate: 1
      });

    if(cfg.style==='airside'){
      const high=trackId===10, duel=trackId===11, tail=bar%8, lift=section%2;
      const prog=duel?[0,0,1,3,0,-2,-4,-1]:high?[0,3,5,-2,-4,0,-2,7]:[0,-4,3,-2,0,5,-4,-2];
      const root=cfg.root+(lift?[8,10,0,3,5,8,10,7][tail]:prog[tail]);
      const minor=(root-cfg.root===0||root-cfg.root===5||duel), third=minor?3:4;
      const sync=duel?[0,2,3,6,8,9,11,12,14]:high?[0,3,6,8,10,11,14]:[0,2,6,8,9,11,14];
      // Driving electro-funk flight drum groove + ghost snares
      if((isChamber?[0,8,10]:duel?[0,3,6,8,10,14]:high?[0,6,8,11,14]:[0,6,8,10]).includes(s))
        perc('kick',s===0?.68:.52,-.01,.26);
      if(s===12||(!isChamber&&s===4)){
        perc('snare',.52,-.08,.25);perc('clap',.24,.22,.14);
        if(duel)perc('orch:orchsnare',.18,-.28,.26);
      } else if(!isChamber&&(s===7||s===9||s===15&&tail%2===0)){
        perc('snare',.14,-.08,.12);
      }
      if(!isChamber && (s%2===0||s===15&&tail%2||duel&&s%2===1&&lift))
        perc(s===14||s===6&&lift?'openhat':'hat',s%4===0?.11:s%2===0?.165:.09,.35,.15);
      if(tail%4===3&&s>=12)perc('tom',.22+(s-12)*.052,.28-(s-12)*.18,.22);
      if(!tail&&!s)perc('crash',.19,-.22,.78);
      if((isChamber?[0,6,8,10,14]:sync).includes(s)){
        const octJump=(s===2||s===9||s===11)?12:(s===14?7:0);
        const p=root+octJump;
        note('bass',p,s===0?2.8:1.55,.46,-.03);
        if(!isChamber&&(duel||lift||s===6||s===12)){
          note('guitar',p+12,1.55,.26,-.35);
          if(duel)note('guitar',p+19,1.45,.20,.34);
        }
      }
      if(!s||s===6&&!duel||s===8&&lift){
        const chord=duel?'horn':high?'strings':'keys';
        for(const [i,n] of [12,12+third,19].entries())note(chord,root+n,duel?3.6:s===6?2.2:6.8,.145,(i-1)*.34);
      }
      const call=tail%2===0?[[0,7,3],[3,12,2],[6,15,3],[10,14,4],[14,12,2]]:
        high?[[0,10,3],[4,12,2],[6,7,3],[9,5,2],[12,7,4]]:
        duel?[[0,12,3],[3,15,1],[4,10,2],[7,7,2],[10,6,2],[13,7,3]]:[[0,5,2],[2,7,3],[6,5,2],[9,3,4],[14,2,2]];
      for(const [on,n,d] of call)if(s===on){
        const key=cfg.root+12+n+(tail===4||tail===5?5:0);
        note(isChamber?'piano':duel?'trumpet':high?'lead':'lead',key,d,.30,.15);
        if((lift||high)&&!isLastBar)note(duel?'lead':high?'strings':'trumpet',key+(duel?12:0),d*.86,.16,-.22);
      }
      if(!duel&&s%2===0&&bar>0)note('keys',root+[19,24,24+third,31,24,24+third,19,24][s/2],1.45,.15,-.34);
      return events;
    }
    if(cfg.style==='industrial'||cfg.style==='prison'){
      const prison=cfg.style==='prison';
      const chorus=section%2===1,breakdown=bar>=16&&bar<20;
      const root=cfg.root+(prison
        ?(chorus?[0,3,5,6,0,3,8,7]:[0,0,3,1,0,5,3,-2])
        :(chorus?[0,3,10,5,0,3,5,7]:[0,0,3,-2,0,5,3,-2]))[bar%8];
      const kick=breakdown?[0,6,10]:prison?[0,3,8,10,bar%2?14:11]:[0,6,8,bar%2?14:11];
      if(kick.includes(s))perc('kick',s===0?.70:.54,0,.24);
      if(s===4||s===12){
        perc('snare',.52,-.08,.23);perc('clap',.22,.21,.15);
        if(prison&&chorus)perc('orch:orchsnare',.18,-.24,.24);
      } else if(!breakdown&&(s===7||s===9||s===15)){
        perc('snare',.14,-.08,.11);
      }
      if((s%2===0||chorus&&s===11)&&!breakdown)
        perc((s===14||prison&&s===6)?'openhat':'hat',s%4===0?.11:.17,.29,.14);
      if(bar%4===3&&s>=12)perc(s>=14?'tom':'orch:orchsnare_soft',.16+(s-12)*.045,(s-13.5)*.24,.23);
      if(bar%8===0&&!s)perc('crash',.20,-.23,.74);
      const bassSteps=breakdown?[0,6,8,10,14]:prison?[0,2,4,6,8,10,12,14]:[0,2,3,6,8,10,12,14];
      if(bassSteps.includes(s)){
        const oct=(s===2||s===12)?12:(s===10?7:(s===14&&bar%2?(prison?6:10):0));
        const bass=root+oct;
        note('bass',bass,s===0?2.4:1.45,.47,0);
        if(!breakdown||(s===0||s===8)){
          note('guitar',bass+(oct>=12?0:12),1.45,.32,-.34);
          if(chorus||prison&&s%4===0)note('guitar',root+19,1.4,.22,.35);
        }
      }
      if(prison&&(s===0||s===6&&chorus)){
        note('lowBrass',root+12,s===0?4.5:2.5,.20,-.22);
        note('organ',root+12,4.2,.12,.24);
      }
      const hook=prison
        ?(bar%2===0?[[0,0,2],[2,3,2],[4,5,2],[6,6,2],[8,5,3],[12,3,4]]:[[0,7,3],[3,10,2],[6,7,3],[10,5,3],[14,3,2]])
        :(bar%2===0?[[0,7,3],[4,10,2],[6,12,2],[10,14,4],[14,10,2]]:[[0,12,2],[2,14,2],[5,10,3],[8,7,4],[13,5,3]]);
      for(const [on,pitch,len] of hook)if(s===on&&!breakdown){
        note(prison&&!chorus?'trumpet':'lead',root+12+pitch,len,chorus?.33:.28,.13);
        if(chorus)note(prison?'lead':'trumpet',root+12+pitch+(prison?12:0),len,.17,-.22);
      }
      if(breakdown){
        if(s===0||s===10)note('lowBrass',root+12,4.5,.24,-.14);
        if(s%4===2)note('keys',root+24+(s===6?3:0),1.8,.17,.22);
      }
      return events;
    }
    const comp = TRACK_COMPOSITIONS[trackId] || TRACK_COMPOSITIONS[0];
    const progList = section === 1 || section === 3 ? cfg.progB || cfg.prog : cfg.prog;
    const chordDeg = progList[bar % progList.length];
    const chord = this.chordSemis(cfg, bar);
    const rootLow = cfg.root - 12 + chord[0];
    const bassRoot = rootLow < 31 ? rootLow + 12 : (rootLow > 45 ? rootLow - 12 : rootLow);
    const timpaniMidi = Math.max(36, Math.min(54, bassRoot + (bassRoot < 36 ? 12 : 0)));

    // 1. ARCADE GROOVE DRUM KIT + SYMPHONIC IMPACT PERCUSSION ("ノリよく" tight pocket on EVERY track!)
    const isBoss = cfg.style === 'requiem';
    const isBeach = cfg.style === 'harbor';
    const isStreet = cfg.style === 'noir' || cfg.style === 'overture';
    const isRock = cfg.style === 'castle' || cfg.style === 'metropolis' || cfg.style === 'cathedral';

    // Kick groove pattern tailored per stage feel (active from bar 0!)
    const kickHits = isChamber
      ? [0, 10]
      : isBoss
        ? [0, 3, 6, 8, 10, 14]
        : isBeach
          ? [0, 3, 6, 8, 11, 14]
          : isStreet
            ? [0, 4, 8, 10, 12, 15]
            : [0, 6, 8, 10, 14];
    if (kickHits.includes(s)) {
      perc('kick', s === 0 ? 0.66 : s === 8 ? 0.58 : 0.48, -0.02, 0.25);
    }

    // Crisp Backbeat Snare + Clap + Funky 16th Ghost Notes
    if (s === 4 || s === 12) {
      perc('snare', isChamber ? 0.34 : 0.50, -0.07, 0.24);
      if (!isChamber && (isStreet || isBeach || isClimax)) {
        perc('clap', 0.21, 0.20, 0.14);
      }
    } else if (!isChamber && (s === 7 || s === 9 || (s === 15 && bar % 2 === 1))) {
      perc('snare', 0.13, -0.06, 0.11);
    }

    // Propulsive 16th Hi-Hat & Open-Hat Bark
    if (isChamber) {
      if (s % 4 === 2) perc('hat', 0.11, 0.28, 0.08);
    } else {
      const openStep = isStreet ? (s === 2 || s === 10 || s === 14) : (s === 6 && isClimax) || s === 14;
      if (openStep) {
        perc('openhat', 0.155, 0.32, 0.17);
      } else if (s % 2 === 0 || (isClimax && s % 2 === 1) || isBoss) {
        perc('hat', s % 4 === 0 ? 0.095 : s % 2 === 0 ? 0.145 : 0.085, 0.30, 0.075);
      }
    }

    // End-of-phrase tom & snare turnarounds every 4 bars
    if (bar % 4 === 3 && s >= 12 && !isLastBar) {
      perc(s >= 14 ? 'tom' : 'snare', 0.19 + (s - 12) * 0.045, 0.26 - (s - 12) * 0.16, 0.22);
    }
    if ((bar % 8 === 0) && s === 0) {
      perc('crash', isGrand ? 0.20 : 0.15, -0.24, 0.72);
    }

    // Symphonic accent layer (Taiko / Gran Cassa / Piatti / Timpani) reinforcing big downbeats
    if (s === 0 && (bar === 0 || bar === 8 || bar === 24 || (isGrand && bar % 4 === 0)) && !isLastBar) {
      perc('orch:piatti', isGrand ? 0.17 : 0.13, 0.26, 1.35);
    }
    if ((bar === 7 || bar === 23) && s === 8) {
      perc('orch:cymbal_swell', 0.18, -0.22, 1.15);
    }
    if (!isChamber && (s === 0 || (s === 8 && (isBoss || cfg.style === 'castle')))) {
      perc(cfg.style === 'castle' ? 'orch:taiko' : 'orch:grancassa', s === 0 ? 0.24 : 0.17, -0.05, 0.85);
    }
    if (!isChamber && (s === 0 || (s === 8 && isClimax))) {
      note('timpani', timpaniMidi, 5, 0.22, -0.14);
    }

    // 2. SYNCOPATED ARCADE SYNTH/SLAP BASS + RHYTHMIC GUITAR/KEYS POCKET
    const grooveBassSteps = isChamber
      ? [0, 6, 8, 14]
      : isBoss || isRock
        ? [0, 2, 4, 6, 8, 10, 12, 14]
        : [0, 3, 6, 8, 10, 11, 14];
    if (grooveBassSteps.includes(s)) {
      const octStep = (s === 2 || s === 3 || s === 10 || s === 12) ? 12 : (s === 6 || s === 14 ? 7 : 0);
      const bPitch = octStep === 7
        ? bassRoot + (chord[2] - chord[0])
        : bassRoot + octStep;
      const bLen = isLastBar ? Math.max(1.2, 15.2 - s) : (s === 0 ? 2.1 : 1.45);
      note('bass', bPitch, bLen, s === 0 ? 0.44 : 0.36, -0.03);

      // Driving rhythm guitar chugs on rock / boss / metropolis / runaway subway tracks
      if (!isChamber && (isBoss || isRock || isClimax) && (s % 2 === 0)) {
        note('guitar', bassRoot + 12 + (s === 6 || s === 14 ? (chord[2] - chord[0]) : 0), 1.35, isBoss ? 0.24 : 0.19, -0.34);
      }
    }
    if (comp.bassRhythm[s] && s % 4 === 0) {
      note('lowStrings', bassRoot, isLastBar ? Math.max(2, 15 - s) : 6.5, 0.16, 0.18);
      if (isGrand && s === 0) note('lowBrass', Math.max(28, bassRoot), 6.5, 0.16, -0.12);
    }

    // 3. PUNCHY OFF-BEAT CHORD STABS & HARMONIC BED
    // Funky off-beat keys/brass comping on steps 2, 6, 10, 14 (or 3, 6, 12 for beach/street)
    const stabSteps = isBeach ? [0, 3, 6, 10, 12] : isStreet ? [2, 6, 11, 14] : [0, 6, 8, 14];
    if (!isChamber && stabSteps.includes(s)) {
      const stabInst = isBeach ? 'acguitar' : isStreet ? 'keys' : isBoss ? 'organ' : 'keys';
      const stLen = isLastBar ? Math.max(1.2, 15 - s) : 1.75;
      note(stabInst, cfg.root + chord[0] + 12, stLen, 0.145, -0.26);
      note(stabInst, cfg.root + chord[1] + 12, stLen, 0.135, 0.26);
    }

    if (s === 0 || (s === 8 && (isClimax || isSwell))) {
      const lenSteps = isLastBar ? Math.max(3, 15 - s) : (s === 0 && !isClimax ? 14 : 7.5);
      const vTenth = cfg.root + chord[1] + 12;
      const vOct = cfg.root + chord[0] + 12;
      const gainPad = isChamber ? 0.095 : isGrand ? 0.13 : 0.105;

      note('strings', vOct, lenSteps, gainPad, -0.32);
      note('strings', vTenth, lenSteps, gainPad * 0.88, 0.32);

      if (cfg.padInst === 'organ' || cfg.style === 'cathedral' || isBoss) {
        note('organ', cfg.root + chord[0], lenSteps, 0.105, -0.24);
      }
      if (cfg.style === 'cathedral' || cfg.style === 'coronation' || isBoss || isGrand) {
        const choirVol = isBoss ? 0.115 : 0.10;
        note('choir', cfg.root + chord[0] + 12, lenSteps, choirVol, -0.36);
        note('choir', cfg.root + chord[2] + 12, lenSteps, choirVol * 0.85, 0.36);
      }
    }

    // 4. SPICCATO / ARPEGGIO MOTION (crisp 16th/8th energy)
    if (!isChamber && (cfg.style === 'metropolis' || isBoss || cfg.style === 'cathedral' || (cfg.style === 'castle' && isClimax))) {
      if (s % 2 === 0) {
        const spSemi = s % 4 === 0 ? chord[0] : chord[2];
        note('spiccato', cfg.root + spSemi + 12, 1.8, s % 4 === 0 ? 0.13 : 0.095, s % 4 < 2 ? -0.3 : 0.3);
      }
    }
    if (comp.arpSteps.includes(s)) {
      const aIdx = comp.arpSteps.indexOf(s);
      const arpDeg = comp.arpDegs[aIdx % comp.arpDegs.length];
      const arpMidi = cfg.root + this.degreeToSemi(cfg.scale, chordDeg + arpDeg);
      const inst = cfg.keyInst === 'spiccato' ? 'piano' : cfg.keyInst;
      const baseVol = isChamber ? 0.165 : 0.135;
      const pan = -0.24 + (aIdx / Math.max(1, comp.arpSteps.length - 1)) * 0.48;
      note(inst, arpMidi, isLastBar ? Math.max(1.5, 15 - s) : 3.6, baseVol, pan);
    }

    // 5. MAIN ARCADE MELODY, BRASS/SYNTH HOOKS & CALL-AND-RESPONSE COUNTER-MELODY
    const playIntroHook = isIntro && (s === 0 || s === 6 || s === 10);
    if (playIntroHook) {
      const mSemi = this.degreeToSemi(cfg.scale, chordDeg + (s === 0 ? 0 : s === 6 ? 4 : 6));
      note(cfg.lead, cfg.root + 12 + mSemi, s === 10 ? 4.5 : 3.5, 0.23, 0.12);
      if (s === 0) note('horn', cfg.root + chord[0] + 12, 6, 0.15, -0.22);
    } else if (!isIntro) {
      const phrase = isClimax
        ? (bar % 2 === 0 ? comp.melB1 : comp.melB2)
        : (bar % 2 === 0 ? comp.melA1 : comp.melA2);
      const stepNote = phrase[s];
      if (stepNote) {
        const [degOffset, rawLen, vel, isChordRel] = stepNote;
        const nLen = Math.min(isLastBar ? Math.max(1.5, 15 - s) : 10, rawLen + 0.8);
        const totalDeg = isChordRel ? chordDeg + degOffset : degOffset;
        const semi = this.degreeToSemi(cfg.scale, totalDeg);
        const oct = isChamber ? 0 : 12;
        const leadMidi = cfg.root + oct + semi;
        const leadGain = (isChamber ? 0.20 : isGrand ? 0.29 : isClimax ? 0.27 : 0.245) * (vel || 0.92);

        note(cfg.lead, leadMidi, nLen, leadGain, 0.12);
        // Rhythmic octave/harmony doubling in chorus & climax
        if (isClimax && !isChamber) {
          note(cfg.sub, leadMidi - (cfg.sub === 'horn' || cfg.sub === 'guitar' ? 12 : 0), nLen * 0.92, leadGain * 0.66, -0.22);
        }
        if (isGrand && cfg.lead !== 'trumpet') {
          note('trumpet', leadMidi, nLen * 0.88, leadGain * 0.54, 0.26);
        }
      }

      // Syncopated answer riff during melody breaths
      const cNote = !isChamber && comp.counter ? comp.counter[s] : null;
      if (cNote) {
        const [cDeg, cLen, cVel, cRel] = cNote;
        const cSemi = this.degreeToSemi(cfg.scale, cRel ? chordDeg + cDeg : cDeg);
        const cInst = isStreet || isBeach ? 'trumpet' : (cfg.lead === 'horn' ? 'lead' : 'horn');
        note(cInst, cfg.root + 12 + cSemi, Math.min(isLastBar ? Math.max(1.5, 15 - s) : 6, cLen + 0.6), 0.18 * (cVel || 0.85), -0.24);
      }
    }

    return events;
  }
  tick(track, step, t) {
    const cfg = ARCADE_TRACKS[track];
    if (!cfg) return;
    const swung = t + (step % 2 ? ((cfg.swing || 0) * 60) / cfg.bpm / 4 : 0);
    for (const event of this.score(track, step)) {
      if (event.midi === null) this.sample(event.instrument, swung, event.volume, event.rate || 1, event.pan, event.duration);
      else this.note(event.instrument, event.midi, swung, event.duration, event.volume, event.pan);
    }
  }
  effect(key, volume = 1, pan = 0, delay = 0, rate = 1) {
    return this.sample(key, this.ctx.currentTime + delay, volume, rate, pan, null, this.seGain, 'effect');
  }
  allow(key, gap = 0.025) {
    this.init();
    if (!this.ctx || this.muted || this.seVol <= 0) return false;
    const now = this.ctx.currentTime;
    if (now - (this.cooldowns.get(key) ?? -100) < gap) return false;
    this.cooldowns.set(key, now);
    return true;
  }
  variant(prefix) {
    return prefix + Math.floor(this.random() * 3);
  }
  playUI(type) {
    if (!this.allow('ui', 0.045)) return;
    const t = this.ctx.currentTime;
    if (type === 'cursor') {
      this.effect('catch', 0.16, 0, 0, 1.48);
      this.note('keys', 55, t, 0.09, 0.30, -0.06, this.seGain, 'effect');
      this.note('bell', 72, t + 0.005, 0.10, 0.24, 0.06, this.seGain, 'effect');
      return;
    }
    this.impactWeight(false, 0.42);
    this.effect('catch', 0.40, 0, 0, 1.04);
    this.effect('metal0', 0.26, 0.08, 0.004, 1.24);
    for (const [i, n] of [55, 62, 67].entries()) {
      this.note('brass', n, t + i * 0.034, 0.30, 0.30, i * 0.14 - 0.14, this.seGain, 'effect');
      this.note('keys', n + 12, t + i * 0.034, 0.26, 0.24, 0.14 - i * 0.14, this.seGain, 'effect');
    }
  }
  playSwing(heavy = false) {
    if (this.allow('swing', 0.035))
      this.effect(
        heavy ? 'swingHeavy' : 'swing',
        heavy ? 1.06 : 0.90,
        (this.random() - 0.5) * 0.32,
        0,
        (heavy ? 0.92 : 0.96) + this.random() * 0.08
      );
  }
  // v3.51.0 Deep gut-reverberating rising uppercuts & volcanic fireball/drum detonation!
  synthArcadeAction(context, rate, kind) {
    let seed = 342 + kind * 7919, low = 0, low2 = 0, phase = 0, subPhase = 0, crackPhase = 0;
    const fire = kind >= 3, final = kind === 2, duration = fire ? (kind === 4 ? .94 : .60) : final ? .72 : .44;
    const buf = this.makeBuffer(context, rate, duration, t => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const n = seed / 2147483648 - 1;
      low += (n - low) * (fire ? .075 : .12);
      low2 += (low - low2) * .095;
      const high = n - low;
      const fMain = fire ? (kind === 4 ? 32 + 165 * Math.exp(-t * 14) : 44 + 135 * Math.exp(-t * 20)) : (50 + kind * 12 + 175 * Math.exp(-t * 30));
      const fCrack = fire ? (kind === 4 ? 1900 * Math.exp(-t * 125) + 190 : 1650 * Math.exp(-t * 110) + 220) : ((1550 + kind * 420) * Math.exp(-t * 160) + 185);
      phase += 2 * Math.PI * fMain / rate;
      subPhase += 2 * Math.PI * (fire ? 30 : 38) / rate;
      crackPhase += 2 * Math.PI * fCrack / rate;
      if (fire) {
        const blast = (Math.sin(phase) * (kind === 4 ? 1.18 : .86) + Math.sin(subPhase) * (kind === 4 ? .92 : .54)) * Math.exp(-t * (kind === 4 ? 4.4 : 7.4));
        const flash = Math.sin(crackPhase + Math.sin(crackPhase * 1.6) * 0.7) * Math.exp(-t * (kind === 4 ? 48 : 64)) * (kind === 4 ? 0.62 : 0.44);
        const envelope = (1 - Math.exp(-t * (kind === 4 ? 380 : 88))) * Math.exp(-t * (kind === 4 ? 3.5 : 5.2));
        const rumble = (low2 * 3.6 + low * 1.55) * envelope;
        return Math.tanh(blast * 1.16 + Math.tanh((flash + rumble) * 1.45) * 0.80) * .94;
      }
      const crack = (high * Math.exp(-t * (final ? 62 : 86)) * 0.68) + Math.sin(crackPhase + Math.sin(crackPhase * 1.65) * 0.8) * Math.exp(-t * (final ? 58 : 82)) * 0.62;
      const body = (Math.sin(phase) + .46 * Math.sin(phase * 2.0)) * Math.exp(-t * (final ? 5.0 : 10.5));
      const sub = Math.sin(subPhase) * Math.exp(-t * (final ? 4.4 : 8.8)) * (final ? .92 : .58);
      const air = (low2 * 2.8 + low * 1.35) * (1 - Math.exp(-t * 160)) * Math.exp(-t * (final ? 5.6 : 11.5));
      return Math.tanh((body * 1.14 + sub) + Math.tanh((air + crack) * 1.48) * 0.78) * .94;
    });
    return this.resonateBuffer(buf, fire ? [[0.044, 0.30], [0.098, 0.20], [0.168, 0.11]] : [[0.036, 0.26], [0.082, 0.15]], 0.38);
  }
  // v3.51.0 Pure Tectonic Sub-Pressure Piston (38Hz impactBody / 30Hz impactCrush cleanly below punch 86Hz / heavy 74Hz — massive gut displacement!).
  synthImpactBody(context, rate, heavy) {
    let seed = heavy ? 3609 : 3603, phase = 0, subPhase = 0, low = 0, low2 = 0;
    const buf = this.makeBuffer(context, rate, heavy ? 1.08 : .68, t => {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      const n = seed/2147483648-1;
      low += (n-low)*.052;
      low2 += (low-low2)*.072;
      phase += 2*Math.PI*((heavy?31:39)+135*Math.exp(-t*(heavy?30:38)))/rate;
      subPhase += 2*Math.PI*(heavy?29:37)/rate;
      const body = (Math.sin(phase)+.48*Math.sin(phase*2.0)) * Math.exp(-t*(heavy?2.8:5.2));
      const sub = Math.sin(subPhase) * (1-Math.exp(-t*120)) * Math.exp(-t*(heavy?2.9:6.2));
      const pressure = (low2*3.1 + low*1.35) * Math.exp(-t*(heavy?12:18));
      const thump = low * Math.exp(-t*95) * 0.95;
      const room = t>.026 ? Math.sin(2*Math.PI*(heavy?48:58)*(t-.026)) * Math.exp(-(t-.026)*(heavy?5.2:7.8))*.42 : 0;
      return Math.tanh((body*1.45 + sub*1.32 + room) * (heavy?1.24:1.08) + Math.tanh((pressure + thump)*1.35)*0.65)*.94;
    });
    return this.resonateBuffer(buf, heavy ? [[0.048, 0.28], [0.110, 0.18]] : [[0.036, 0.22], [0.080, 0.12]], 0.28);
  }
  impactWeight(heavy = false, gain = .85, pan = 0) {
    this.effect(heavy ? 'impactCrush' : 'impactBody', gain, pan, 0, 1);
  }
  playRising(phase) {
    if (this.allow('rising', .045)) {
      this.effect('rising' + Math.max(0, Math.min(2, phase)), 1.02, 0, 0, 1);
      this.impactWeight(phase === 2, phase === 2 ? 1.06 : .88);
    }
  }
  playFlame(phase) {
    if (this.allow('flame-' + phase, .055)) {
      this.effect(phase === 'launch' ? 'fireLaunch' : 'fireHit', phase === 'launch' ? .94 : 1.04, 0, 0, 1);
      if (phase === 'hit') this.impactWeight(true, 1.06);
      else this.impactWeight(false, .52);
    }
  }
  playHit(style = 'light') {
    if (!this.allow('hit', 0.018)) return;
    if (!['block','justguard'].includes(style)) this.impactWeight(style !== 'light', style === 'light' ? .92 : 1.05);
    if (style === 'justguard') {
      this.impactWeight(false, 0.64);
      this.effect(this.variant('metal'), 0.96, 0, 0, 1.12);
      this.effect('energy', 0.62, 0.16, 0.008, 1.06);
      for (const [i, n] of [72, 79, 84].entries())
        this.note('bell', n, this.ctx.currentTime + i * 0.022, 0.34, 0.40, (i - 1) * 0.25, this.seGain, 'effect');
      return;
    }
    if (style === 'block') {
      this.impactWeight(false, 0.56);
      this.effect(this.variant('metal'), 0.90, -0.06, 0, 0.96);
      this.effect(this.variant('wood'), 0.58, 0.1, 0.006, 0.96);
      return;
    }
    const effectLoad = [...this.active].filter((v) => v.group === 'effect').length;
    const pan = (this.random() - 0.5) * 0.22;
    const rateJitter = 0.96 + this.random() * 0.08;
    if (style === 'pipe') {
      this.effect(this.variant('metal'), 1.04, pan, 0, rateJitter * 0.92);
      this.effect(this.variant('heavy'), 0.84, -pan * 0.6, 0.006, 0.86);
      if (effectLoad < 14) {
        this.effect(this.variant('punch'), 0.38, pan * 0.5, 0.004, 0.92);
      }
      return;
    }
    if (style === 'slash') {
      this.effect(this.variant('slash'), 1.04, pan, 0, rateJitter);
      this.effect(this.variant('heavy'), 0.68, -pan * 0.7, 0.008, 0.88);
      if (effectLoad < 14) {
        this.effect(this.variant('metal'), 0.32, -pan, 0.005, 1.06);
      }
      return;
    }
    if (style === 'light') {
      this.effect(this.variant('punch'), 1.04, pan, 0, rateJitter);
      return;
    }
    this.effect(this.variant('heavy'), 1.10, pan, 0, rateJitter);
    if (effectLoad < 14) {
      this.effect(this.variant('punch'), 0.44, -pan, 0.005, 0.88);
    }
  }
  playGrapple(phase) {
    if (!this.allow('grapple-' + phase, 0.025)) return;
    if (phase === 'catch') {
      this.impactWeight(false, 0.76);
      this.effect('catch', 1.08, -0.06);
      this.effect(this.variant('punch'), 0.46, 0.08, 0.006, 0.92);
    } else if (phase === 'release') {
      this.effect('swingHeavy', 1.15, -0.15, 0, 0.92);
      this.impactWeight(false, 0.68, 0.08);
      this.effect('catch', 0.44, 0.10, 0.004, 1.14);
    } else {
      this.impactWeight(true, 1.08);
      this.effect('landing', 1.12, 0);
      this.effect(this.variant('heavy'), 0.80, -0.15, 0.010, 0.82);
      this.effect(this.variant('wood'), 0.54, 0.2, 0.038, 0.86);
    }
  }
  playSuper() {
    if (!this.allow('super', 0.18)) return;
    this.impactWeight(true, 1.06);
    this.effect('reverse', 0.86, -0.1, 0, 0.92);
    this.effect('energy', 1.05, 0.08, 0.04, 0.90);
    this.effect(this.variant('heavy'), 0.88, -0.20, 0.06, 0.80);
    this.effect('landing', 0.68, 0.14, 0.07, 0.86);
  }
  synthWreck(context,rate,material){
    const glass=material==='glass',frame=material==='frame',tau=2*Math.PI;
    const modes=glass?[1240,2120,3380,4920,6680]:frame?[36,64,118,224,410,790]:[86,178,342,690,1340,2480];
    const dur=frame?1.62:glass?1.30:.98;
    const buf=this.makeBuffer(context,rate,dur,(t,i)=>{
      // v3.40.0 Explosive, over-the-top Breaker Yard destruction: cavernous steel crunch,
      // cascading tempered-glass showers, and earth-shaking chassis collapse!
      const bend=t+(frame?.026:glass?.010:.018)*(1-Math.exp(-(frame?26:42)*t));
      let ring=0;
      for(let k=0;k<modes.length;k++){
        const decay=frame?(2.4+k*1.15):glass?(3.4+k*1.35):(3.8+k*1.45);
        ring+=Math.sin(tau*modes[k]*bend)*Math.exp(-t*decay)/(1+k*.68);
      }
      // Sub-chassis tectonic slam + groaning metal bend
      const baseHz=frame?29:44;
      const low=(
        Math.sin(tau*(baseHz*t+1.35*(1-Math.exp(-24*t))))*1.12+
        .48*Math.sin(tau*(baseHz*2*t+.55*(1-Math.exp(-18*t))))+
        (frame?.36*Math.sin(tau*(58*t-14*t*t)):0)
      )*Math.exp(-t*(frame?2.35:4.8));
      // Multi-stage tearing metal / cascading glass shard bursts
      let tear=Math.exp(-t*(glass?115:86))*(glass?1.45:1.38);
      const bursts=glass?[.022,.056,.098,.148,.210,.285,.375,.485]:frame?[.030,.084,.152,.240,.345]:[.026,.072,.132,.215];
      for(let b=0;b<bursts.length;b++){
        const at=bursts[b];
        if(t>=at)tear+=Math.exp(-(t-at)*(glass?44:28))*(1-b*.10)*(glass?.95:.82);
      }
      const grit=this.noise(i,glass?191:frame?199:193)*tear;
      const crack=Math.exp(-t*180)*Math.sin(tau*(glass?3900:1820)*t)*(glass?1.15:.95);
      return Math.tanh(low*(glass?.68:1.88)+ring*(glass?1.08:.96)+grit*(glass?1.24:1.05)+crack)*.94;
    });
    const taps=frame
      ? [[0.040,0.36],[0.095,0.26],[0.175,0.18],[0.285,0.12],[0.420,0.07]]
      : glass
        ? [[0.030,0.34],[0.074,0.26],[0.136,0.19],[0.220,0.13],[0.330,0.08]]
        : [[0.032,0.34],[0.076,0.24],[0.138,0.16],[0.225,0.10],[0.340,0.06]];
    return this.resonateBuffer(buf,taps,glass?0.78:0.52);
  }
  playWreck(side,stage,fracture,final,opts=null){
    if(!this.allow('yard-hit',.016))return;
    const crit=Boolean(opts?.critical),overdrive=Boolean(opts?.overdrive),combo=opts?.combo||0;
    const pan=side===0?-.48:.48, rate=.88+this.random()*.12+Math.min(.08,combo*.004);
    // Thunderous primary steel panel slam + sub-chassis crush + metallic crack
    this.effect('yard-panel',fracture?.92:crit?1.10:1.02,pan,0,rate);
    this.effect('impactCrush',fracture?1.12:crit?1.02:.84,pan*.32,.008,fracture?.78:crit?.86:.92);
    this.effect(this.variant('metal'),crit?.74:.48,-pan*.38,.014,crit?1.12:.92);
    if(crit||overdrive){
      this.effect(this.variant('heavy'),.84,pan*.6,.004,1.06);
      this.effect(this.variant('slash'),.58,-pan*.55,.020,1.18);
    }
    if(fracture){
      const glassy=stage===2||stage===5;
      this.effect(glassy?'yard-glass':'yard-frame',1.12,pan,.022,rate*(glassy?1.04:.90));
      if(glassy)this.effect('yard-frame',.82,-pan*.25,.045,.82);
      this.effect(this.variant('metal'),.76,-pan*.82,.072,.74);
      // Echoing debris landing & skidding on the concrete garage floor
      this.effect(glassy?'yard-glass':this.variant('metal'),.52,pan*.70,.22,.88+this.random()*.16);
      this.effect('landing',.66,-pan*.45,.34,.78);
    }
    if(final){
      // 3-stage cataclysmic chain demolition echoing across the entire salvage bay!
      this.effect('yard-frame',1.24,0,.02,.68);
      this.effect('impactCrush',1.18,0,.04,.64);
      this.effect('yard-glass',.96,-pan,.11,.88);
      this.effect('energy',.86,pan*.5,.14,.74);
      this.effect('yard-frame',1.14,pan*.35,.26,.60);
      this.effect('landing',1.06,-pan*.35,.44,.62);
      this.effect(this.variant('metal'),.72,pan*.75,.64,.96);
    }
  }
  playCarAlarm(mode='alarm'){
    if(!this.ctx||this.muted||this.seVol<=0)return;
    const t=this.ctx.currentTime;
    if(mode==='fob'){
      // Crisp double key-fob chirp!
      for(const dt of [0,.11]){
        this.note('keys',96,t+dt,.07,.44,-.18,this.seGain,'effect');
        this.note('keys',103,t+dt,.06,.30,-.18,this.seGain,'effect');
      }
      return;
    }
    if(mode==='dying'){
      // Pathetic sputtering dying battery horn: "bweee-uuup..."
      this.note('brass',64,t,.18,.52,.05,this.seGain,'effect');
      this.note('brass',60,t+.14,.30,.46,.05,this.seGain,'effect');
      this.note('lowBrass',54,t+.28,.38,.36,.05,this.seGain,'effect');
      return;
    }
    if(mode==='short'){
      if(!this.allow('yard-alarm',.18))return;
      this.note('brass',67,t,.09,.44,-.2,this.seGain,'effect');
      this.note('brass',63,t+.06,.11,.34,.2,this.seGain,'effect');
      return;
    }
    if(!this.allow('yard-alarm',.42))return;
    // Urgent dual-tone arcade car horn honk!
    this.note('brass',66,t,.19,.56,-.15,this.seGain,'effect');
    this.note('brass',70,t,.19,.52,.15,this.seGain,'effect');
  }
  playGatling(pan=0){
    if(!this.ctx||this.muted||this.seVol<=0)return;
    if(!this.allow('warden-gatling',.060))return;
    // v3.51.0 Heavy 30mm rotary cannon propellant thump + bolt clank (deep chest punch per shot!)
    const rate=.90+this.random()*.12;
    this.effect('impactBody',.88,pan*.35,0,.92);
    this.effect(this.variant('heavy'),.92,pan,0,rate*0.94);
    this.effect(this.variant('metal'),.56,pan*.7,.007,rate*1.06);
  }
  playRobotDeploy(pan=0){
    if(!this.ctx||this.muted||this.seVol<=0)return;
    if(!this.allow('robot-deploy',.16))return;
    const t=this.ctx.currentTime;
    this.impactWeight(true,.98,pan*.4);
    this.effect('landing',1.04,pan,0,.72);
    this.effect('metal0',.82,pan,.018,.76);
    this.note('lowBrass',43,t+.04,.16,.38,pan,this.seGain,'effect');
    this.note('lead',55,t+.13,.18,.34,pan,this.seGain,'effect');
  }
  // v3.41.1 [AUDIO-317] A robot going down: heavy 2-ton armored chassis slam and falling power-core bass drop, no voice.
  playRobotDown(pan=0){
    if(!this.ctx||this.muted||this.seVol<=0)return;
    if(!this.allow('robot-down',.09))return;
    const t=this.ctx.currentTime;
    this.impactWeight(true,.94,pan*.4);
    this.effect(this.variant('metal'),1.02,pan,0,.68);
    this.effect('landing',.88,pan,.022,.66);
    this.note('lead',57,t,.08,.30,pan,this.seGain,'effect');
    this.note('lowBrass',48,t+.07,.10,.32,pan,this.seGain,'effect');
    this.note('lowBrass',36,t+.15,.22,.36,pan,this.seGain,'effect');
  }
  playPrisonSiren(){
    if(!this.ctx||this.muted||this.seVol<=0)return;
    if(!this.allow('prison-siren',.95))return;
    const t=this.ctx.currentTime;
    this.impactWeight(true,.68,0);
    for(const dt of [0,.44]){
      this.note('lowBrass',38,t+dt,.38,.52,-.22,this.seGain,'effect');
      this.note('lowBrass',45,t+dt,.36,.46,.22,this.seGain,'effect');
      this.note('brass',50,t+dt+.16,.24,.36,0,this.seGain,'effect');
    }
  }
  playBreak(material = 'wood') {
    if (!this.allow('break', 0.035)) return;
    this.impactWeight(true, 0.86);
    this.effect(this.variant(material === 'metal' ? 'metal' : 'wood'), 1.06, -0.08, 0, 0.90);
    this.effect(this.variant('heavy'), 0.68, 0.12, 0.01, 0.84);
    this.effect('landing', 0.54, -0.1, 0.02, 0.88);
  }
  playPickup(type) {
    if (!this.allow('pickup', 0.08)) return;
    const t = this.ctx.currentTime;
    if (type === 'pipe') {
      this.impactWeight(false, 0.54);
      this.effect('metal0', 0.76, -0.1, 0, 0.94);
    } else {
      this.impactWeight(false, 0.34);
      this.effect('catch', 0.42, 0, 0, 1.06);
    }
    const notes = type === 'food' ? [55, 60, 64] : type === 'pipe' ? [43, 50] : [64, 71, 76];
    for (const [i, n] of notes.entries()) {
      this.note('brass', n, t + i * 0.052, 0.32, 0.34, i * 0.15 - 0.15, this.seGain, 'effect');
      this.note('keys', n + 12, t + i * 0.052, 0.28, 0.26, 0.15 - i * 0.15, this.seGain, 'effect');
    }
  }
  playCue(type) {
    if (!this.allow('cue-' + type, 0.4)) return;
    const t = this.ctx.currentTime;
    if (type === 'boss') {
      this.impactWeight(true, 0.98);
      this.effect('landing', 0.78, 0, 0.02, 0.82);
      this.effect('reverse', 0.82);
      this.effect('energy', 0.88, 0, 0.22, 0.88);
      for (const [i, n] of [36, 43, 48, 55].entries())
        this.note('brass', n, t + 0.24, 0.92, 0.38, (i - 1.5) * 0.18, this.seGain, 'effect');
    } else if (type === 'clear' || type === 'extend') {
      this.impactWeight(false, 0.62);
      for (const [i, n] of [48, 52, 55, 60, 64].entries()) {
        this.note('brass', n, t + i * 0.085, 0.48, 0.34, (i - 2) * 0.12, this.seGain, 'effect');
        this.note('keys', n + 12, t + i * 0.085, 0.36, 0.24, (2 - i) * 0.1, this.seGain, 'effect');
      }
    } else if (type === 'enraged') {
      this.impactWeight(true, 0.94);
      this.effect('reverse', 0.74, 0, 0, 0.96);
      this.effect('energy', 0.84, 0, 0.12, 0.88);
      for (const [i, n] of [36, 43, 48].entries())
        this.note('brass', n, t + 0.1 + i * 0.045, 0.56, 0.36, (i - 1) * 0.16, this.seGain, 'effect');
    } else if (type === 'go') {
      for (const [i, n] of [55, 62].entries()) {
        this.note('brass', n, t + i * 0.065, 0.26, 0.30, i ? 0.18 : -0.18, this.seGain, 'effect');
        this.note('bell', n + 12, t + i * 0.065, 0.20, 0.18, i ? 0.18 : -0.18, this.seGain, 'effect');
      }
    } else if (type === 'over') {
      this.impactWeight(true, 0.96);
      this.effect('landing', 0.84, 0, 0, 0.78);
      this.effect('heavy2', 0.82, -0.1, 0, 0.74);
      for (const [i, n] of [43, 39, 36].entries())
        this.note('brass', n, t + i * 0.18, 0.62, 0.40, (i - 1) * 0.15, this.seGain, 'effect');
    } else {
      this.impactWeight(false, 0.74);
      this.effect('catch', 0.78, 0, 0, 0.90);
      this.effect(this.variant('metal'), 0.54, 0.1, 0.09, 0.88);
      this.effect('heavy0', 0.80, 0, 0.18, 0.84);
    }
  }
  announce(text) {
    this.playCue(/Congratulations/i.test(text) ? 'clear' : /K\.O|KO/i.test(text) ? 'over' : 'start');
  }
}
const sound = new SoundEngine();
if (typeof window !== 'undefined') {
  window.SoundEngine = SoundEngine;
  window.ARCADE_TRACKS = ARCADE_TRACKS;
  window.sound = sound;
}
