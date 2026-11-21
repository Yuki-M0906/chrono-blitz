// CHRONO BLITZ: NEON UPRISING — v2.0. Shared Fighter/Sprite/Stage/Voice/Sound assets.
// Coordinates: x = street distance, y = floor depth, z = height above that floor.
// Fixed 60 Hz simulation. Draw methods must not change simulation or consume random values.
const STREET = {
  version: '3.26.0',
  risingInput: { window: 14, buffer: 6 },
  dash: { tapWindow: 14, speed: 2.2, damage: 114, active: 8, until: 19, end: 38 },
  // v2.6.0 hit detection tuning. One table so the feel can be adjusted without hunting through the methods.
  // Rule of thumb: the player's attacks are generous (wide lane, several active frames), enemy attacks are honest
  // (one frame, narrow lane) so that stepping up/down out of a telegraphed blow reliably works.
  hit: {
    playerDepth: 52, // lane tolerance of player strikes (was 29)
    playerRear: 30, // how far behind the player's centre a strike still connects (was 22)
    playerActive: 7, // ground strikes stay active for this many frames (was 1)
    airActive: 12, // jump attack stays active this long, i.e. for most of the descent (was 1)
    propDepth: 44, // crates and barrels (was 35)
    enemyDepth: 22, // enemy punch lane (was 26); the AI only starts a punch inside this lane
    laneAssist: 0.5, // a struck enemy is pulled this fraction toward the player's lane so the chain keeps connecting
    grabDepth: 54, // walking grab (was 22)
    throwKeyDepth: 60, // I-key throw (was 22)
    chainThrowDepth: 52, // down + third hit (was 29); equals playerDepth so anything the chain reached can be thrown
    bodyDepth: 60, // thrown body versus other enemies (was 27)
    bodyRange: 84, // (was 55)
    pickupRange: 62, // (was 45)
    pickupDepth: 44, // (was 38; widened for smoother item pickup)
    chargeDepth: 30, // boss charge lane (was 35)
    slamRange: 150, // boss slam (was 155)
    slamDepth: 70 // (was 78)
  },
  width: 6200,
  top: 440,
  bottom: 626,
  areas: [
    {
      left: 0,
      right: 1240,
      name: '01 / NEON ROW',
      jp: 'ネオン街',
      waves: [
        ['punk', 'punk', 'knife'],
        ['punk', 'brute', 'punk']
      ]
    },
    {
      left: 1240,
      right: 2480,
      name: '02 / DEAD END ARCADE',
      jp: '廃ゲームセンター前',
      waves: [
        ['sable', 'punk', 'raven'],
        ['brute', 'viper', 'ghost', 'punk']
      ]
    },
    {
      left: 2480,
      right: 3720,
      name: '03 / UNDERPASS',
      jp: '高架下',
      waves: [
        ['surge', 'brute', 'sable', 'raven'],
        ['viper', 'goliath', 'ghost']
      ]
    },
    {
      left: 3720,
      right: 4960,
      name: '04 / BLACK MARKET',
      jp: '闇市倉庫',
      waves: [
        ['goliath', 'raven', 'sable', 'surge'],
        ['viper', 'brute', 'surge', 'ghost']
      ]
    },
    { left: 4960, right: 6200, name: '05 / THE IRON GATE', jp: '鉄門の処刑場', waves: [['boss', 'raven', 'viper']] }
  ],
  enemies: {
    punk: { char: 1, name: 'RAZOR', hp: 122, speed: 2.45, damage: 26, hue: 138, score: 300 },
    knife: { char: 0, name: 'SHIV', hp: 106, speed: 2.9, damage: 32, hue: 175, score: 400 },
    brute: { char: 3, name: 'BRICK', hp: 232, speed: 1.55, damage: 43, hue: 310, score: 650 },
    sable: { char: 2, name: 'SABLE', role: 'knife', hp: 106, speed: 2.9, damage: 32, hue: 145, score: 400 },
    raven: { char: 4, name: 'RAVEN', role: 'punk', hp: 122, speed: 2.45, damage: 26, hue: 150, score: 300 },
    viper: { char: 5, name: 'VIPER', role: 'knife', hp: 106, speed: 2.9, damage: 32, hue: 190, score: 400 },
    ghost: { char: 0, name: 'GHOST', role: 'knife', hp: 106, speed: 2.9, damage: 32, hue: 265, score: 400 },
    surge: { char: 1, name: 'SURGE', role: 'punk', hp: 122, speed: 2.45, damage: 26, hue: 285, score: 300 },
    goliath: { char: 3, name: 'GOLIATH', role: 'brute', hp: 232, speed: 1.55, damage: 43, hue: 170, tint: [25, 135, 155], score: 650 },
    boss: { char: 3, name: 'IRON VOSS', hp: 1500, speed: 2.05, damage: 62, hue: 345, score: 6000 }
  },
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  ready: (a) => ['IDLE', 'WALK_F'].includes(a.state),
  press: (...keys) => keys.some((k) => input.just[k]),
  down: (...keys) => keys.some((k) => input.keys[k]),
  inside: (r) => input.mouseX >= r.x && input.mouseX <= r.x + r.w && input.mouseY >= r.y && input.mouseY <= r.y + r.h,
  text(c, s, x, y, size = 16, color = '#e8edf6', align = 'left', weight = '600', outline = false) {
    c.font = weight + ' ' + size + 'px "Segoe UI",Meiryo,sans-serif';
    c.textAlign = align;
    if (outline) {
      c.lineWidth = Math.max(2.5, size * 0.16);
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(5,10,18,.88)';
      c.strokeText(s, x, y);
    }
    c.fillStyle = color;
    c.fillText(s, x, y);
  },
  panel(c, x, y, w, h, color = '#101b2c', border = '#34485e') {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = 1;
      c.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    }
  }
};


// Stage-local coordinates preserve the established camera, combat lanes and input system.
const FACTORY_AREAS = [
 ['01 / DEAD FREIGHT','廃搬入口',[['surge','raven','goliath'],['ghost','sable','brute','punk']]],
 ['02 / BROKEN ASSEMBLY','停止した製造ライン',[['viper','surge','raven','brute'],['goliath','ghost','sable','surge']]],
 ['03 / BOILER HELL','灼熱のボイラー室',[['brute','viper','surge','sable'],['goliath','goliath','ghost']]],
 ['04 / MUTATION WARD','変異実験区画',[['ghost','raven','viper','surge'],['goliath','sable','brute','viper']]],
 ['05 / FURNACE HEART','炉心の怪物',[['boss','goliath','ghost']]]
].map(([name,jp,waves],i)=>({left:i*1240,right:(i+1)*1240,name,jp,waves}));
// v3.22.0 [SE-221] Sounds of the subway events, synthesized on the spot with Web Audio (no audio files).
// Everything goes through the game's sound-effect volume (sound.seGain) and its limiter. Nothing plays while the
// audio context is not running (before the first key press, in the tests). Each call is logged for the tests.
const MetroSound = {
  buffer: null, log: [], active: new Set(),
  level: 2, // master level of these sounds. Measured on the sound-effect bus: the loudest moment (brake onset) peaks near 0.85 of full scale.
  ready() { return typeof sound !== 'undefined' && !!sound.ctx && !!sound.seGain && !sound.muted && sound.seVol > 0 && sound.ctx.state === 'running'; },
  stopAll() {
    for (const entry of [...this.active]) {
      this.active.delete(entry);
      try {
        const now = entry.source.context.currentTime;
        entry.gain.gain.cancelScheduledValues(now);
        entry.gain.gain.setTargetAtTime(0.0001, now, 0.012);
        entry.source.stop(now + 0.04);
      } catch (_) {}
      for (const n of entry.chain) try { n.disconnect(); } catch (_) {}
    }
  },
  play(name, a = {}) {
    this.log.push(name); if (this.log.length > 200) this.log.shift();
    if (!this.ready() || !this[name + '_']) return false;
    try { this[name + '_'](a); return true; } catch (error) { return false; }
  },
  noise() {
    const c = sound.ctx;
    if (!this.buffer || this.buffer.sampleRate !== c.sampleRate) {
      const n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); let seed = 22222;
      for (let i = 0; i < n; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[i] = seed / 2147483648 - 1; }
      this.buffer = b;
    }
    const source = c.createBufferSource(); source.buffer = this.buffer; source.loop = true; return source;
  },
  osc(type, from, to, dur, delay = 0) {
    const c = sound.ctx, o = c.createOscillator(), t = c.currentTime + .01 + delay; o.type = type;
    o.frequency.setValueAtTime(from, t); if (to && to !== from) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    return o;
  },
  filter(type, from, q = .7, to = 0, dur = 0, delay = 0) {
    const c = sound.ctx, f = c.createBiquadFilter(), t = c.currentTime + .01 + delay; f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(from, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
    return f;
  },
  // source -> filters -> envelope -> pan -> sound-effect bus. `points` are [seconds, level] pairs from the start.
  voice(source, filters, points, pan = 0, delay = 0) {
    const c = sound.ctx, t = c.currentTime + .01 + delay, gain = c.createGain(), panner = c.createStereoPanner();
    let node = source; const chain = [source, ...filters, gain, panner];
    for (const f of filters) { node.connect(f); node = f; }
    node.connect(gain); gain.connect(panner); panner.connect(sound.seGain); panner.pan.value = pan;
    gain.gain.setValueAtTime(.0001, t);
    for (const [at, level] of points) gain.gain.linearRampToValueAtTime(Math.max(.0001, level * this.level), t + at);
    const end = points[points.length - 1][0];
    const entry = { source, gain, chain };
    this.active.add(entry);
    source.onended = () => { this.active.delete(entry); for (const n of chain) try { n.disconnect(); } catch (error) {} };
    source.start(t); source.stop(t + end + .05);
  },
  // Weight of the train: low noise and a sub tone. Swells toward the stop of an arrival; `fall` fades with the speed.
  rumble_({ dur = 3, peak = .5, fall = false }) {
    const shape = fall ? [[.08, peak], [dur * .7, peak * .45], [dur, 0]] : [[dur * .25, peak * .3], [dur * .7, peak], [dur, peak * .35], [dur + .5, 0]];
    this.voice(this.noise(), [this.filter('lowpass', fall ? 300 : 110, .8, fall ? 90 : 300, dur)], shape, fall ? 0 : .25);
    this.voice(this.osc('sine', fall ? 62 : 44, fall ? 34 : 58, dur), [], shape.map(([at, v]) => [at, v * .55]));
  },
  horn_() {
    for (const [freq, pan] of [[311, .3], [392, .18]])
      this.voice(this.osc('sawtooth', freq, freq * .955, .95), [this.filter('lowpass', 1500, .9)], [[.04, .17], [.7, .16], [.95, 0]], pan);
  },
  // Two wheel sets over one rail joint (deep heavy rail weight).
  clack_({ vol = .3 }) {
    for (const delay of [0, .085]) {
      this.voice(this.noise(), [this.filter('bandpass', 580, 1.3)], [[.004, vol], [.085, 0]], .1, delay);
      this.voice(this.osc('sine', 112, 46, .09, delay), [], [[.004, vol * .9], [.10, 0]], .1, delay);
    }
  },
  // Brake blocks on steel: a narrow band of noise and a whine, both sinking as the train slows.
  screech_({ dur = 2, vol = .15 }) {
    this.voice(this.noise(), [this.filter('bandpass', 2400, 9, 1250, dur)], [[.12, vol * 3.2], [dur * .8, vol * 2.4], [dur, 0]], -.1);
    this.voice(this.osc('sawtooth', 1950, 820, dur), [this.filter('bandpass', 1850, 6, 860, dur)], [[.15, vol * .68], [dur * .85, vol * .45], [dur, 0]], .1);
  },
  hiss_() { this.voice(this.noise(), [this.filter('highpass', 2800, .7)], [[.02, .24], [.48, .06], [.95, 0]]); },
  chime_() {
    this.voice(this.osc('sine', 587.3, 0, .42), [], [[.01, .2], [.4, 0]]);
    this.voice(this.osc('sine', 440.0, 0, .52, .3), [], [[.01, .2], [.52, 0]], 0, .3);
  },
  slide_() { this.voice(this.noise(), [this.filter('lowpass', 380, .85, 680, .48)], [[.05, .54], [.38, .42], [.50, 0]]); },
  thunk_({ vol = .4 }) {
    this.voice(this.osc('sine', 78, 30, .34), [], [[.005, vol * 1.15], [.38, 0]]);
    this.voice(this.noise(), [this.filter('lowpass', 240, .8)], [[.004, vol * .78], [.16, 0]]);
  },
  motor_({ dur = 1.7 }) {
    this.voice(this.osc('sawtooth', 68, 250, dur), [this.filter('lowpass', 950, .8)], [[.3, .18], [dur, .24], [dur + .3, 0]], -.15);
    this.voice(this.osc('square', 136, 500, dur), [this.filter('lowpass', 1300, .8)], [[.3, .03], [dur, .045], [dur + .3, 0]], .15);
  },
  alarm_() { for (let i = 0; i < 3; i++) this.voice(this.osc('square', i % 2 ? 660 : 880, 0, .12, i * .13), [this.filter('lowpass', 2600, .7)], [[.006, .18], [.1, .18], [.12, 0]], 0, i * .13); },
  spark_() { this.voice(this.noise(), [this.filter('highpass', 5200, .7)], [[.002, .13], [.045, 0]], -.3); }
};
const RESORT_ENEMIES = {
 coral:{char:4,name:'CORAL',resort:'coral',role:'punk',hp:118,speed:2.65,damage:27,hue:0,score:350},
 sunset:{char:4,name:'SUNSET',resort:'coral',role:'punk',hp:128,speed:2.8,damage:28,hue:45,score:400},
 azure:{char:2,name:'AZURE',resort:'azure',role:'knife',hp:142,speed:2.5,damage:33,hue:0,score:450},
 lagoon:{char:2,name:'LAGOON',resort:'azure',role:'knife',hp:152,speed:2.65,damage:34,hue:110,score:500},
 pearl:{char:5,name:'PEARL',resort:'pearl',role:'brute',hp:184,speed:1.85,damage:40,hue:0,score:600},
 orchid:{char:5,name:'ORCHID',resort:'pearl',role:'brute',hp:198,speed:1.95,damage:41,hue:80,score:650},
 luka:{char:2,name:'LUKA',resort:'luka',role:'knife',hp:1450,speed:3.0,damage:42,hue:0,score:7000,twin:true},
 misha:{char:5,name:'MISHA',resort:'misha',role:'knife',hp:1350,speed:2.8,damage:38,hue:0,score:7000,twin:true}
};
// v3.7.2 [PERF-150] Build the recoloured atlases (SUNSET / LAGOON / ORCHID) while loading. They used to be made by the
// first draw that needed them, which froze the game for about 0.1 s per variant in the middle of stage 3.
BeltArt.ready = BeltArt.ready.then(() => {
  for (const spec of Object.values(RESORT_ENEMIES)) if (spec.hue)
    try {
      BeltArt.beachPalette(spec.resort, spec.hue);
      BeltArt.beachPalette(spec.resort+'-life', spec.hue);
      BeltArt.beachPalette(spec.resort+'-walk', spec.hue);
    } catch (error) { BeltArt.errors.push('palette ' + spec.name + ': ' + error.message); }
});
const RESORT_AREAS = [
 ['01 / SUNLIT PROMENADE','陽光の遊歩道',[['coral','azure','coral','pearl'],['sunset','coral','azure','lagoon'],['pearl','sunset','azure','coral']]],
 ['02 / SAPPHIRE MARINA','サファイア・マリーナ',[['azure','lagoon','coral','sunset'],['pearl','azure','orchid','coral'],['lagoon','sunset','azure','pearl']]],
 ['03 / INFINITY TERRACE','インフィニティ・テラス',[['pearl','orchid','azure','coral'],['lagoon','sunset','pearl','azure'],['orchid','lagoon','sunset','pearl']]],
 ['04 / CORAL GALLERIA','珊瑚色の商店街',[['sunset','lagoon','orchid','coral'],['pearl','azure','sunset','lagoon'],['orchid','pearl','azure','sunset']]],
 ['05 / TWIN CROWN','双冠のプライベートデッキ',[['luka','misha','coral','azure']]]
].map(([name,jp,waves],i)=>({left:i*1432,right:(i+1)*1432,name,jp,waves}));
const METRO_ENEMIES={};
const metroNames=['SCARLET','AMBER','GOLD','LIME','JADE','EMERALD','TEAL','CYAN','AZURE','COBALT','INDIGO','VIOLET','PLUM','MAGENTA','ROSE','CRIMSON'];
for(let c=0;c<6;c++)for(let v=0;v<16;v++)METRO_ENEMIES['metro'+(c*16+v)]={char:c,name:metroNames[v]+' '+CHARACTERS[c].name,role:c===3?'brute':(c===0||c===2||c===5)?'knife':'punk',hp:150+(v%4)*18+(c===3?60:0),speed:c===3?1.65+(v%4)*.12:2.1+(v%4)*.16,damage:30+(v%4)*4+(c===3?6:0),hue:(22.5*v+35+c*9)%360,saturation:1+(v%3)*.1,score:450+(v%4)*70};
const METRO_AREAS=[
 ['01 / DEADLINE PLATFORM','廃駅の改札・ホーム',[[0,4,8,12,16,20]]],
 ['02 / NIGHT CARRIAGES','荒廃した地下鉄車内',[[1,5,9,13,17,21],[2,6,10,14,18,22],[3,7,11,15,19,23]]],
 ['03 / DRIVER CAB','最前車両・運転席',[[0,6,9,15,17,23],[2,4,11,13,18,20]]],
 ['04 / FORBIDDEN TRACKS','廃線の先の賭博場',[[1,7,8,14,19,22],[3,5,10,12,16,21],[0,6,11,15,18,23]]],
 ['05 / IRON SHOGUN','満員の地下闘技場',[['boss',3,14,21]]]
].map(([name,jp,waves],i)=>({left:i*1920,right:(i+1)*1920,name,jp,waves:waves.map((w,wi)=>w.map((k,ki)=>typeof k==='number'?'metro'+(Math.floor(k/4)*16+(k%4+i*3+wi*5+ki*2)%16):k))}));
const STREET_STAGES = [
 {title:'BLACK VEIN',jp:'法の消えた街。鉄門の首領、IRON VOSSを倒せ。',areas:STREET.areas,boss:'voss',bossName:'IRON VOSS',music:5},
 {title:'INFERNAL WORKS',jp:'闇に沈む廃工場。炉心に潜む巨大な怪物を倒せ。',areas:FACTORY_AREAS,boss:'maw',bossName:'FURNACE MAW',music:1},
 {title:'AZURE MIRAGE',jp:'真昼の海辺を支配する双子、ルカとミーシャを倒せ。',areas:RESORT_AREAS,boss:'luka',bossName:'LUKA & MISHA',music:4},
 {title:'DEADLINE EXPRESS',jp:'廃地下鉄の先、地下闘技場の巨漢を倒せ。',areas:METRO_AREAS,boss:'voss',bossName:'OSWALD / IRON SHOGUN',music:3},
 Skyhook.stage
];

const STREET_STARTS = [...STREET_STAGES.map((stage,index)=>({id:index,label:'STAGE '+(index+1),title:stage.title})),
  {id:'bonus',label:'BONUS',title:BreakerYard.stage.title}];
const StreetPalettes = {
  cache: new Map(),
  get(kind) {
    if (this.cache.has(kind)) return this.cache.get(kind);
    const spec = STREET.enemies[kind] || METRO_ENEMIES[kind],
      id = CHARACTERS[spec.char].id,
      result = new Map();
    for (const suffix of ['', '-motion', '-throw', '-locomotion']) {
      const source = FighterSprites.sheets.get(id + suffix);
      if (!source && suffix === '-locomotion') continue; // optional sheet (v3.21.0)
      if (!source) return null;
      const atlas = document.createElement('canvas');
      atlas.width = source.atlas.width;
      atlas.height = source.atlas.height;
      const c = atlas.getContext('2d', { willReadFrequently: true });
      c.drawImage(source.atlas, 0, 0);
      const original = c.getImageData(0, 0, atlas.width, atlas.height);
      c.clearRect(0, 0, atlas.width, atlas.height);
      c.filter = 'hue-rotate(' + spec.hue + 'deg) saturate(.8) brightness(.86)';
      c.drawImage(source.atlas, 0, 0);
      c.filter = 'none';
      const changed = c.getImageData(0, 0, atlas.width, atlas.height),
        a = original.data,
        b = changed.data;
      // Restore warm skin and neutral hair highlights, recoloring only the costume/effects.
      for (let i = 0; i < a.length; i += 4)
        if (
          a[i + 3] &&
          ((a[i] > 65 && a[i] > a[i + 1] * 1.12 && a[i + 1] > a[i + 2] * 1.13) ||
            Math.max(a[i], a[i + 1], a[i + 2]) - Math.min(a[i], a[i + 1], a[i + 2]) < 20)
        ) {
          b[i] = a[i];
          b[i + 1] = a[i + 1];
          b[i + 2] = a[i + 2];
        }
      if (spec.tint) for (let i=0;i<a.length;i+=4) {
        if (a[i+3] && Math.max(a[i],a[i+1],a[i+2]) < 100)
          for(let k=0;k<3;k++) b[i+k] = Math.round(a[i+k]*.65 + spec.tint[k]*.35);
      }
      c.putImageData(changed, 0, 0);
      result.set(suffix, { atlas, ghost: source.ghost });
    }
    if(kind.startsWith('metro')){const old=[...this.cache.keys()].filter(k=>k.startsWith('metro'));if(old.length>=8)this.cache.delete(old[0]);}
    this.cache.set(kind, result);
    return result;
  }
};

// Preload skin/neutral masks once per original sheet; spawning never allocates or scans pixels.
BeltArt.ready=Promise.all([BeltArt.ready,FighterSprites.ready]).then(async()=>{
  FighterSprites.metroMasks=new Map();
  for(const [id,sheet] of FighterSprites.sheets){
    const c=document.createElement('canvas');c.width=sheet.atlas.width;c.height=sheet.atlas.height;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sheet.atlas,0,0);
    const d=g.getImageData(0,0,c.width,c.height),a=d.data;
    for(let i=0;i<a.length;i+=4){const r=a[i],v=a[i+1],b=a[i+2],neutral=Math.max(r,v,b)-Math.min(r,v,b)<35,skin=r>55&&r>=v*.96&&v>b*1.02&&r-v<80;
      if(!neutral&&!skin)a[i+3]=0;
    }g.putImageData(d,0,0);FighterSprites.metroMasks.set(id,c);
    await new Promise(resolve=>setTimeout(resolve,0));
  }
  FighterSprites.metroMasksReady=true;
  for (const kind of Object.keys(STREET.enemies)) {
    if (kind === 'boss') continue;
    StreetPalettes.get(kind);
    await new Promise(resolve => setTimeout(resolve, 0));
  }
});
const MetroCrowd={buffer:null,node:null,
  stop(){
    if(this.node){
      const {source,gain}=this.node;
      try{
        const now=source.context.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(.00001,now,.02);
        source.stop(now+.08);
      }catch(_){}
      this.node=null;
    }
  },
  update(s){
    const ctx=sound.ctx;
    if(!ctx||!sound.seGain||sound.muted||sound.seVol<=0||ctx.state!=='running'){this.stop();return;}
    if(!s||s.stageIndex!==3||s.area!==4||s.owner.isPaused()||s.result||s.finale){this.stop();return;}
    if(this.node)return;
    if(!this.buffer){const rate=22050,n=rate*6,b=ctx.createBuffer(1,n,rate),d=b.getChannelData(0);let seed=77;
      for(let i=0;i<n;i++){const t=i/rate;seed=(seed*1664525+1013904223)>>>0;const noise=seed/2147483648-1;let sum=0;
        for(let j=0;j<12;j++){const phase=(t+j*.47)%2.9,env=Math.pow(Math.max(0,Math.sin(phase/2.9*Math.PI)),3),f=105+j*13+8*Math.sin(t*5+j);sum+=env*(Math.sin(2*Math.PI*f*t)+.4*Math.sin(2*Math.PI*f*3*t)+.2*Math.sin(2*Math.PI*f*7*t));}
        const applause=Math.pow(Math.max(0,Math.sin(t*37)+Math.sin(t*59)-1),8);
        d[i]=Math.tanh(sum*.025+noise*(.05+Math.min(.3,applause*.12)))*Math.min(1,t*5,(6-t)*5);
      }this.buffer=b;
    }
    const source=ctx.createBufferSource();source.buffer=this.buffer;source.loop=true;
    const gain=ctx.createGain();gain.gain.value=.0001;gain.gain.setTargetAtTime(.65,ctx.currentTime,.12);
    source.connect(gain);gain.connect(sound.seGain);
    source.onended=()=>{try{source.disconnect();gain.disconnect();}catch(_){}};
    source.start();this.node={source,gain};
  }
};
class StreetActor extends Fighter {
  constructor(data, x, y, team, id, kind = 'hero') {
    super(data, team === 0 ? 0 : 1, x, team === 0 ? 1 : -1);
    this.y = y;
    this.z = 0;
    this.team = team;
    this.uid = id;
    this.kind = kind;
    this.role = (STREET.enemies[kind] || RESORT_ENEMIES[kind] || METRO_ENEMIES[kind])?.role || kind;
    this.dead = false;
    this.cooldown = team === 0 ? 0 : 45 + (id % 4) * 16;
    this.attack = null;
    this.hold = null;
    this.queue = 0;
    this.chain = 0;
    this.chainHit = false;
    this.comboTTL = 0;
    this.flashTimer = 0;
    this.vz = 0;
    this.knockX = 0;
    this.weapon = 0;
    this.scale = kind === 'boss' ? 1.26 : 1;
    this.hue = 0;
    this.label = data.name;
    this.jumpHits = new Set();
    this.risingCooldown = 0;
    this.airAttacked = false;
    this.brakeTicks = 0;
    this.bossGrabImmune = 0;
    this.koSpoken = false;
    this.grappleBonus = 1;
    if (team === 0) {
      this.maxHp = Math.round(data.maxHp * 0.62);
      this.hp = this.maxHp;
      this.speed = data.walk * 0.66 + (data.id === 'titan' ? 0.35 : 0);
      this.power = 0.82 + data.stats[0] * 0.065;
      this.reach = data.weapon === 'greatsword' ? 116 : data.weapon === 'rapier' ? 108 : (data.weapon === 'katana' || data.weapon === 'fan') ? 104 : 96;
      this.grappleBonus = data.id === 'titan' ? 1.18 : 1;
    } else {
      const spec = STREET.enemies[kind] || RESORT_ENEMIES[kind] || METRO_ENEMIES[kind];
      Object.assign(this, {
        maxHp: spec.hp,
        hp: spec.hp,
        speed: spec.speed,
        damage: spec.damage,
        hue: spec.hue,
        label: spec.name,
        value: spec.score
      });
      if(spec.resort) { this.resort=spec.resort; this.resortHue=spec.hue; this.twin=spec.twin?kind:null; if(this.twin){this.kind='boss';this.scale=1.08;} }
      else if(kind.startsWith('metro')){this.metroHue=spec.hue;this.metroSaturation=spec.saturation;}
      else this.streetPalette = StreetPalettes.get(kind);
    }
    this.hudHp = this.hp;
    this.hudHold = 0;
  }
  pose(state) {
    this.state = state;
    this.f = 0;
    this.attack = null;
  }
  poseNudge(id, suffix, frame, state) { return BeltArt.heroNudge(id, suffix, frame, state); }
  walkCell(back) { return BeltArt.heroWalkCell(this.data.id, this.gait, back, BeltArt.walkHold + (this.data.id === 'titan' ? 1 : 0)); }
  walkTo(nextX, nextY, rushing = false) {
    const stride = Math.hypot(nextX-this.x, (nextY-this.y)/.64);
    const moving = stride > .01;
    const retreat = (nextX-this.x)*this.facing < -.01;
    if (moving) this.gait = this.state !== 'WALK_F' ? 0 : (this.gait || 0) + stride/this.speed;
    this.walkBack = moving && retreat;
    this.x = nextX;
    this.y = nextY;
    this.rush = moving && rushing && !retreat;
    this.state = moving ? 'WALK_F' : 'IDLE';
  }
  speak(event, priority = 40) {
    if (this.alien && (event.startsWith('hurt') || event === 'pain' || event === 'grabbed' || event === 'thrown' || event === 'throw_impact')) {
      fighterVoice.play('vesper', 'pain', 1, priority);
      return;
    }
    if (!this.monster && !this.alien) {
      const ch = this.team === 0 ? 0 : 1;
      const ev = (event === 'hurt0' || event === 'heavy1' || event === 'light0') && fighterVoice.next
        ? fighterVoice.next(this.data.id, event.replace(/[01]$/, ''), ch)
        : event;
      fighterVoice.play(this.data.id, ev, ch, priority);
    }
  }
  render(c) {
    c.save();
    c.translate(Math.round(this.x), Math.round(this.y));
    if (this.dead && this.f > 30) c.globalAlpha = Math.max(0, 1 - (this.f - 30) / 40);
    if (!(this.state === 'DROP' && this.dropDelay > 0)) {
      const sScale = Math.max(0.25, 1 - this.z / 700);
      c.fillStyle = 'rgba(0,0,0,.46)';
      c.beginPath();
      c.ellipse(0, 0, (this.alien ? 63 : 34) * this.scale * sScale, (this.alien ? 13 : 9) * this.scale * sScale, 0, 0, Math.PI * 2);
      c.fill();
      if (this.team === 0 && !this.dead) {
        c.strokeStyle = this.data.color || '#6ce8ff';
        c.globalAlpha *= 0.42;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(0, 0, 38 * sScale, 10.5 * sScale, 0, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = this.dead && this.f > 30 ? Math.max(0, 1 - (this.f - 30) / 40) : 1;
      }
    }
    c.translate(0, -this.z);
    const breathY = this.state === 'IDLE' && !this.dead && !this.alien ? 1 + Math.sin(this.animTick * 0.085) * 0.012 : 1;
    c.scale(this.scale, this.scale * breathY);
    const state =
      this.state === 'HOLD'
        ? 'THROWING'
        : this.state === 'DEAD'
          ? 'KNOCKDOWN'
          : this.state === 'HIT_STAND' && this.z > 0
            ? 'HIT_AIR'
          : this.state === 'WINDUP'
            ? 'ATK_H'
            : this.state === 'CHARGE'
              ? 'DASH_F'
              : this.state === 'SLAM'
                ? 'SP_1'
                : this.state === 'DROP'
                  ? 'JUMP'
                  : this.team === 0 && this.state === 'ATK_C_L' && !this.weapon
                    ? 'ATK_H'
                    : this.state;
    const poseFrame = this.state === 'WINDUP' ? 4 : (this.team === 0 && this.state === 'ATK_C_L' && !this.weapon) ? Math.min(13, this.f + 4) : this.f;
    if (!(this.alien && Skyhook.creature(this,c)) && !BeltArt.drawBurn(this, c) &&
        !(this.team === 0 && BeltArt.drawRising(this, c)) &&
        !(this.team === 0 && BeltArt.drawDash(this, c)) &&
        !(this.resort && BeltArt.drawResortActor(this,c)) &&
        !(this.kind === 'boss' && BeltArt.drawBoss(this, c, state, poseFrame)))
      this.drawBody(c, 0, 0, this.facing, this.state === 'WALK_F' && this.walkBack ? 'WALK_B' : this.state === 'STREET_DASH' ? 'DASH_F' :
        this.state === 'DASH_ATTACK' ? 'ATK_H' : state, poseFrame, false);
    c.filter = 'none';
    if (this.team === 0) BeltArt.drawFlameDash(this, c);
    if (this.monster) BeltArt.drawMonsterBreath(this, c);
    if (this.weapon > 0) {
      c.save();
      const swinging = this.attack && this.f >= this.attack.active - 2 && this.f <= this.attack.until + 3;
      const swingProg = swinging ? STREET.clamp((this.f - (this.attack.active - 2)) / Math.max(1, this.attack.until - this.attack.active + 5), 0, 1) : 0;
      const pipeAngle = swinging ? -0.55 + swingProg * 2.25 : this.state === 'STREET_DASH' ? 1.15 : 0.55;
      c.translate(this.facing * (swinging ? 38 : 30), swinging ? -78 : -70);
      c.rotate(this.facing * pipeAngle);
      if (!BeltArt.drawPipe(c)) {
        c.fillStyle = '#bfcbd6';
        c.fillRect(-4, -65, 8, 83);
        c.fillStyle = '#5b7286';
        c.fillRect(-4, 5, 8, 18);
      }
      c.restore();
    }
    c.restore();
    if (this.state === 'WINDUP') STREET.text(c, '!', this.x, this.y - 223 * this.scale, 28, '#ff755c', 'center', '900', true);
  }
}

class NeonUprising {
  constructor(owner, index, stage = 0, carry = null) {
    this.bonus = stage === 'bonus' ? new BreakerYard() : null;
    this.lift = stage === 4 ? new Skyhook() : null;
    this.stageIndex = this.bonus ? -1 : Number.isInteger(stage) && STREET_STAGES[stage] ? stage : 0;
    this.stage = this.bonus ? BreakerYard.stage : STREET_STAGES[this.stageIndex];
    this.owner = owner;
    this.character = index;
    if(this.stageIndex===3){this.metroPaletteOffset=((owner.metroRuns||0)*4)%16;owner.metroRuns=(owner.metroRuns||0)+1;}
    this.tick = 0;
    this.resetDashTap();
    this.nextId = 1;
    this.area = 0;
    this.wave = 0;
    this.player = new StreetActor(CHARACTERS[index], 230, 552, 0, 0);
    this.enemies = [];
    this.twins=[]; this.twinVolley=[]; this.twinNext=0; this.twinRound=0;
    this.hudTarget = null;
    this.hudTargetUntil = 0;
    this.items = [];
    this.props = [];
    this.particles = [];
    this.popups = [];
    this.score = 0;
    this.kills = 0;
    this.lives = 3;
    this.extended = false;
    this.extendTier = 0;
    this.shockwaves = [];
    this.burstFlash = 0;
    this.goCuePlayed = false;
    this.bestScore = 0;
    try { this.bestScore = Number(localStorage.getItem('neon_uprising_best') || 0) || 0; } catch (_) {}
    this.camera = 0;
    this.backWall = 60;
    this.gate = this.stage.areas[0].right - 65;
    this.locked = true;
    this.wait = 0;
    this.timer = 150 * 60;
    this.hitstop = 0;
    this.shake = 0;
    this.grapple = null;
    this.intro = 150;
    this.bossIntro = 0;
    this.finale = null;
    this.result = null;
    this.resultTick = 0;
    this.combo = 0;
    this.comboTime = 0;
    for (let i = 0; !this.bonus && !this.lift && i < 5; i++) {
      const base = this.stage.areas[i].left;
      this.props.push(
        { x: base + 465, y: 470, hp: 48, type: 'crate', loot: 'food', id: 'box' + i },
        { x: base + 960, y: 603, hp: 48, type: 'barrel', loot: i % 2 ? 'cash' : 'pipe', id: 'barrel' + i }
      );
    }
    if (carry) { this.score=carry.score; this.kills=carry.kills; this.lives=carry.lives; this.extended=carry.extended; this.extendTier=carry.extendTier||(carry.extended?1:0); }
    if(this.stageIndex===2) for(const prop of this.props) prop.resort=true;
    if(this.bonus){ this.player.x=335; this.intro=84; this.gate=W-60; }
    else if(this.lift){this.player.x=-62;this.intro=98;this.timer=180*60;}
    else this.spawnWave();
    sound.playBGM(this.stage.music);
    this.player.speak('select', 60);
  }
  // v3.22.0 [EVENT-220] Subway events of stage 4, rebuilt on physical motion.
  // arrival: the train enters at speed and brakes at a constant rate (speed falls linearly to zero at the door mark),
  //          its body rocks once on the springs, the doors open after a beat, the hero boards at walking speed, the
  //          doors close and the train pulls out with constant acceleration before the cut.
  // stop   : emergency brake inside the train. The train runs to the left (the tunnel lights pass to the right), so
  //          everything loose is carried to the left: the camera, the hero and the props. Speed falls linearly.
  // Every frame number is fixed when the event begins (they depend only on the hero's walking speed), so the event
  // has a known length (e.total). Sounds are cues fired on fixed frames (MetroSound).
  beginMetroEvent(kind){
    this.breakGrab();this.resetDashTap();input.keys={};input.clear();
    const p=this.player,area=this.areaData();
    p.z=0;p.vz=0;p.vy=0;this.rising=null;this.popups=[];
    const e={kind,f:0,startTick:this.tick,fromArea:this.area,doorWorld:area.left+1180,walkX:p.x,walkY:p.y,swapped:false};
    if(kind==='arrival'){
      e.enter=50;e.brake=170;e.stopAt=e.enter+e.brake;
      e.waitX=e.doorWorld-150;e.waitY=505;e.doorY=448;
      e.hissAt=e.stopAt+6;e.chimeAt=e.stopAt+30;e.openAt=e.stopAt+44;e.openEnd=e.openAt+30;
      e.boardAt=e.openEnd+8;e.boardEnd=e.boardAt+Math.ceil(Math.hypot(e.doorWorld-e.waitX,(e.waitY-e.doorY)/.64)/p.speed);
      e.closeAt=e.boardEnd+22;e.closeEnd=e.closeAt+28;e.departAt=e.closeEnd+18;
      e.fade=e.departAt+70;e.cut=e.fade+34;e.total=e.cut+56;e.wind=0;e.clack=0;e.boarded=false;
    }else if(kind==='stop'){
      e.brakeAt=24;e.brake=150;e.stopAt=e.brakeAt+e.brake;e.recover=e.stopAt+34;e.cam0=this.camera;e.slide0=3.6;e.decay=.955;
      let x=p.x;for(let t=0;t<e.brake;t++)x=Math.max(this.backWall+8,x-e.slide0*Math.pow(e.decay,t));
      e.exitX=area.right-130;
      e.fade=e.recover+Math.max(20,Math.ceil((e.exitX-x)/p.speed)-12);e.cut=e.fade+34;e.total=e.cut+56;
    }else Object.assign(e,{fade:42,cut:72,total:128});
    this.metroEvent=e;
    p.pose('IDLE');if(kind!=='arrival'&&kind!=='stop')sound.playUI('cursor');
  }
  // Where the train is, in world px, on frame f of the arrival.
  metroTrainX(f,width){
    const e=this.metroEvent,rest=e.doorWorld-width*.516,start=e.fromArea*1920+2200;
    const u=STREET.clamp((f-e.enter)/e.brake,0,1);
    let x=rest+(start-rest)*(1-u)*(1-u);
    // The body leans on its springs as it stops: forward, back, and still within half a second.
    if(f>=e.stopAt){const t=f-e.stopAt;x-=4*Math.exp(-t/8)*Math.sin(t*.5);}
    if(f>e.departAt){const d=f-e.departAt;x-=.11*d*d;}
    return x;
  }
  metroTrainSpeed(){
    const e=this.metroEvent,box=BeltArt.trainFrames?.[0];if(!e||e.kind!=='arrival'||!box)return 0;
    const width=box.w/box.h*390;return Math.abs(this.metroTrainX(e.f,width)-this.metroTrainX(e.f-1,width));
  }
  metroTrainLayout(){
    const e=this.metroEvent,box=BeltArt.trainFrames?.[0];if(!e||!box)return null;
    const height=390,width=box.w/box.h*height,ease=t=>{t=STREET.clamp(t,0,1);return t*t*(3-2*t);};
    const open=e.f<e.openAt?0:e.f<e.closeAt?ease((e.f-e.openAt)/(e.openEnd-e.openAt)):1-ease((e.f-e.closeAt)/(e.closeEnd-e.closeAt));
    return {x:this.metroTrainX(e.f,width),rest:e.doorWorld-width*.516,y:440-height*.77,w:width,h:height,open,doorX:e.doorWorld};
  }
  // How fast the braking train still runs inside the cars: 1 = cruising, 0 = stopped.
  metroBrakeSpeed(){const e=this.metroEvent;if(!e||e.kind!=='stop')return 1;return 1-STREET.clamp((e.f-e.brakeAt)/e.brake,0,1);}
  // Distance the train has run, in ticks at cruising speed. The tunnel lights of the cars are drawn from it.
  metroTravel(){
    const e=this.metroEvent;if(!e||e.kind!=='stop')return this.tick;
    const u=STREET.clamp(e.f-e.brakeAt,0,e.brake);return e.startTick+Math.min(e.f,e.brakeAt)+u-u*u/(2*e.brake);
  }
  // Screen shake of the two events, in px. It follows the speed of the train and stops with it.
  metroShake(){
    const e=this.metroEvent;if(!e||e.swapped)return [0,0];
    if(e.kind==='arrival'){const speed=this.metroTrainSpeed();if(speed<.05)return [0,0];const amp=Math.min(3,speed/22*3);return [Math.sin(e.f*1.3)*amp*.5,Math.cos(e.f*1.9)*amp];}
    if(e.kind==='stop'){
      const v=this.metroBrakeSpeed(),on=e.f>=e.brakeAt&&e.f<e.stopAt?1:0,s=e.f-e.stopAt;
      const thump=s>=0?6*Math.exp(-s/5)*Math.cos(s*.9):0;
      return [on*v*1.2*Math.sin(e.f*2.3),on*(.6+v*2)*Math.sin(e.f*1.7)+thump];
    }
    return [0,0];
  }
  metroFade(){const e=this.metroEvent;if(!e)return 0;
    if(e.f<e.fade)return 0;if(e.f<e.cut)return (e.f-e.fade)/(e.cut-e.fade);
    if(e.f<e.cut+12)return 1;return STREET.clamp((e.total-e.f)/(e.total-e.cut-12),0,1);
  }
  // One frame of walking (or running when far away) toward a point, at the hero's own speed. True on arrival.
  metroStep(x,y,canRun=false){
    const p=this.player,dx=x-p.x,dy=(y-p.y)/.64,d=Math.hypot(dx,dy);
    if(d<.5){if(p.state!=='IDLE')p.pose('IDLE');return true;}
    const run=canRun&&d>260,v=Math.min(d,p.speed*(run?STREET.dash.speed:1));
    if(Math.abs(dx)>2)p.facing=dx>0?1:-1;
    const nx=p.x+dx/d*v,ny=p.y+dy/d*v*.64;
    if(run){if(p.state!=='STREET_DASH')p.pose('STREET_DASH');else p.f++;p.x=nx;p.y=ny;}
    else{if(p.state==='STREET_DASH')p.pose('IDLE');p.walkTo(nx,ny);}
    p.animTick++;return false;
  }
  updateMetroEvent(){
    const e=this.metroEvent;e.f++;this.tick++;
    for(const pt of this.particles){pt.x+=pt.vx;pt.y+=pt.vy;pt.vy+=.38;pt.life--;}
    this.particles=this.particles.filter(pt=>pt.life>0);
    if(!e.swapped){
      const p=this.player;
      if(e.kind==='arrival'){
        const speed=this.metroTrainSpeed();
        if(e.f===1)MetroSound.play('rumble',{dur:e.stopAt/60,peak:.55});
        if(e.f===e.enter+10)MetroSound.play('horn');
        if(e.f===e.enter+70)MetroSound.play('screech',{dur:(e.stopAt-e.f)/60,vol:.13});
        if(e.f===e.stopAt)MetroSound.play('thunk',{vol:.35});
        if(e.f===e.hissAt)MetroSound.play('hiss');
        if(e.f===e.chimeAt||e.f===e.closeAt-16)MetroSound.play('chime');
        if(e.f===e.openAt||e.f===e.closeAt)MetroSound.play('slide');
        if(e.f===e.openEnd||e.f===e.closeEnd)MetroSound.play('thunk',{vol:.28});
        if(e.f===e.departAt){MetroSound.play('motor',{dur:(e.cut-e.f)/60});MetroSound.play('rumble',{dur:(e.cut-e.f)/60,peak:.4});}
        // Rail joints: one double knock for every 230 px the train covers.
        e.clack+=speed;if(e.clack>=230){e.clack-=230;MetroSound.play('clack',{vol:Math.min(.5,.12+speed/50)});}
        e.wind+=speed*.6;
        if(e.f<e.boardAt){if(this.metroStep(e.waitX,e.waitY,true))p.facing=1;}
        else if(!e.boarded){if(this.metroStep(e.doorWorld,e.doorY)||e.f>=e.boardEnd){e.boarded=true;p.x=e.doorWorld;p.y=e.doorY;p.pose('IDLE');p.facing=1;}}
        const target=STREET.clamp(p.x-480,e.fromArea*1920,e.fromArea*1920+640);
        this.camera+=(target-this.camera)*.065;
      }else if(e.kind==='stop'){
        const t=e.f-e.brakeAt,left=this.backWall+8;
        if(e.f===1)MetroSound.play('alarm');
        if(t===0){MetroSound.play('thunk',{vol:.5});MetroSound.play('screech',{dur:e.brake/60,vol:.2});MetroSound.play('rumble',{dur:e.brake/60,peak:.5,fall:true});}
        if(t>0&&e.f<e.stopAt&&t%9===4&&this.metroBrakeSpeed()>.25)MetroSound.play('spark');
        if(e.f===e.stopAt)MetroSound.play('thunk',{vol:.6});
        if(e.f===e.stopAt+8)MetroSound.play('hiss');
        if(t>=0&&e.f<e.stopAt){
          // Inertia: the hero is carried toward the front of the train, catches the slide with back steps, then braces.
          const slide=e.slide0*Math.pow(e.decay,t),nx=Math.max(left,p.x-slide);
          p.facing=1;
          if(t<14){if(t===0)p.pose('HIT_STAND');else p.f++;p.x=nx;}
          else if(slide>.9)p.walkTo(nx,p.y);
          else{if(p.state!=='CROUCH')p.pose('CROUCH');else p.f++;p.x=nx;}
          p.animTick++;
          const area=this.areaData();
          if(t>5)for(const q of this.props)if(q.hp>0&&q.x>=area.left&&q.x<=area.right)q.x=Math.max(this.backWall+20,q.x-slide*1.25);
        }else if(e.f>=e.stopAt&&e.f<e.recover){if(e.f===e.stopAt+16)p.pose('IDLE');else if(p.state==='CROUCH')p.f++;}
        else if(e.f>=e.recover){
          const dx=Math.min(p.speed,Math.max(0,e.exitX-p.x));
          if(dx>.01){p.facing=1;p.walkTo(p.x+dx,p.y+(470-p.y)*.04);p.animTick++;}else if(p.state!=='IDLE')p.pose('IDLE');
        }
        // The camera is carried the same way and comes back when the train has stopped.
        const s=e.f-e.stopAt,lurch=t<0?0:s<0?16*(1-Math.exp(-t/7)):16*Math.exp(-s/6)*Math.max(0,Math.cos(s*.5));
        this.camera=STREET.clamp(e.cam0-lurch,this.areaData().left,this.areaData().right-W);
      }else{p.facing=1;p.walkTo(p.x+3,p.y);p.animTick++;}
    }
    if(e.f===e.cut){
      e.swapped=true;this.area=e.fromArea+1;this.wave=0;
      this.backWall=this.areaData().left+45;this.gate=this.areaData().right-65;
      this.camera=this.areaData().left;this.player.x=this.areaData().left+90;this.player.y=550;this.player.pose('IDLE');
      this.player.invuln=90;this.enemies=[];this.items=[];this.particles=[];this.popups=[];this.timer=9000;
    }
    if(e.swapped&&e.f>e.cut+12){const u=STREET.clamp((e.f-e.cut-12)/(e.total-e.cut-12),0,1);this.player.facing=1;this.player.walkTo(this.areaData().left+90+140*u,this.player.y);this.player.animTick++;}
    if(e.f>=e.total){this.player.pose('IDLE');this.metroEvent=null;input.keys={};input.clear();this.spawnWave();}
  }
  drawMetroTrain(c){
    const e=this.metroEvent;if(!e||e.kind!=='arrival'||e.swapped)return;
    const r=this.metroTrainLayout(),image=BeltArt.images.get('subway-train'),frames=BeltArt.trainFrames;
    if(!r||!image)return;
    const speed=this.metroTrainSpeed(),left=e.fromArea*1920;
    c.save();c.translate(-Math.round(this.camera),0);c.beginPath();c.rect(left+180,40,1740,406);c.clip();
    // Headlight on the tunnel wall before the train is in sight, growing as it comes.
    if(e.f>12&&e.f<e.stopAt&&r.x>left+1500){
      const k=STREET.clamp((e.f-12)/(e.enter+20),0,1),g=c.createLinearGradient(left+1920,0,left+1920-900*k,0);
      g.addColorStop(0,'rgba(255,236,190,'+(.34*k)+')');g.addColorStop(1,'rgba(255,236,190,0)');
      c.fillStyle=g;c.fillRect(left+1020,150,900,296);
    }
    const a=frames[0],b=frames[1];c.drawImage(image,a.x,a.y,a.w,a.h,r.x,r.y,r.w,r.h);
    const half=r.w*.075*r.open,doorX=e.doorWorld+(r.x-r.rest),doorTop=r.y+r.h*.19,doorH=r.h*.61;
    if(r.open>0){c.save();c.beginPath();c.rect(doorX-half,doorTop,half*2,doorH);c.clip();c.drawImage(image,b.x,b.y,b.w,b.h,r.x,r.y,r.w,r.h);
      // Once aboard the hero stands inside the car: behind the door leaves, and carried along when the train leaves.
      if(e.boarded){c.translate(r.x-r.rest,0);this.player.render(c);c.fillStyle='rgba(24,14,6,.22)';c.fillRect(e.doorWorld-half-2,doorTop,half*2+4,doorH);}
      c.restore();}
    // Headlight of the moving train: a glow at its nose and a beam along the track ahead of it.
    if(speed>.3){
      const nx=r.x+34,ny=r.y+r.h*.66,k=Math.min(1,speed/8);
      c.save();c.globalCompositeOperation='lighter';
      const beam=c.createLinearGradient(nx,0,nx-620,0);beam.addColorStop(0,'rgba(255,232,180,'+(.3*k)+')');beam.addColorStop(1,'rgba(255,232,180,0)');
      c.fillStyle=beam;c.beginPath();c.moveTo(nx,ny-14);c.lineTo(nx-620,ny-110);c.lineTo(nx-620,ny+70);c.lineTo(nx,ny+14);c.fill();
      const glow=c.createRadialGradient(nx,ny,2,nx,ny,120);glow.addColorStop(0,'rgba(255,244,214,'+(.75*k)+')');glow.addColorStop(1,'rgba(255,244,214,0)');
      c.fillStyle=glow;c.fillRect(nx-120,ny-120,240,240);c.restore();
    }
    c.restore();
    // Restore near platform edge over the wheels: the train remains behind the platform.
    const board=BeltArt.metroBoards.get(0);if(board)c.drawImage(board,0,446,1920,195,-Math.round(this.camera),446,1920,195);
    // Draught of the passing train: dust carried along the platform, as fast and as dense as the train is fast.
    if(speed>1.5){
      c.save();c.strokeStyle='rgba(226,216,196,'+Math.min(.34,speed/50)+')';c.lineWidth=2;c.beginPath();
      for(let n=0;n<16;n++){
        const x=((n*211.7-e.wind)%1500+1500)%1500-110,y=452+(n*47.3)%150,len=6+speed*1.5;
        c.moveTo(x,y);c.lineTo(x+len,y-(n%3-1));
      }
      c.stroke();c.restore();
    }
  }
  drawMetroEvent(c){const e=this.metroEvent;if(!e)return;
    if(e.kind==='stop'&&!e.swapped){
      const v=this.metroBrakeSpeed(),braking=e.f>=e.brakeAt&&e.f<e.stopAt;
      // Car lights flicker while the brakes bite, then settle to the dim red emergency lighting.
      if(braking){const n=Math.floor(e.f/3),h=Math.sin(n*12.9898)*43758.5453,r=h-Math.floor(h);if(r>.58){c.fillStyle='rgba(4,6,10,'+(.1+.2*v)+')';c.fillRect(0,0,W,641);}}
      if(e.f<e.recover+30){c.fillStyle='rgba(255,55,25,'+(.05+.04*Math.sin(e.f*.4))+')';c.fillRect(0,0,W,641);}
    }
    const bar=Math.min(1,e.f/20,(e.total-e.f)/20)*48;c.fillStyle='#050910';c.fillRect(0,0,W,bar);c.fillRect(0,641-bar,W,bar);
    const title=e.kind==='arrival'?(e.f<e.stopAt?'DEADLINE EXPRESS / ARRIVING':e.f<e.closeAt?'BOARD THE TRAIN':e.f<e.departAt?'DOORS CLOSING':'DEPARTING'):e.kind==='stop'?(e.f<e.recover?'EMERGENCY BRAKE':'EXIT TO THE TRACKS'):e.kind==='resort'?'AZURE MIRAGE / '+this.stage.areas[Math.min(e.fromArea+1,4)].name:e.fromArea===1?'THROUGH THE GANGWAY':'ENTER THE IRON PIT';
    c.save();c.globalAlpha=STREET.clamp(bar/48,0,1);STREET.text(c,title,W/2,622,17,'#e6d7b3','center');c.restore();
    const alpha=this.metroFade();if(alpha){c.fillStyle='rgba(3,6,10,'+alpha+')';c.fillRect(0,0,W,641);}
  }
  areaData() {
    return this.stage.areas[this.area];
  }
  alive() {
    return this.enemies.filter((e) => !e.dead && e.hp > 0);
  }
  announce(text, color = '#f5b864') {
    this.popups.push({ x: STREET.clamp(this.player.x, this.camera + 160, this.camera + W - 160), y: this.player.y - 220, text, color, life: 90 });
  }
  spawnWave() {
    if(this.lift){this.lift.spawn(this);return;}
    const area = this.areaData(),
      types = area.waves[this.wave];
    this.locked = true;
    types.forEach((kind, i) => {
      if(this.stageIndex===3&&kind.startsWith('metro')){const n=Number(kind.slice(5));kind='metro'+(Math.floor(n/16)*16+(n%16+this.metroPaletteOffset)%16);}
      const fromLeft = this.wave > 0 && i % 2 === 0;
      const rightEdge = this.wave > 0 ? Math.min(area.right - 95, this.camera + W - 70 - i * 48) : Math.min(area.right - 95, Math.max(this.player.x + 370, this.camera + 1050) - i * 85);
      const x = fromLeft
        ? Math.max(this.backWall + 35, this.camera + 60 + i * 40)
        : Math.max(this.backWall + 140, rightEdge);
      const e = this.spawnEnemy(kind, x, 470 + ((i * 67) % 150));
      e.cooldown = 80 + i * 14;
    });
    if (types.includes('luka')) {
      this.startTwinIntro(); sound.playBGM(6); sound.playCue('boss');
    } else if (types.includes('boss')) {
      this.bossIntro = this.voiceFrames(this.stage.boss, 'intro', 4);
      fighterVoice.stopAll();
      fighterVoice.play(this.stage.boss, 'intro', 1, 150);
      sound.playBGM(6);
      sound.playCue('boss');
      // Entrance name and threat are shown in the fixed dialogue panel.
    }
  }
  spawnEnemy(kind, x, y) {
    const e = new StreetActor(CHARACTERS[(STREET.enemies[kind] || RESORT_ENEMIES[kind] || METRO_ENEMIES[kind]).char], x, y, 1, this.nextId++, kind);
    if (kind === 'boss' && this.stageIndex === 1) {
      e.monster=true; e.label=this.stage.bossName; e.scale=1.85;
      e.hp=e.maxHp=e.hudHp=2300; e.damage=70; e.speed=1.7; e.value=10000;
    }
    if(kind==='boss'&&this.stageIndex===3){e.armored=true;e.resort='warlord';e.streetPalette=null;e.label=this.stage.bossName;e.scale=1.55;e.hp=e.maxHp=e.hudHp=2700;e.damage=78;e.value=14000;}
    if(e.twin)this.twins.push(e);
    this.enemies.push(e);
    return e;
  }
  effects(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
      const angle = i * 2.399 + this.tick * 0.31;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * (2 + (i % 5)),
        vy: Math.sin(angle) * 4 - 3,
        life: 20 + (i % 10),
        color
      });
    }
  }
  addScore(n) {
    this.score += n;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try { localStorage.setItem('neon_uprising_best', String(this.bestScore)); } catch (_) {}
    }
    const tiers = [20000, 80000, 160000, 250000];
    if (this.extended && this.extendTier === 0) this.extendTier = 1;
    while (this.extendTier < tiers.length && this.score >= tiers[this.extendTier]) {
      this.extendTier++;
      this.extended = true;
      if (this.lives < 9) this.lives++;
      this.announce('1UP!', '#78e8bd');
      sound.playCue('extend');
    }
  }
  nextExtendScore() {
    const tiers = [20000, 80000, 160000, 250000];
    return tiers[this.extendTier] || null;
  }
  update() {
    this.lift?.motor(!this.owner.isPaused()&&!this.result&&!this.finale&&this.lift.height>0);
    if (this.owner.isPaused()) {MetroCrowd.stop();return;}
    if(this.bonus){this.bonus.update(this);return;}
    MetroCrowd.update(this);
    if (this.result) {
      this.resultTick++;
      if (this.resultTick > 45 && STREET.press('Enter', 'KeyJ', 'KeyZ', 'Space')){
        if(this.result==='clear' && this.lift)this.owner.openHub();
        else this.owner.startStreet(this.character, this.result === 'clear' ? (this.stageIndex===3?'bonus':this.stageIndex+1) : this.stageIndex, this.result === 'clear' ? this : null);
      }
      return;
    }
    if (this.finale) { this.updateFinale(); return; }
    if(this.metroEvent){this.updateMetroEvent();return;}
    this.tick++;
    if (this.intro > 0) {
      if(this.lift)this.lift.board(this);
      this.intro--;
      return;
    }
    if (this.bossIntro > 0) {
      this.bossIntro--;
      if(this.stageIndex===2 && this.bossIntro===this.twinMishaAt) { this.twinIntroSpeaker='misha'; fighterVoice.play('misha','intro',1,150); }
      return;
    }
    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }
    if (this.shake > 0) this.shake *= 0.82;
    if (this.lift) { this.lift.height += .8; if (this.lift.bossBanner > 0) this.lift.bossBanner--; }
    for (const sw of this.shockwaves) { sw.age++; sw.r = sw.maxR * (0.18 + 0.82 * Math.sqrt(sw.age / sw.maxAge)); }
    this.shockwaves = this.shockwaves.filter((sw) => sw.age < sw.maxAge);
    if (this.comboTime > 0) this.comboTime--;
    else this.combo = 0;
    this.timer--;
    if (this.timer <= 0 && !this.player.dead) {
      this.breakGrab();
      this.player.hp = 0;
      this.kill(this.player);
      this.announce('TIME OUT', '#ff765c');
    }
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const p of this.popups) {
      p.y -= 0.35;
      p.life--;
    }
    this.popups = this.popups.filter((p) => p.life > 0);
    for (const item of this.items) item.age++;
    if (this.grapple) this.updateGrab();
    this.updateActor(this.player);
    for (const e of this.enemies) this.updateActor(e);
    if (this.finale) return;
    this.enemies = this.enemies.filter((e) => !(e.dead && e.f > 70));
    if (!this.player.dead) this.playerInput();
    if (this.finale) return;
    for (const e of this.enemies) if (!e.dead) this.enemyAI(e);
    if(this.stageIndex===2) { this.updateTwinProjectiles(); this.coordinateTwins(); }
    if(this.lift)this.lift.projectiles(this);
    this.resolveBodies();
    if (this.player.dead && this.player.f >= 100) this.respawn();
    if (!this.alive().length && this.locked) {
      if (++this.wait >= 75) {
        this.wait = 0;
        this.wave++;
        if (this.wave < this.areaData().waves.length) this.spawnWave();
        else if (this.area === 4 || this.lift) this.finish(true);
        else {
          this.locked = false;
          this.gate = this.areaData().right + 300;
          if (!(this.stageIndex === 3 && this.area === 0)) {
            this.announce('GO →', '#74e9d0');
            sound.playCue('go');
          }
          this.addScore(500);
        }
      }
    }
    if(this.stageIndex===2&&!this.locked&&this.area<4&&this.player.x>=this.areaData().right-230){this.beginMetroEvent('resort');return;}
    if(this.stageIndex===3&&!this.locked&&this.area<4){
      if(this.area===0||(this.area===2&&this.player.x>=this.areaData().right-480)||this.player.x>=this.areaData().right-230){this.beginMetroEvent(this.area===0?'arrival':this.area===2?'stop':'passage');return;}
    }
    if (this.stageIndex<2 && !this.locked && this.player.x >= this.areaData().right + 110) {
      this.area++;
      this.wave = 0;
      this.backWall = this.areaData().left + 45;
      this.gate = this.areaData().right - 65;
      this.timer = 150 * 60;
      this.spawnWave();
    }
    // Resort and metro use world-anchored rooms; camera and floor always move together.
    if(this.stageIndex>=2){
      const target=STREET.clamp(this.player.x-450,this.areaData().left,this.areaData().right-W);
      const delta=Math.max(0,target-this.camera);this.camera+=Math.min(delta,Math.max(.2,delta*.16));
    }else{
      const cap=this.areaData().right-W+70;
      this.camera=Math.max(this.camera,STREET.clamp(this.player.x-450,0,Math.max(0,this.locked?cap:STREET.width-W)));
    }
    this.backWall = this.stageIndex === 3 ? this.areaData().left + 45 : Math.max(this.backWall, this.camera + 40);
    this.player.x = STREET.clamp(this.player.x, this.backWall, this.gate);
  }
  updateActor(a) {
    // Delayed damage band is presentation state, advanced only by fixed updates (never draw).
    if (a.hudHp < a.hp) a.hudHp = a.hp;
    if (a.hudHold > 0) a.hudHold--;
    else a.hudHp = Math.max(a.hp, a.hudHp - a.maxHp / 65);
    a.f++;
    a.animTick++;
    if(a.state==='DROP'){this.lift.descend(this,a);return;}
    a.vy = a.z > 0 ? -a.vz : 0;
    if (a.invuln > 0) a.invuln--;
    if (a.cooldown > 0) a.cooldown--;
    if (a.risingCooldown > 0) a.risingCooldown--;
    if (a.bossGrabImmune > 0) a.bossGrabImmune--;
    if (a.flashTimer > 0) a.flashTimer--;
    if (a.comboTTL > 0) a.comboTTL--;
    else a.chain = 0;
    if (a.queue > 0) a.queue--;
    if (a.burnTicks > 0) a.burnTicks--;
    if (a.brakeTicks > 0) {
      a.brakeTicks--;
      if (a.state === 'IDLE') a.x = STREET.clamp(a.x + a.facing * a.speed * 0.42 * (a.brakeTicks / 5), this.backWall + 8, this.gate - 8);
      else a.brakeTicks = 0;
    }
    if (a.dead) return;
    if (a === this.player && this.rising) { this.updateRising(); return; }
    if (['GRABBED', 'THROWING', 'HOLD'].includes(a.state)) return;
    if (a.state === 'HIT_AIR') {
      a.z += a.vz;
      a.vz -= 0.85;
      a.x += a.knockX;
      a.knockX *= a.throwFlight ? 0.99 : 0.98;
      a.x = STREET.clamp(a.x, this.backWall + 8, this.gate - 8);
      if (a.throwFlight)
        for (const other of this.enemies)
          if (
            other !== a &&
            !other.dead &&
            other.state !== 'HIT_AIR' &&
            Math.abs(other.y - a.y) < STREET.hit.bodyDepth &&
            Math.abs(other.x - a.x) < STREET.hit.bodyRange &&
            Math.abs(other.z - a.z) < 95 &&
            !a.jumpHits.has(other.uid)
          ) {
            if (this.hurt(other, 64, a.facing, true, 'body')) {
              a.jumpHits.add(other.uid);
              sound.playHit('heavy');
              this.shake = Math.max(this.shake, 5);
            }
          }
      if (a.z <= 0) {
        a.z = 0;
        a.pose('KNOCKDOWN');
        a.throwFlight = false;
        a.throwLanding = true;
        this.effects(a.x, a.y, '#ad9d87', 16);
        sound.playGrapple('impact');
        if (!this.finale) a.speak('throw_impact', 86);
        this.shake = 8;
        if (a.hp <= 0) this.kill(a);
      }
      return;
    }
    if (a.state === 'KNOCKDOWN') {
      if (a.f >= 34) {
        a.pose('WAKEUP');
        a.invuln = Math.max(a.invuln, a.team === 1 ? 18 : 52);
      }
      return;
    }
    if (a.state === 'WAKEUP') {
      if (a.f >= 14) {
        a.pose('IDLE');
        a.throwLanding = false;
        a.cooldown = 32;
      }
      return;
    }
    if (a.state === 'HIT_STAND') {
      a.x = STREET.clamp(a.x+a.knockX,this.backWall+8,this.gate-8);
      a.knockX *= 0.7;
      if (a.z > 0 || a.vz > 0) {
        a.z = Math.max(0,a.z+a.vz);
        a.vz = a.z > 0 ? a.vz-.72 : 0;
      }
      if (a.f >= 20) a.pose(a.z > 0 ? 'JUMP' : 'IDLE');
      return;
    }
    if (a.state === 'THROW_RECOVER') {
      if (a.f >= 16) a.pose('IDLE');
      return;
    }
    if (a.z > 0 || a.vz > 0) {
      a.z += a.vz;
      a.vz -= 0.72;
      a.x += a.airX || 0;
      a.y += a.airY || 0;
      if (a.z <= 0) {
        a.z = 0;
        a.vz = 0;
        a.airAttacked = false;
        a.pose('IDLE');
        a.invuln = Math.max(a.invuln, 6);
        a.jumpHits.clear();
      }
    }
    if (a.attack) {
      const atk = a.attack;
      if (atk.dash && a.f <= atk.until) {
        a.x += a.facing * a.speed * (a.f < atk.active ? 1.2 : 1.65);
        a.x = STREET.clamp(a.x, this.backWall + 8, this.gate - 8);
      }
      // The strike is live from `active` through `until`; atk.hit / atk.props keep every target to one hit per swing.
      if (a.f >= atk.active && a.f <= (atk.until ?? atk.active)) this.swing(a, atk);
      if (a.f >= atk.end) {
        a.pose(a.z > 0 ? 'JUMP' : 'IDLE');
        if (a.team === 0 && a.queue > 0 && a.z === 0) {
          a.queue = 0;
          this.attack(a);
        }
      }
    }
    if (a.state === 'BURST' && a.f >= 28) a.pose('IDLE');
    if (a.state === 'JUMP' && a.z === 0) a.pose('IDLE');
    a.x = STREET.clamp(a.x, this.backWall + 8, this.gate - 8);
    a.y = STREET.clamp(a.y, STREET.top, STREET.bottom);
  }
  playerInput() {
    const p = this.player,
      dx = Number(STREET.down('KeyD', 'ArrowRight')) - Number(STREET.down('KeyA', 'ArrowLeft'));
    let dy = Number(STREET.down('KeyS', 'ArrowDown')) - Number(STREET.down('KeyW', 'ArrowUp'));
    const attack = STREET.press('KeyJ', 'KeyZ'),
      jump = STREET.press('KeyK', 'KeyX', 'Space'),
      thr = STREET.press('KeyI');
    const special =
      STREET.press('KeyL', 'KeyC') || (attack && STREET.down('KeyK', 'KeyX')) || (jump && STREET.down('KeyJ', 'KeyZ'));
    const dashTap = this.readDashTap(dx);
    const down = STREET.down('KeyS', 'ArrowDown'), up = STREET.down('KeyW', 'ArrowUp');
    const wasDown = this.riseDown, upEdge = up && !this.riseUp;
    this.riseDown = down; this.riseUp = up;
    const eligible = p.z === 0 && !p.attack && p.risingCooldown <= 0 && (STREET.ready(p) || p.state === 'HOLD' || p.state === 'STREET_DASH');
    const canBuffer = eligible || (p.z === 0 && p.risingCooldown <= 0 && p.attack && !p.attack.dash);
    if (this.rising) return;
    if (!canBuffer) { this.riseTap = this.riseBuffered = null; }
    else {
      // A deliberate short down->up gesture: never refresh the timer while walking down.
      // A brief key overlap remains accepted; fresh simultaneous opposites are not a command.
      if (down && !wasDown && !up) this.riseTap = this.tick;
      if (this.riseTap != null && this.tick - this.riseTap > STREET.risingInput.window) this.riseTap = null;
      if (upEdge && (wasDown || !down) && this.riseTap != null && this.tick - this.riseTap <= STREET.risingInput.window) {
        this.riseBuffered = this.tick + STREET.risingInput.buffer;
        this.riseTap = null;
        p.queue = 0;
      }
      if (this.riseBuffered != null && this.tick > this.riseBuffered) this.riseBuffered = null;
      if (eligible && this.riseBuffered != null) { this.startRising(); return; }
    }
    if (special && p.z === 0 && !['KNOCKDOWN', 'WAKEUP', 'HIT_AIR', 'THROWING'].includes(p.state) && p.cooldown <= 0) {
      this.burst();
      return;
    }
    if (p.state === 'HOLD') {
      if ((thr || (attack && dx)) && this.grapple?.rest <= 0) {
        this.throwHeld(dx || p.facing);
        return;
      }
      if (attack && this.grapple?.rest <= 0) {
        const g = this.grapple;
        if (g.knees >= 2) { this.finishHeld(); return; }
        g.t = 0;
        g.knees++;
        g.rest = 20;
        this.hurtHeld(24 * p.power * (p.grappleBonus || 1));
        p.speak('light' + (g.knees % 2), 45);
        sound.playHit('heavy');
        if (g.victim.hp <= 0) this.finishHeld();
      }
      if (jump) this.breakGrab();
      return;
    }
    if (p.attack) {
      if (attack && !p.attack.dash) p.queue = 12;
      return;
    }
    if (p.z > 0) {
      if (attack && p.state === 'JUMP' && !p.airAttacked) { p.airAttacked = true; this.attack(p, true); }
      return;
    }
    if (p.state === 'STREET_DASH') {
      if (attack && (!dx || dx === p.facing)) {
        this.dashAttack();
        return;
      }
      if (dx !== p.facing || jump || thr) {
        const stopBrake = !jump && !thr && dx === 0;
        p.pose('IDLE');
        if (stopBrake) p.brakeTicks = 5;
      }
      else {
        const next = STREET.clamp(p.x + p.facing * p.speed * STREET.dash.speed, this.backWall + 8, this.gate - 8);
        if (next === p.x) p.pose('IDLE');
        p.x = next;
        p.y = STREET.clamp(p.y + dy * p.speed * 0.4, STREET.top, STREET.bottom);
        return;
      }
    }
    if (!STREET.ready(p)) return;
    if (dashTap && !jump && !thr) {
      p.pose('STREET_DASH');
      p.chain = 0;
      p.chainHit = false;
      p.comboTTL = 0;
      p.queue = 0;
      p.speak('dash', 25);
      if (attack) this.dashAttack();
      return;
    }
    if (jump) {
      p.pose('JUMP');
      p.airAttacked = false;
      p.vz = 12.5;
      p.airX = dx * p.speed * 0.95;
      p.airY = dy * p.speed * 0.55;
      p.speak('jump', 15);
      return;
    }
    if (thr) {
      const e = this.grabbable(104, STREET.hit.throwKeyDepth);
      if (e) {
        this.beginGrab(e);
        this.throwHeld(dx || p.facing);
      }
      return;
    }
    if (attack) {
      if (this.pickup()) return;
      this.attack(p);
      return;
    }
    // While a chain is live (a hit landed and the window is open) holding down is the throw modifier,
    // not downward walk: walking off the enemy's lane between hits made the down-held throw unreachable.
    const chaining = p.chain > 0 && p.chain < 3 && p.chainHit && p.comboTTL > 0 && !p.weapon;
    if (chaining && !this.bonus && dy > 0) dy = 0;
    if (dx || dy) {
      const norm = dx && dy ? 0.707 : 1;
      if (dx) p.facing = dx;
      p.walkTo(STREET.clamp(p.x+dx*p.speed*norm,this.backWall+8,this.gate-8),
        STREET.clamp(p.y+dy*p.speed*.64*norm,STREET.top,STREET.bottom));
      // Walking on either axis can grab the nearest eligible enemy ahead.
      const e = this.grabbable(80, STREET.hit.grabDepth, p.facing);
      if (e) this.beginGrab(e);
    } else if (p.state === 'WALK_F') p.pose('IDLE');
  }
  grabbable(range, depth = STREET.hit.grabDepth, facing = 0) {
    const p = this.player;
    return this.alive().filter((e) => {
      const isBoss = e.kind === 'boss';
      const bossX = isBoss ? Math.round(Math.max(0, e.scale - 1) * 72 + (e.alien ? 36 : 16)) : 0;
      const bossY = isBoss ? Math.round(Math.max(0, e.scale - 1) * 18 + 8) : 0;
      const rear = isBoss ? -28 : -16;
      const stateOk =
        ['IDLE', 'WALK_F', 'HIT_STAND'].includes(e.state) ||
        (!isBoss && e.state === 'WINDUP') ||
        (isBoss && ['WINDUP', 'TWIN_WINDUP', 'ALIEN_READY'].includes(e.state) && e.f < Math.floor((e.windup || 30) * 0.45));
      return (
        (!facing || (e.x - p.x) * facing >= rear) &&
        Math.abs(e.x - p.x) < range + bossX &&
        Math.abs(e.y - p.y) < depth + bossY &&
        e.z === 0 &&
        e.invuln === 0 &&
        (!isBoss || (e.bossGrabImmune || 0) <= 0) &&
        stateOk
      );
    }).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  }
  resetDashTap(keepRise = false) {
    if (!keepRise) this.riseTap = this.riseBuffered = null;
    if (!keepRise) this.riseDown = STREET.down('KeyS', 'ArrowDown');
    if (!keepRise) this.riseUp = STREET.down('KeyW', 'ArrowUp');
    this.dashTapKey = null;
    this.dashTapDir = 0;
    this.dashTapTick = -1000;
  }
  readDashTap(dx) {
    const p = this.player;
    if (!STREET.ready(p) || p.z > 0 || p.attack || this.tick - this.dashTapTick > STREET.dash.tapWindow) {
      this.resetDashTap(true);
      if (!STREET.ready(p) || p.z > 0 || p.attack) return false;
    }
    if ((!dx && STREET.down('KeyA', 'ArrowLeft', 'KeyD', 'ArrowRight')) ||
        (dx && this.dashTapDir && dx !== this.dashTapDir)) this.resetDashTap(true);
    if (!dx) return false;
    // Input.just is a real keydown edge: the shared Input ignores OS repeat events.
    // Requiring the same physical key also prevents holding D then adding Right from counting as two taps.
    const key = (dx > 0 ? ['KeyD', 'ArrowRight'] : ['KeyA', 'ArrowLeft']).find(k => input.just[k]);
    if (!key) return false;
    if (key === this.dashTapKey && dx === p.facing) {
      this.resetDashTap(true);
      return true;
    }
    this.dashTapKey = key;
    this.dashTapDir = dx;
    this.dashTapTick = this.tick;
    return false;
  }
  dashAttack() {
    const p = this.player, d = STREET.dash;
    if (p.state !== 'STREET_DASH') return;
    p.pose('DASH_ATTACK');
    p.chain = 0;
    p.chainHit = false;
    p.comboTTL = 0;
    p.queue = 0;
    p.attack = {
      dash: true, active: d.active, until: d.until, end: d.end,
      damage: Math.round(d.damage * p.power + (p.weapon ? 32 : 0)),
      reach: p.reach + 32 + (p.weapon ? 45 : 15), depth: STREET.hit.playerDepth,
      rear: Math.max(STREET.hit.playerRear, Math.ceil(p.speed * 10.5)),
      knock: true, hit: new Set(), props: new Set()
    };
    p.speak('heavy1', 65);
    sound.playFlame('launch');
  }
  finishHeld() {
    const g = this.grapple;
    if (!g) return;
    const p = this.player, e = g.victim;
    this.grapple = null;
    e.throwFrame = p.throwFrame = null;
    e.pose('IDLE'); e.invuln = 0;
    if (e.kind === 'boss') e.bossGrabImmune = 65;
    p.pose('ATK_H');
    p.attack = { active: 99, end: 24, hit: new Set(), props: new Set() };
    this.hurt(e, 72 * p.power * (p.grappleBonus || 1), p.facing, true, 'grappleFinish');
    p.speak('heavy1', 65); sound.playHit('heavy');
    this.combo++; this.comboTime = 90;
  }
  startRising() {
    const p = this.player, held = this.grapple?.victim;
    if (held) {
      this.grapple = null;
      held.throwFrame = null; held.pose('IDLE'); held.invuln = 0;
    }
    p.throwFrame = null; p.pose('SP_2');
    p.chain = 0; p.queue = 0; p.comboTTL = 0;
    this.rising = { targets: [], held };
    p.invuln = Math.max(p.invuln, 22);
    p.risingCooldown = 48;
    p.speak('sp2', 80); sound.playSwing(true);
    this.resetDashTap();
  }
  updateRising() {
    const p = this.player, r = this.rising;
    p.z = p.f < 6 ? 0 : Math.max(0, Math.sin((p.f - 6) / 36 * Math.PI) * 110);
    p.vy = p.f < 24 ? -6 : 6;
    if (p.f > 6 && p.f < 18) {
      for (const e of r.targets) if (!e.dead && e.state === 'GRABBED') e.z = p.z + 15;
    }
    if ([6, 12, 18].includes(p.f)) {
      if(this.bonus)this.bonus.strike(this,p,{damage:Math.round((p.f===18?52:24)*p.power),reach:p.reach+24,depth:60});
      if (p.f === 6) r.targets = this.alive().filter(e => e === r.held ||
        (!e.invuln && !['GRABBED','HIT_AIR','KNOCKDOWN','WAKEUP','THROWING'].includes(e.state) &&
        (e.x-p.x)*p.facing > -18 && (e.x-p.x)*p.facing < p.reach+24 && Math.abs(e.y-p.y)<STREET.hit.playerDepth && e.z<80));
      for (const e of r.targets) {
        if (e.dead) continue;
        const final = p.f === 18;
        e.pose('IDLE'); e.invuln = 0; e.throwFrame = null;
        this.hurt(e, (final ? 52 : 24) * p.power, p.facing, final, 'rising');
        if (!final) { e.pose('GRABBED'); e.throwFrame = 62; e.z = p.z + 15; e.knockX = 0; }
        else { e.vz = 13; e.knockX = p.facing * 8; if (e.kind === 'boss' && e.hp <= 0) this.beginFinale(e); }
        this.combo++; this.comboTime = 90;
      }
      if (r.targets.some(e => !e.dead)) sound.playRising(p.f / 6 - 1);
      this.effects(p.x+p.facing*35, p.y-p.z-75, p.data.color, 16);
      if (r.targets.length) { this.hitstop = 4; this.shake = 6; }
    }
    if (p.f >= 44) { p.z = p.vz = p.vy = 0; this.rising = null; p.pose('IDLE'); }
  }
  attack(a, air = false) {
    // Final Fight style chain: punch -> body blow -> uppercut. A stage is reachable only while the previous one connected
    // (chainHit) and the chain window (comboTTL) is still open; a whiff restarts from the punch.
    const stage = air ? 3 : a.chain > 0 && a.chain < 3 && a.chainHit ? a.chain + 1 : 1;
    if (!air && stage === 3 && a.team === 0 && !a.weapon && STREET.down('KeyS', 'ArrowDown')) {
      // Holding down on the third hit converts the uppercut into an automatic throw of the enemy in front.
      // Same depth tolerance as the strikes that led here, so whatever the body blow reached can be thrown.
      const e = this.grabbable(a.reach + 32, STREET.hit.chainThrowDepth, a.facing);
      if (e && (e.x - a.x) * a.facing >= 0) {
        a.chain = 0;
        a.chainHit = false;
        this.beginGrab(e);
        this.throwHeld(a.facing);
        return;
      }
    }
    a.chain = stage;
    a.chainHit = false;
    a.comboTTL = 42;
    a.pose(air ? 'ATK_J_H' : a.weapon || stage === 3 ? 'ATK_H' : stage === 2 ? 'ATK_C_L' : 'ATK_L');
    const active = air ? 5 : stage === 3 ? 8 : stage === 2 ? 4 : 5;
    a.attack = {
      stage,
      active,
      until: active + (air ? STREET.hit.airActive : STREET.hit.playerActive) - 1,
      end: air ? 22 : stage === 3 ? 29 : stage === 2 ? 15 : 18,
      damage: Math.round((air ? 48 : stage === 3 ? 68 : stage === 2 ? 38 : 30) * a.power + (a.weapon ? 32 : 0)),
      reach: a.reach + (a.team === 0 && !air ? 32 : 0) + (a.weapon ? 45 : 0),
      depth: STREET.hit.playerDepth,
      rear: STREET.hit.playerRear,
      knock: stage === 3,
      upper: stage === 3 && !air && !a.weapon,
      hit: new Set(),
      props: new Set()
    };
    a.speak((stage === 3 ? 'heavy' : 'light') + (stage % 2), stage === 3 ? 45 : 30);
    sound.playSwing(stage === 3);
  }
  swing(a, atk) {
    if(this.bonus){this.bonus.strike(this,a,atk);return;}
    let struck = false;
    for (const b of a.team === 0 ? this.alive() : [this.player]) {
      const dist = (b.x - a.x) * a.facing;
      if (
        !b.dead &&
        dist > -(atk.rear ?? 22) &&
        dist < atk.reach &&
        Math.abs(b.y - a.y) < atk.depth &&
        Math.abs(b.z - a.z) < (atk.zRange ?? 115) &&
        !atk.hit.has(b.uid)
      ) {
        if (this.hurt(b, atk.damage, a.facing, atk.knock, atk.dash ? 'dash' : atk.upper ? 'upper' : 'strike')) {
          atk.hit.add(b.uid);
          struck = true;
          if (a.team === 0) {
            if (!atk.dash) a.chainHit = true;
            this.combo++;
            this.comboTime = 90;
            // Lane assist: a staggered enemy slides toward the player's lane, so a chain started at the edge of the
            // depth tolerance does not whiff its next hit. Launched enemies keep their own lane.
            if (b.state === 'HIT_STAND') b.y += (a.y - b.y) * STREET.hit.laneAssist;
          }
        }
      }
    }
    if (a.team === 0 && a.z < 90)
      for (const prop of this.props)
        if (
          prop.hp > 0 &&
          !atk.props?.has(prop) &&
          (prop.x - a.x) * a.facing > -(atk.rear ?? 22) &&
          (prop.x - a.x) * a.facing < atk.reach &&
          Math.abs(prop.y - a.y) < STREET.hit.propDepth
        ) {
          atk.props?.add(prop);
          prop.hp -= atk.damage;
          if (!atk.dash) a.chainHit = true;
          this.effects(prop.x, prop.y - 28, '#bb996d');
          sound.playBreak(prop.type === 'barrel' ? 'metal' : 'wood');
          if (prop.hp <= 0) {
            this.items.push({ x: prop.x, y: prop.y, type: prop.loot, age: 0 });
            this.addScore(100);
          }
        }
    if (struck) {
      this.hitstop = atk.dash ? 7 : 4;
      this.shake = atk.dash ? 9 : atk.knock ? 5 : 2;
      if (atk.dash) sound.playFlame('hit');
      else sound.playHit(a.weapon ? 'pipe' : (atk.knock || atk.stage >= 2) ? 'heavy' : 'light');
      if (a.weapon > 0 && a.team === 0 && !atk.weaponSpent) {
        a.weapon--;
        atk.weaponSpent = true;
      }
    }
  }
  hurt(a, damage, dir, knock = false, source = 'strike') {
    if (a.dead || a.invuln > 0 || ['GRABBED', 'THROWING', 'KNOCKDOWN', 'WAKEUP', 'HIT_AIR'].includes(a.state))
      return false;
    if (a.team === 0 && a.state === 'HOLD') this.breakGrab();
    this.trackHudHit(a);
    a.hp = Math.max(0, a.hp - Math.round(damage));
    a.flashTimer = 8;
    if (a.monster) { a.monsterHit=source; a.monsterHitHeavy=knock || damage>=40; }
    if ((source === 'dash' && a.team === 1) || source === 'mawFire') { a.burnTicks = 72; a.burnDirection = dir; }
    this.effects(a.x, a.y - a.z - 85, a.team === 0 ? '#ffca9a' : '#fff0bc', knock ? 16 : 11);
    if (a.team === 0) {
      this.resetDashTap();
      a.chain = 0;
      a.chainHit = false;
      if (a.weapon > 0 && (knock || a.hp <= 0)) {
        this.items.push({ x: STREET.clamp(a.x - dir * 34, this.backWall + 25, this.gate - 25), y: a.y, type: 'pipe', uses: a.weapon, age: 0 });
        a.weapon = 0;
      }
      a.invuln = Math.max(a.invuln, 36);
    }
    if (!(a.kind === 'boss' && a.hp <= 0)) {
      if (a.hp <= 0) {
        if (!a.koSpoken) { a.koSpoken = true; a.speak('ko', 110); }
      } else {
        a.speak('hurt' + (a.uid % 2), 45);
      }
    }
    const armor =
      a.kind === 'boss' &&
      (['CHARGE', 'SLAM', 'BREATH', 'TWIN_ATTACK'].includes(a.state) || (a.state === 'ALIEN_STRIKE' && a.plan === 'ram')) &&
      ['strike', 'upper'].includes(source);
    // Facing turns toward the attacker only when the hit actually staggers. An armored boss keeps its committed lane.
    if (a.hp <= 0 || (!armor && knock)) {
      a.facing = -dir;
      a.pose('HIT_AIR');
      a.z = Math.max(10, a.z);
      // The uppercut sends the enemy higher and shorter than a regular knockdown blow.
      a.vz = source === 'upper' ? 11 : 8;
      a.knockX = dir * (source === 'upper' ? 5 : 7);
      a.throwFlight = source === 'body';
      if (a.throwFlight) { a.facing = dir; a.vz = 6; a.knockX = dir * 13; a.jumpHits.clear(); }
      a.throwLanding = true;
    } else if (!armor) {
      a.facing = -dir;
      a.pose('HIT_STAND');
      a.knockX = dir * 3;
    }
    if (a.team === 1 && damage > 0) this.addScore(Math.min(100, Math.round(damage)));
    if (a.kind === 'boss' && a.hp <= 0 && source !== 'rising') this.beginFinale(a);
    return true;
  }
  beginGrab(e) {
    const p = this.player;
    if (this.grapple) return;
    this.trackHudTarget(e);
    p.pose('HOLD');
    p.throwFrame = 50;
    e.pose('GRABBED');
    e.throwFrame = 60;
    if(e.monster) e.monsterHit='grab';
    this.grapple = {
      attacker: p,
      victim: e,
      t: 0,
      mode: 'hold',
      knees: 0,
      rest: 0,
      dir: p.facing,
      duration: 30,
      originX: p.x
    };
    p.invuln = Math.max(p.invuln, 12);
    p.speak('throw', 76);
    e.speak('grabbed', 77);
    sound.playGrapple('catch');
  }
  hurtHeld(n) {
    const g = this.grapple;
    if (!g) return;
    this.trackHudHit(g.victim);
    g.victim.hp = Math.max(0, g.victim.hp - Math.round(n));
    g.victim.flashTimer = 8;
    if(g.victim.monster) g.victim.monsterHit='held';
    this.effects(g.victim.x, g.victim.y - 85, '#ffe9af', 8);
    this.combo++; this.comboTime = 90;
    this.addScore(20);
  }
  throwHeld(dir) {
    const g = this.grapple;
    if (!g) return;
    g.mode = 'throw';
    g.t = 0;
    g.dir = dir;
    g.originX = g.attacker.x;
    g.attacker.facing = dir;
    g.attacker.pose('THROWING');
  }
  updateGrab() {
    const g = this.grapple,
      p = g.attacker,
      e = g.victim;
    g.t++;
    g.rest--;
    if (g.mode === 'hold') {
      const holdGap = Math.round(43 + Math.max(0, e.scale - 1) * 85 + (e.alien ? 24 : 0));
      e.x = STREET.clamp(p.x + p.facing * holdGap, this.backWall + 8, this.gate - 8);
      e.y = STREET.clamp(p.y + 1, STREET.top, STREET.bottom);
      e.facing = -p.facing;
      p.throwFrame = g.rest > 10 ? 52 : 50;
      e.throwFrame = g.rest > 10 ? 61 : 60;
      if (g.t >= (e.kind === 'boss' ? 135 : 180)) this.breakGrab();
      return;
    }
    const sample = ThrowMotion.sample(g.t / g.duration);
    p.throwFrame = sample.attacker;
    e.throwFrame = sample.victim;
    e.x = STREET.clamp(p.x + g.dir * (sample.dx + 35 * (g.t / g.duration)), this.backWall + 8, this.gate - 8);
    e.y = STREET.clamp(p.y + 1, STREET.top, STREET.bottom);
    e.z = Math.max(0, -sample.dy * 0.42);
    e.facing = -g.dir;
    if (g.t >= g.duration) {
      this.grapple = null;
      p.pose('THROW_RECOVER');
      this.trackHudHit(e);
      e.hp = Math.max(0, e.hp - Math.round(92 * p.power * (p.grappleBonus || 1)));
      if (e.kind === 'boss') e.bossGrabImmune = 65;
      e.pose('HIT_AIR');
      e.throwFlight = true;
      e.throwLanding = true;
      e.facing = g.dir;
      e.vz = 6.5;
      e.knockX = g.dir * 18;
      e.jumpHits.clear();
      if (!(e.kind === 'boss' && e.hp <= 0)) e.speak('thrown', 84);
      p.speak('throw_release', 82);
      sound.playGrapple('release');
      this.combo++; this.comboTime = 90;
      this.addScore(80);
      this.shake = 5;
      if (e.kind === 'boss' && e.hp <= 0) this.beginFinale(e);
    }
  }
  breakGrab(grantVictimInvuln = true) {
    if (!this.grapple) return;
    const { attacker, victim } = this.grapple;
    for (const a of [attacker, victim]) {
      a.pose('IDLE');
      a.z = 0;
      a.throwFrame = null;
    }
    attacker.invuln = Math.max(attacker.invuln, 30);
    if (grantVictimInvuln) victim.invuln = Math.max(victim.invuln, 30);
    if (victim.kind === 'boss') victim.bossGrabImmune = 65;
    this.grapple = null;
  }
  burst() {
    const p = this.player;
    this.breakGrab(false);
    p.pose('BURST');
    p.invuln = Math.max(p.invuln, 46);
    p.cooldown = 80;
    p.queue = 0;
    let hits = 0;
    if(this.bonus)this.bonus.strike(this,p,{damage:90*p.power,reach:160,depth:75,radial:true});
    for (const e of this.alive())
      if (Math.abs(e.x - p.x) < 160 && Math.abs(e.y - p.y) < 75 && e.z < 115)
        if (this.hurt(e, 90 * p.power, e.x >= p.x ? 1 : -1, true, 'burst')) hits++;
    if (hits) p.hp = Math.max(1, p.hp - Math.ceil(p.maxHp * 0.075));
    p.speak('burst', 90);
    sound.playSuper();
    this.effects(p.x, p.y - 65, p.data.color, 32);
    this.shockwaves.push({ x: p.x, y: p.y, r: 22, maxR: 175, age: 0, maxAge: 18, color: p.data.color });
    this.shake = 12;
    this.hitstop = 7;
  }
  pickup() {
    const p = this.player,
      index = this.items.findIndex((it) => {
        if (Math.abs(it.x - p.x) >= STREET.hit.pickupRange || Math.abs(it.y - p.y) >= STREET.hit.pickupDepth) return false;
        if (it.type === 'food' && p.hp >= p.maxHp) return false;
        if (it.type === 'pipe' && p.weapon >= (it.uses || 8)) return false;
        return true;
      });
    if (index < 0) return false;
    const it = this.items.splice(index, 1)[0];
    p.invuln = Math.max(p.invuln, 14);
    if (it.type === 'food') {
      const old = p.hp;
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.36));
      this.announce('LIFE +' + (p.hp - old), '#7fe8b1');
    }
    if (it.type === 'cash') {
      this.addScore(1200);
      this.announce('+1200', '#ffcf74');
    }
    if (it.type === 'pipe') {
      p.weapon = it.uses || 8;
      this.announce('STEEL PIPE / ' + p.weapon + ' HITS', '#c6e4ef');
    }
    p.pose('CROUCH');
    p.attack = { active: -1, end: 14, hit: new Set() };
    sound.playPickup(it.type);
    return true;
  }
  startTwinIntro() {
    this.twinIntroSpeaker='luka';
    this.twinMishaAt=this.voiceFrames('misha','intro',3);
    this.bossIntro=this.voiceFrames('luka','intro',3)+this.twinMishaAt;
    fighterVoice.stopAll(); fighterVoice.play('luka','intro',1,150);
  }
  coordinateTwins() {
    const living=this.twins.filter(e=>!e.dead&&e.hp>0);
    if(this.player.dead || this.finale || this.tick<this.twinNext || living.length!==2 ||
      living.some(e=>!STREET.ready(e)||e.cooldown>0))return;
    const pattern=this.twinRound++%3;
    this.twinCall=['CROSS TIDE','PARASOL PINCER','CROWN BREAK'][pattern];this.twinCallUntil=this.tick+110;
    for(const e of living) {
      const mode=e.twin==='luka'?(pattern===1?'tonfa':'spear'):(pattern===0?'rings':'parasol');
      this.beginTwinAttack(e,mode,pattern===1?60:48,pattern);
    }
    fighterVoice.play(pattern%2?'misha':'luka','combo',1,90);
    this.twinNext=this.tick+230;
  }
  beginTwinAttack(e,mode,windup,pattern=-1) {
    e.twinMode=mode;e.twinPattern=pattern;e.windup=windup;e.twinHits=new Set();
    e.twinLane=this.player.y;e.facing=this.player.x>=e.x?1:-1;e.pose('TWIN_WINDUP');
  }
  twinAI(e) {
    const p=this.player;
    if(e.hp<=0 || e.dead)return;
    if(e.state==='TWIN_WINDUP') {
      // Pincer approach is visible and interruptible. The last 30 frames commit the lane.
      if(e.twinPattern===1 && e.f<24) {
        const target=STREET.clamp(p.x+(e.twin==='luka'?-200:200),this.backWall+45,this.gate-45);
        e.x+=STREET.clamp(target-e.x,-8,8);e.facing=p.x>=e.x?1:-1;
      }
      if(e.f<e.windup-12){
        e.y=STREET.clamp(e.y+STREET.clamp(e.twinLane-e.y,-4.5,4.5),STREET.top,STREET.bottom);
      }
      if(e.f>=e.windup){e.twinLane=e.y;e.pose('TWIN_ATTACK');sound.playSwing(true);}
      return;
    }
    if(e.state==='TWIN_ATTACK') {
      const f=e.f,mode=e.twinMode;
      if((mode==='tonfa'||mode==='spear')&&f<24) {
        e.x=STREET.clamp(e.x+e.facing*(mode==='tonfa'?9:6),this.backWall+25,this.gate-25);
      }
      if(mode==='parasol'&&f>=12&&f<36)e.x=STREET.clamp(e.x+e.facing*3,this.backWall+25,this.gate-25);
      if(mode==='rings' && [8,22,36].includes(f)) {
        this.twinVolley.push({owner:e,x:e.x+e.facing*35,y:e.twinLane,dir:e.facing,age:0,hit:false});
        sound.playSwing(false);
      }
      const active=mode==='tonfa'?[12,26]:mode==='spear'?[16,32]:mode==='parasol'?[16,30]:[];
      for(const hit of active) if(f>=hit&&f<hit+5&&!e.twinHits.has(hit)) {
        const reach=mode==='spear'?205:mode==='parasol'?145:110,dist=(p.x-e.x)*e.facing;
        if(dist>-30&&dist<reach&&Math.abs(p.y-e.twinLane)<36&&p.z<85&&this.hurt(p,e.damage+(mode==='spear'?8:0),e.facing,true,'twin')) {
          e.twinHits.add(hit);sound.playHit('heavy');this.shake=6;
        }
      }
      if(f>=58){e.pose('IDLE');e.cooldown=e.enraged?65:100;}
      return;
    }
    if(!STREET.ready(e))return;
    const partner=this.twins.find(o=>o!==e&&o.hp>0&&!o.dead);
    e.enraged=!partner;
    const targetX=p.x+(e.twin==='luka'?-1:1)*(partner?210:135),targetY=p.y+(e.twin==='luka'?-12:12);
    e.facing=p.x>=e.x?1:-1;
    if(!partner&&e.cooldown<=0&&Math.abs(p.x-e.x)<600) {
      e.soloTurn=(e.soloTurn||0)+1;
      // Pattern 2 selects the second motion row. Hits and travel stay on the mode.
      this.beginTwinAttack(e,e.twin==='luka'?(e.soloTurn%2?'spear':'tonfa'):(e.soloTurn%2?'rings':'parasol'),42,e.soloTurn%4>=2?2:-1);
      return;
    }
    const dx=targetX-e.x,dy=targetY-e.y;
    e.walkTo(STREET.clamp(e.x+STREET.clamp(dx,-e.speed,e.speed),this.backWall+25,this.gate-25),
      STREET.clamp(e.y+STREET.clamp(dy,-e.speed*.65,e.speed*.65),STREET.top,STREET.bottom),Math.abs(dx)>200);
  }
  updateTwinProjectiles() {
    const p=this.player;
    for(const q of this.twinVolley) {
      q.age++;q.x+=q.dir*(q.age<35?10:-10);
      if(q.age<70&&!q.hit&&!p.dead&&Math.abs(p.x-q.x)<32&&Math.abs(p.y-q.y)<26&&p.z<100) {
        q.hit=this.hurt(p,32,q.age<35?q.dir:-q.dir,true,'twinRing');if(q.hit)sound.playHit('heavy');
      }
    }
    this.twinVolley=this.twinVolley.filter(q=>q.age<70&&q.owner.hp>0&&!q.owner.dead);
  }
  drawTwinRing(c,q) {
    c.save();c.translate(q.x,q.y-85);c.rotate(q.age*.4);c.strokeStyle='#f0ffff';c.shadowColor='#1699ea';c.shadowBlur=9;c.lineWidth=5;
    c.beginPath();c.ellipse(0,0,21,10,0,0,Math.PI*1.8);c.stroke();c.restore();
  }
  drawTwinCombat(c) {
    for(const e of this.twins)if(e.hp>0&&e.state==='TWIN_WINDUP') {
      const reach=e.twinMode==='rings'?410:e.twinMode==='spear'?350:e.twinMode==='tonfa'?350:220;
      c.fillStyle='rgba(255,72,113,.13)';c.strokeStyle=e.twin==='luka'?'#ef5367':'#408fff';c.lineWidth=2;
      const x=e.facing>0?e.x-25:e.x-reach;
      c.fillRect(x,e.y-38,reach+25,76);c.strokeRect(x,e.y-38,reach+25,76);
    }
  }
  enemyAI(e) {
    const p = this.player;
    if (p.dead || this.bossIntro > 0 || this.intro > 0) return;
    if(e.alien){this.lift.ai(this,e);return;}
    if(e.twin) { this.twinAI(e); return; }
    if (e.state === 'WINDUP') {
      if (e.f >= e.windup) {
        if (e.plan === 'charge') {
          e.pose('CHARGE');
          e.chargeHit = false;
        } else if (e.monster && e.plan === 'breath') {
          e.pose('BREATH'); e.breathHit=false;
        } else if (e.plan === 'slam') {
          e.pose('SLAM');
          e.slamHit = false;
        } else {
          e.pose('ATK_H');
          e.strike = (e.strikeCursor | 0) % 3;
          e.strikeCursor = (e.strike + 1) % 3;
          sound.playSwing(e.role === 'brute');
          e.attack = {
            active: 6,
            end: 32,
            damage: e.damage,
            reach: e.role === 'knife' ? 115 : 95,
            depth: STREET.hit.enemyDepth,
            rear: 6,
            zRange: 55,
            knock: e.role === 'brute',
            hit: new Set()
          };
        }
        e.cooldown = 70 + (e.uid % 4) * 15;
      }
      return;
    }
    if (e.state === 'CHARGE') {
      e.x += e.facing * (e.enraged ? 18 : 14);
      e.x = STREET.clamp(e.x, this.backWall + 35, this.gate - 35);
      const fwd = (p.x - e.x) * e.facing, hitR = e.armored ? 150 : 95;
      if (!e.chargeHit && fwd > -45 && fwd < hitR && Math.abs(p.y - e.y) < STREET.hit.chargeDepth && p.z < 55) {
        e.chargeHit = this.hurt(p, e.damage, e.facing, true, 'boss');
        if (e.chargeHit) { sound.playHit('heavy'); this.shake = 10; this.hitstop = 5; }
      }
      if (e.f >= 30) {
        e.pose('IDLE');
        e.cooldown = 90;
      }
      return;
    }
    if (e.monster && e.state === 'BREATH') {
      if (e.f === 6) { sound.playFlame('launch'); this.shake=7; }
      if ([24,42,60].includes(e.f)) sound.playFlame('launch');
      if(e.f>=12 && e.f<66) {
        if(e.f%6===0) this.effects(e.x+e.facing*210,e.y-160,'#ff9b32',6);
        const forward=(p.x-e.x)*e.facing;
        if(!e.breathHit && forward>75 && forward<760 && Math.abs(p.y-e.y)<58 && p.z<150) {
          e.breathHit=this.hurt(p,80,e.facing,true,'mawFire');
          if(e.breathHit){sound.playFlame('hit');this.shake=10;this.hitstop=5;}
        }
      }
      if(e.f>=84){e.pose('IDLE');e.cooldown=120;}
      return;
    }
    if (e.state === 'SLAM') {
      if (e.f === 20) {
        const rx = e.monster ? 210 : e.armored ? 205 : STREET.hit.slamRange;
        const ry = e.monster ? 82 : STREET.hit.slamDepth;
        this.effects(e.x, e.y, '#ffb862', 32);
        this.shockwaves.push({ x: e.x, y: e.y, r: 24, maxR: rx, age: 0, maxAge: 20, color: '#ffad5c' });
        this.shake = 14;
        sound.playGrapple('impact');
        const nx = (p.x - e.x) / rx, ny = (p.y - e.y) / ry;
        if (nx * nx + ny * ny <= 1 && p.z < 48) {
          if (this.hurt(p, e.damage, p.x >= e.x ? 1 : -1, true, 'boss')) this.hitstop = 6;
        }
      }
      if (e.f >= 53) {
        e.pose('IDLE');
        e.cooldown = 95;
      }
      return;
    }
    if (!STREET.ready(e)) return;
    if (e.kind === 'boss' && !e.enraged && e.hp < e.maxHp * 0.45) {
      e.enraged = true;
      this.announce(this.stage.bossName + ' IS ENRAGED', '#ff6c58');
      sound.playCue('enraged');
      const k1 = this.stageIndex === 3 ? 'metro' + ((3 + (this.metroPaletteOffset || 0)) % 16) : 'punk';
      const k2 = this.stageIndex === 3 ? 'metro' + (16 + ((10 + (this.metroPaletteOffset || 0)) % 16)) : 'knife';
      this.spawnEnemy(k1, Math.max(this.backWall + 50, e.x - 200), 465);
      this.spawnEnemy(k2, Math.min(this.gate - 50, e.x + 180), 600);
    }
    const dx = p.x - e.x,
      dy = p.y - e.y;
    e.facing = dx >= 0 ? 1 : -1;
    const busy = this.enemies.filter((o) => o !== e && ['WINDUP', 'ATK_H', 'CHARGE', 'SLAM', 'BREATH', 'TWIN_WINDUP', 'TWIN_ATTACK', 'ALIEN_READY', 'ALIEN_STRIKE'].includes(o.state)).length;
    if (e.cooldown <= 0 && busy < 2 && p.invuln < 15 && p.state !== 'THROWING') {
      if (e.kind === 'boss' && Math.abs(dx) < 550 && Math.abs(dy) < 65) {
        if(e.monster) e.monsterTurns = (e.monsterTurns || 0) + 1;
        e.plan = e.monster && e.monsterTurns % 3 === 1 && Math.abs(dx)>120 ? 'breath' : Math.abs(dx) > 170 ? 'charge' : 'slam';
        e.windup = e.plan==='breath' ? 60 : e.enraged ? 38 : 56;
        e.pose('WINDUP');
        return;
      }
      if (Math.abs(dx) < 85 && Math.abs(dy) < 22 && p.z < 55) {
        e.plan = 'punch';
        e.windup = e.role === 'brute' ? 35 : 24;
        e.pose('WINDUP');
        return;
      }
    }
    const targetX = p.x + (e.uid % 2 ? 1 : -1) * (e.cooldown > 15 ? 145 : 64),
      targetY = p.y + (e.cooldown > 15 ? ((e.uid % 3) - 1) * 48 : 0);
    const mx = targetX - e.x,
      my = targetY - e.y,
      speed = e.speed * (e.enraged ? 1.2 : 1);
    e.walkTo(STREET.clamp(e.x+(Math.abs(mx)>8 ? Math.sign(mx)*speed : 0),this.backWall+25,this.gate-25),
      STREET.clamp(e.y+(Math.abs(my)>5 ? Math.sign(my)*speed*.62 : 0),STREET.top,STREET.bottom),Math.abs(mx)>200);
  }
  resolveBodies() {
    const all = [this.player, ...this.alive()];
    for (let i = 0; i < all.length; i++)
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i],
          b = all[j];
        if (!STREET.ready(a) || !STREET.ready(b) || a.z > 0 || b.z > 0) continue;
        if (Math.abs(a.y - b.y) < 18 && Math.abs(a.x - b.x) < 35) {
          const s = a.x <= b.x ? -1 : 1;
          a.x = STREET.clamp(a.x + s * 1.3, this.backWall + 8, this.gate - 8);
          b.x = STREET.clamp(b.x - s * 1.3, this.backWall + 8, this.gate - 8);
        }
      }
  }
  kill(a) {
    if (a === this.hudTarget) this.hudTargetUntil = this.tick + 90;
    if(a === this.player){
      this.breakGrab();
      if(this.rising) for(const target of this.rising.targets) if(target.state==='GRABBED'){
        target.pose('HIT_AIR');target.throwFrame=null;target.vz=0;target.knockX=0;
      }
      this.rising=null;
    }
    a.dead = true;
    a.pose('DEAD');
    a.z = 0;
    a.throwLanding = true;
    if (a.team === 1) {
      this.kills++;
      this.addScore(a.value);
      if (a.role === 'brute') this.items.push({ x: a.x, y: a.y, type: 'cash', age: 0 });
    } else {
      this.lives--;
      this.combo = 0;
      if (!a.koSpoken) {
        a.koSpoken = true;
        fighterVoice.stopAll();
        a.speak('ko', 110);
      }
    }
  }
  respawn() {
    this.resetDashTap();
    if (this.lives <= 0) {
      this.finish(false);
      return;
    }
    const p = this.player;
    p.dead = false;
    p.koSpoken = false;
    p.airAttacked = false;
    p.risingCooldown = 0;
    p.hp = p.maxHp;
    p.z = p.vz = p.vy = p.airX = p.airY = p.knockX = 0;
    p.throwFrame = null; p.throwFlight = p.throwLanding = false;
    p.chain = p.queue = p.comboTTL = p.burnTicks = 0;p.chainHit = false;
    p.jumpHits.clear();
    p.pose('IDLE');
    p.invuln = 180;
    p.cooldown = 0;
    p.y = 550;
    p.weapon = 0;
    this.timer = Math.max(this.timer, 90 * 60);
    this.effects(p.x, p.y - 60, '#83e7dc', 20);
    this.shockwaves.push({ x: p.x, y: p.y, r: 16, maxR: 125, age: 0, maxAge: 18, color: '#83e7dc' });
    this.announce('GET UP!  残り ' + this.lives, '#83e7dc');
  }
  voiceFrames(id, event, fallback = 3) {
    const seconds = fighterVoice.buffers.get(id + '-' + event)?.duration || fallback;
    return Math.ceil((seconds + .55) * 60);
  }
  currentTrack() {
    if (this.result === 'clear' || this.result === 'perfect') return 7;
    if (this.result === 'over') return 0;
    if (this.bossIntro > 0 || this.finale || this.alive().some((e) => e.kind === 'boss')) return 6;
    return this.stage?.music ?? 5;
  }
  resumeVoice() {
    if (this.bossIntro > 0 && this.stageIndex === 2) {
      this.startTwinIntro();
    } else if (this.bossIntro > 0) {
      this.bossIntro = this.voiceFrames(this.stage.boss, 'intro', 4);
      fighterVoice.play(this.stage.boss, 'intro', 1, 150);
    } else if (this.finale) {
      const f = this.finale;
      if (f.phase === 'slow') fighterVoice.play(f.voiceId || this.stage.boss, 'defeat', 1, 150);
      else this.player.speak('finish', 150);
    }
  }
  bossLine(kind, voiceId) {
    if (this.stageIndex === 3 && !this.lift) {
      return kind === 'intro'
        ? 'Welcome to the Iron Pit! Show this crowd your steel!'
        : 'Impossible... my iron reign... shattered!';
    }
    return VOICE_PROFILES[voiceId]?.lines?.[kind] || '';
  }
  beginFinale(boss) {
    if (this.finale || this.result) return;
    this.lift?.motor(false);
    MetroCrowd.stop();
    if(boss.twin && this.twins.some(e=>e!==boss&&e.hp>0)) {
      if(!boss.defeatSpoken){fighterVoice.play(boss.twin,'defeat',1,140);boss.defeatSpoken=true;this.announce(boss.label+' DOWN','#ffadc6');}
      return;
    }
    if(boss.twin)this.twinVolley=[];
    if(this.lift)this.lift.acid=[];
    for (const e of this.alive()) if (e !== boss && !e.twin) { e.hp = 0; this.kill(e); }
    const voiceId=boss.twin || this.stage.boss;
    this.finale = { phase: 'slow', frame: 0, boss, voiceId, minimum: this.voiceFrames(voiceId, 'defeat', 2) };
    this.hitstop = 0; this.player.queue = 0; this.player.attack = null;
    this.popups = [];
    this.resetDashTap(); input.keys = {}; input.just = {};
    fighterVoice.stopAll(); fighterVoice.play(voiceId, 'defeat', 1, 150);
    sound.playHit('heavy'); this.shake = 12;
  }
  updateFinale() {
    const f = this.finale; f.frame++;
    // 1/4-speed world motion; voice playback stays at its original pitch and duration.
    if (f.phase === 'slow') {
      if (f.frame % 4 === 0) {
        this.updateActor(f.boss);
        if(f.boss.twin)for(const e of this.twins)if(e!==f.boss&&e.hp<=0)this.updateActor(e);
        if (this.player.z > 0) {
          this.player.z = Math.max(0, this.player.z + this.player.vz);
          this.player.vz -= 0.72;
          if (this.player.z === 0) { this.player.vz = 0; this.player.pose('IDLE'); }
        }
        this.shake *= .82;
        for (const p of this.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.24; p.life--; }
        this.particles = this.particles.filter(p => p.life > 0);
      }
      if (f.frame >= Math.max(150, f.minimum) && f.boss.dead) {
        f.phase = 'victory'; f.frame = 0;
        this.player.z = this.player.vz = 0; this.player.pose('VICTORY'); this.shake = 0;
        fighterVoice.stopAll(); this.player.speak('finish', 150);
        f.duration = this.voiceFrames(this.player.data.id, 'finish', 4);
      }
    } else {
      this.updateActor(f.boss); // Let fire, the damage band and the defeated body fade during the final line.
      if (f.frame >= f.duration) this.finish(true);
    }
  }
  drawDialogue(c, name, line, color) {
    this.hudPanel(c, 230, 530, 820, 96, color);
    STREET.text(c, name, 254, 558, 15, color, 'left', '900');
    STREET.text(c, line, 640, 597, 23, '#fff0d9', 'center', '800');
  }
  finish(clear) {
    this.lift?.motor(false);
    MetroCrowd.stop();
    const cinematicWin = clear && this.finale?.phase === 'victory';
    this.finale = null;
    this.result = clear ? 'clear' : 'over';
    this.resultTick = 0;
    fighterVoice.stopAll();
    if (clear) {
      this.addScore(this.lives * 1000 + Math.ceil(this.timer / 60) * 10);
      this.player.pose('VICTORY');
      if (!cinematicWin) this.player.speak('win', 100);
      sound.playBGM(7);
      sound.playCue('clear');
    } else {
      sound.playBGM(0);
      sound.playCue('over');
    }
  }

  draw(c) {
    if(this.bonus){this.bonus.draw(this,c);return;}
    c.save();const arrival=this.metroEvent?.kind==='arrival'&&!this.metroEvent.swapped;
    const [mx,my]=this.metroShake();
    const shx = this.shake > 0.2 ? Math.sin(this.tick * 2) * this.shake : 0;
    const shy = this.shake > 0.2 ? Math.cos(this.tick * 3) * this.shake * 0.4 : 0;
    const totalShake = Math.hypot(mx + shx, my + shy);
    if (totalShake > 0.15) {
      const z = 1 + Math.min(0.036, totalShake * 0.0024);
      c.translate(W / 2 + mx + shx, 320 + my + shy);
      c.scale(z, z);
      c.translate(-W / 2, -320);
    }
    this.drawStreet(c);
    if(arrival)this.drawMetroTrain(c);
    c.save();
    c.translate(-Math.round(this.camera), 0);
    // Committed boss attacks display their lane before they can damage the player.
    for (const e of this.alive())
      if (e.state === 'WINDUP' && e.kind === 'boss') {
        c.fillStyle = 'rgba(255,80,55,' + (0.12 + 0.1 * Math.sin(e.f * 0.3)) + ')';
        c.strokeStyle = '#ed684c';
        c.lineWidth = 2;
        if(e.monster && e.plan==='breath') {
          const x=e.facing>0?e.x+75:e.x-760;
          c.fillRect(x,e.y-58,685,116);c.strokeRect(x,e.y-58,685,116);
          STREET.text(c,'FIRE BREATH',e.x+e.facing*340,e.y+5,18,'#ffd0a0','center','800',true);
        } else if (e.plan === 'charge') {
          const span = 30 * (e.enraged ? 18 : 14) + (e.armored ? 150 : 95);
          const x = e.facing > 0 ? e.x - 45 : e.x - span + 45;
          c.fillRect(x, e.y - STREET.hit.chargeDepth, span, STREET.hit.chargeDepth * 2);
          c.strokeRect(x, e.y - STREET.hit.chargeDepth, span, STREET.hit.chargeDepth * 2);
        } else {
          const rx = e.monster ? 210 : e.armored ? 205 : STREET.hit.slamRange;
          const ry = e.monster ? 82 : STREET.hit.slamDepth;
          c.beginPath();
          c.ellipse(e.x, e.y, rx, ry, 0, 0, Math.PI * 2);
          c.fill();
          c.stroke();
        }
      }
    if(this.stageIndex===2)this.drawTwinCombat(c);
    if(this.lift)this.lift.drawHazards(this,c);
    for (const sw of this.shockwaves) {
      const t = sw.age / sw.maxAge;
      c.save();
      c.globalAlpha = (1 - t) * 0.78;
      c.strokeStyle = sw.color;
      c.lineWidth = 1.5 + 4 * (1 - t);
      c.beginPath();
      c.ellipse(sw.x, sw.y, sw.r, sw.r * 0.34, 0, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
    const sorted = [
      ...this.props.filter((p) => p.hp > 0).map((p) => ({ y: p.y, kind: 'prop', data: p })),
      ...this.items.map((p) => ({ y: p.y, kind: 'item', data: p })),
      ...(this.stageIndex === 2 ? this.twinVolley.map((q) => ({ y: q.y + 1, kind: 'ring', data: q })) : []),
      ...(this.lift ? this.lift.acid.filter((b) => b.age <= b.travel).map((b) => ({ y: b.y + 1, kind: 'acid', data: b })) : []),
      ...[...this.enemies, this.player].map((a) => ({
        y: a.y + (a.state === 'THROWING' || a.state === 'HOLD' ? 2 : 0),
        kind: 'actor',
        data: a
      }))
    ].sort((a, b) => a.y - b.y);
    for (const o of sorted) {
      if (o.data.x < this.camera - 220 || o.data.x > this.camera + W + 220) continue;
      if(o.data===this.player&&arrival&&this.metroEvent.boarded)continue; // aboard: drawn inside the car by drawMetroTrain
      if (o.kind === 'actor'){o.data.render(c);c.globalAlpha=1;}
      else if (o.kind === 'prop') this.drawProp(c, o.data);
      else if (o.kind === 'ring') this.drawTwinRing(c, o.data);
      else if (o.kind === 'acid') this.lift.drawAcidBlob(c, o.data);
      else this.drawItem(c, o.data);
    }
    for (const p of this.particles) {
      c.fillStyle = p.color;
      c.globalAlpha = Math.min(1, p.life / 10);
      c.fillRect(p.x, p.y, 4, 4);
    }
    c.globalAlpha = 1;
    for (const p of this.popups) STREET.text(c, p.text, p.x, p.y, 19, p.color, 'center', '800', true);
    if (!this.locked && !this.metroEvent) {
      const goAlpha = 0.65 + 0.35 * Math.sin(this.tick * 0.16);
      const goShift = Math.sin(this.tick * 0.16) * 8;
      c.save(); c.globalAlpha = goAlpha;
      STREET.text(c, 'GO  ➜', Math.min(this.gate - 40, this.camera + 1140) + goShift, 360, 40, '#ffd08b', 'center', '900', true);
      c.restore();
    }
    c.restore();
    c.restore();
    if (!this.metroEvent) this.drawHUD(c);
    else {
      const bar = Math.min(1, this.metroEvent.f / 20, (this.metroEvent.total - this.metroEvent.f) / 20);
      if (bar < 0.99) { c.save(); c.globalAlpha = 1 - bar; this.drawHUD(c); c.restore(); }
    }
    this.drawMetroEvent(c);
    if (this.intro > 0 && !this.lift) this.overlay(c, 'STAGE 0' + (this.stageIndex+1), this.stage.title, this.stage.jp);
    if(this.intro>0 && this.lift)STREET.text(c,'STAGE 05   /   SKYHOOK ASCENT',W/2,287,32,'#fff2c7','center','900',true);
    if (this.lift && this.lift.bossBanner > 0) {
      const a = Math.min(1, this.lift.bossBanner / 20, (115 - this.lift.bossBanner) / 14);
      c.save(); c.globalAlpha = a;
      STREET.panel(c, W / 2 - 310, 212, 620, 62, 'rgba(10,18,22,.88)', '#bdfa5f');
      STREET.text(c, 'WARNING  /  VESPER MATRIARCH', W / 2, 252, 26, '#d9ff78', 'center', '900', true);
      c.restore();
    }
    if (this.bossIntro > 0) {
      STREET.text(c, 'WARNING / ' + this.stage.bossName, W/2, 245, 30, '#ff9876', 'center', '900', true);
      const voiceId=this.stageIndex===2?(this.twinIntroSpeaker || 'luka'):this.stage.boss;
      this.drawDialogue(c, this.stageIndex===2?voiceId.toUpperCase():this.stage.bossName, this.bossLine('intro', voiceId), '#ff9876');
    }
    if (this.finale) {
      const f = this.finale;
      if (f.phase === 'slow') {
        if (f.frame < 24) { c.fillStyle = 'rgba(255,228,180,' + (.22*(1-f.frame/24)) + ')'; c.fillRect(0,0,W,641); }
        STREET.text(c, 'FINAL IMPACT', W/2, 245, 32, '#ffe3ad', 'center', '900', true);
        const line = this.bossLine('defeat', f.voiceId);
        if (line) this.drawDialogue(c, f.boss.label || this.stage.bossName, line, '#ff9876');
      } else this.drawDialogue(c, this.player.data.name, VOICE_PROFILES[this.player.data.id].lines.finish, '#9debd4');
    }
    if (this.result) this.drawResult(c);
    if (this.owner.paused) this.overlay(c, 'PAUSED', 'TAKE A BREATH', 'ESC: 再開    Q: ゲーム選択に戻る');
  }
  trackHudTarget(a) {
    if (a.team !== 1) return;
    this.hudTarget = a;
    this.hudTargetUntil = this.tick + 240;
  }
  trackHudHit(a) {
    a.hudHp = Math.max(a.hudHp ?? a.hp, a.hp);
    a.hudHold = 24;
    this.trackHudTarget(a);
  }
  hudEnemy() {
    if (this.grapple) return this.grapple.victim;
    if (this.hudTarget && this.tick <= this.hudTargetUntil) return this.hudTarget;
    return this.alive().find(e => e.kind === 'boss') || null;
  }
  drawHealth(c, a, x, y, width, height, color) {
    const fraction = value => STREET.clamp(Number.isFinite(value / a.maxHp) ? value / a.maxHp : 0, 0, 1);
    const hp = fraction(a.hp), trail = Math.max(hp, fraction(a.hudHp ?? a.hp));
    c.save();
    // Inset steel surround, recessed dark track, warm damage memory, gloss and fine subdivisions.
    const rim = c.createLinearGradient(0, y-3, 0, y+height+3);
    rim.addColorStop(0, '#c4d3d9'); rim.addColorStop(.4, '#526b7b'); rim.addColorStop(1, '#213645');
    STREET.panel(c, x-3, y-3, width+6, height+6, rim, '#0a111c');
    STREET.panel(c, x, y, width, height, '#111823', '#030811');
    const inner = width-4, h = height-4, yy = y+2;
    c.fillStyle = '#efb876';c.fillRect(x+2, yy, inner*trail, h);
    if (hp > 0) {
      const fill = c.createLinearGradient(0, yy, 0, yy+h);
      fill.addColorStop(0, hp < .25 ? '#ffb590' : '#f4ffe6');
      fill.addColorStop(.22, hp < .25 ? '#ff765d' : color);
      fill.addColorStop(1, hp < .25 ? '#af283f' : '#24766f');
      c.fillStyle = fill;c.fillRect(x+2, yy, inner*hp, h);
      c.fillStyle = 'rgba(255,255,255,.5)';c.fillRect(x+2, yy, inner*hp, 1);
    }
    c.fillStyle = 'rgba(7,17,29,.45)';
    for(let i=1;i<20;i++)c.fillRect(Math.round(x+2+inner*i/20),yy,1,h);
    c.restore();
  }
  hudPanel(c,x,y,w,h,accent) {
    c.save();
    const fill=c.createLinearGradient(0,y,0,y+h);fill.addColorStop(0,'rgba(22,38,54,.97)');fill.addColorStop(1,'rgba(5,13,24,.94)');
    c.beginPath();c.moveTo(x+10,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-10);c.lineTo(x+w-10,y+h);c.lineTo(x,y+h);c.lineTo(x,y+10);c.closePath();
    c.fillStyle=fill;c.fill();c.strokeStyle='#4c6274';c.lineWidth=1;c.stroke();
    c.fillStyle=accent;c.fillRect(x+14,y+1,40,2);
    c.fillStyle='rgba(203,226,243,.13)';c.fillRect(x+14,y+5,w-28,1);
    c.restore();
  }
  drawHUD(c) {
    const p = this.player, enemy = this.hudEnemy(), twinHUD=this.stageIndex===2&&this.twins.length;
    c.save();
    this.hudPanel(c,24,20,440,twinHUD?202:184,'#7cedd4');
    STREET.text(c,'1P',42,48,13,'#83aab8','left','900');
    STREET.text(c,p.data.name,76,49,23,'#f1f7fa','left','900');
    STREET.text(c,'LIFE  × '+this.lives,446,47,14,'#f3d19a','right','800');
    this.drawHealth(c,p,44,62,400,22,'#83e8b9');
    STREET.text(c,'SCORE  '+String(this.score).padStart(7,'0'),42,109,13,'#cddfea');
    const next1Up = this.nextExtendScore();
    const rightInfo = p.weapon ? 'PIPE  '+p.weapon+'/8' : p.cooldown > 0 ? 'BURST  '+Math.ceil(p.cooldown/60)+'s' : next1Up ? '1UP  '+next1Up.toLocaleString() : 'BEST  '+this.bestScore.toLocaleString();
    STREET.text(c,rightInfo,446,109,12,p.cooldown > 0 ? '#f0a67c' : '#8fa6b8','right');
    c.fillStyle='#304454';c.fillRect(42,119,404,1);
    if(twinHUD) {
      this.twins.forEach((e,i)=>{const y=140+i*40;
        STREET.text(c,e.label,44,y,14,e.twin==='luka'?'#ffa0ad':'#9dd4ff','left','900');
        STREET.text(c,e.hp<=0?'K.O.':(e.enraged?'ENRAGED  ':'')+Math.ceil(e.hp)+' / '+e.maxHp,444,y,11,e.enraged?'#ffb48f':'#b4ccdc','right');
        this.drawHealth(c,e,44,y+7,400,14,e.twin==='luka'?'#ff8ca5':'#7fbfff');
      });
    } else {
    STREET.text(c,enemy ? enemy.label : 'NO TARGET',44,145,17,enemy?'#ffe2b4':'#607888','left','900');
    const status=enemy ? enemy.hp<=0?'K.O.':enemy.burnTicks>0?'BURN':enemy.kind==='boss'?(enemy.enraged?'ENRAGED':'BOSS'):'ENEMY' : '—';
    STREET.text(c,status,444,144,11,enemy?.burnTicks>0?'#ff9a57':'#b0a28c','right','800');
    this.drawHealth(c,enemy || {hp:0,maxHp:1,hudHp:0},44,156,400,17,enemy?.kind==='boss'?'#ffb578':'#f0d788');
    STREET.text(c,enemy ? Math.max(0,Math.ceil(enemy.hp))+' / '+enemy.maxHp : '攻撃・掴みで相手を表示',444,192,11,'#8fa6b8','right');
    }
    this.hudPanel(c,W/2-61,20,122,94,'#f4d29a');
    STREET.text(c,'TIME',W/2,44,11,'#a9bdca','center','800');
    STREET.text(c,String(Math.max(0,Math.ceil(this.timer/60))).padStart(3,'0'),W/2,85,36,this.timer<1800?'#ff8069':'#fff0cd','center','900');
    STREET.panel(c,W/2-61,118,122,20,'rgba(7,16,28,.82)','#34485e');
    STREET.text(c,'NEON UPRISING',W/2,132,10,'#c6d9e6','center','800');
    this.hudPanel(c,900,20,356,108,'#e4ad78');
    STREET.text(c,this.areaData().name,920,49,18,'#ffe0af','left','800');
    STREET.text(c,this.areaData().jp+'  /  '+(this.locked?'敵を一掃せよ':'先へ進め →'),920,76,14,'#c6d2da');
    c.fillStyle='#304454';c.fillRect(920,87,316,1);
    STREET.text(c,'WAVE '+Math.min(this.wave+1,this.areaData().waves.length)+' / '+this.areaData().waves.length,920,111,12,'#91adbf');
    STREET.text(c,'ENEMIES  '+this.alive().length,1236,111,12,'#d8c6a7','right');
    if(this.combo>1)STREET.text(c,this.combo+' HITS',W/2,174,29,'#ffe2a8','center','900');
    if(twinHUD&&this.twinCallUntil>this.tick)STREET.text(c,this.twinCall,W/2,214,23,'#fff2a7','center','900');
    c.restore();
    c.fillStyle = 'rgba(5,12,20,.87)';
    c.fillRect(0, 641, W, 79);
    STREET.text(
      c,
      '移動 WASD / 矢印    前×2：ダッシュ → J / Z：炎ダッシュ攻撃    ↓→↑：3段上昇技    ジャンプ K / X / SPACE    緊急技 L / C',
      W / 2,
      654,
      13,
      '#c8d9e2',
      'center'
    );
    STREET.text(
      c,
      'パンチ→ボディ→アッパー（命中で続く）    ↓を入れたまま3発目=投げ    ↓↑:3段上昇 / 掴みJ×2→Jで強打・Iで投げ    H: 詳しい操作',
      W / 2,
      672,
      12,
      '#8fa9ba',
      'center'
    );
    STREET.text(c, 'v' + STREET.version, W - 22, 700, 11, '#6f8796', 'right', '700');
  }
  overlay(c, kicker, title, sub) {
    c.fillStyle = 'rgba(4,11,20,.78)';
    c.fillRect(0, 240, W, 224);
    STREET.text(c, kicker, W / 2, 281, 15, '#f0b674', 'center', '800');
    STREET.text(c, title, W / 2, 352, 60, '#f4f0e8', 'center', '900');
    STREET.text(c, sub, W / 2, 409, 18, '#a8c4d1', 'center');
  }
  drawResult(c) {
    const fade = STREET.clamp(this.resultTick / 18, 0.25, 1);
    c.save();
    c.globalAlpha = fade;
    c.fillStyle = 'rgba(3,9,18,.88)';
    c.fillRect(0, 0, W, H);
    const clear = this.result === 'clear';
    STREET.text(
      c,
      this.stage.title + (clear ? ' / LIBERATED' : ' / FALLEN'),
      W / 2,
      150,
      18,
      '#e4b77e',
      'center',
      '800'
    );
    STREET.text(
      c,
      clear ? 'STAGE ' + (this.stageIndex+1) + ' CLEAR' : 'GAME OVER',
      W / 2,
      244,
      64,
      clear ? '#a2ead7' : '#f58f7d',
      'center',
      '900'
    );
    STREET.text(
      c,
      clear ? (this.stageIndex === 0 ? '鉄門の先に、闇に沈む廃工場が待ち受ける。' : this.stageIndex===1 ? '工場を抜けた先は、陽光きらめく海辺の楽園。' : this.stageIndex===2 ? '廃地下鉄の先、地下闘技場の巨漢が待ち受ける。' : this.lift ? '巨獣は落ちた。最上部の搬入口が開く。' : '地下闘技場の支配者を倒した。' ) : 'もう一度、この戦いに挑む。',
      W / 2,
      300,
      20,
      '#c3d3dd',
      'center'
    );
    STREET.text(
      c,
      'SCORE  ' + this.score + '     DEFEATED  ' + this.kills + '     LIFE  ' + this.lives + (this.bestScore ? '     BEST  ' + this.bestScore : ''),
      W / 2,
      382,
      21,
      '#f4d1a1',
      'center'
    );
    if (this.resultTick > 45) {
      STREET.text(c, (clear ? this.lift?'Enter: ゲーム選択へ':this.stageIndex===3?'Enter: ボーナスステージへ':'Enter: ステージ'+(this.stageIndex+2)+'へ進む' : 'Enter: このステージを再挑戦') + '     ESC: ゲーム選択', W / 2, 499, 18, '#a8beca', 'center');
    }
    if (clear) STREET.text(c, this.lift?'ALL STAGES CLEAR':this.stageIndex===3?'BONUS UNLOCKED  /  BREAKER YARD':'残機・スコアを引き継ぎ、体力を回復して次へ', W / 2, 551, 14, '#8497a6', 'center');
    c.restore();
  }
  drawProp(c, p) {
    if (BeltArt.drawProp(c, p)) return;
    c.save();
    c.translate(p.x, p.y);
    c.fillStyle = 'rgba(0,0,0,.4)';
    c.beginPath();
    c.ellipse(0, 0, 38, 9, 0, 0, 7);
    c.fill();
    if (p.type === 'crate') {
      STREET.panel(c, -30, -56, 60, 54, '#655036', '#b09262');
      c.strokeStyle = '#a18a61';
      c.lineWidth = 5;
      c.strokeRect(-25, -51, 50, 44);
      c.beginPath();
      c.moveTo(-25, -50);
      c.lineTo(25, -8);
      c.moveTo(25, -50);
      c.lineTo(-25, -8);
      c.stroke();
    } else {
      STREET.panel(c, -24, -64, 48, 62, '#43525a', '#87939a');
      for (const y of [-53, -16]) {
        c.fillStyle = '#77848b';
        c.fillRect(-26, y, 52, 5);
      }
      STREET.text(c, 'X', 0, -28, 20, '#ba8e62', 'center');
    }
    c.restore();
  }
  drawItem(c, p) {
    if (BeltArt.drawItem(this, c, p)) return;
    c.save();
    c.translate(p.x, p.y - 4 - Math.sin((p.age + this.tick) / 12) * 3);
    c.shadowBlur = 12;
    c.shadowColor = p.type === 'food' ? '#81e3ab' : '#eabe7b';
    if (p.type === 'food') {
      c.fillStyle = '#dd9d55';
      c.beginPath();
      c.ellipse(0, -8, 19, 11, -0.3, 0, 7);
      c.fill();
      c.fillStyle = '#fff0d6';
      c.fillRect(12, -8, 16, 5);
      STREET.text(c, 'FOOD', 0, 20, 11, '#a1eac1', 'center');
    } else if (p.type === 'cash') {
      STREET.panel(c, -16, -20, 32, 20, '#8a9e6c', '#c5d6a4');
      STREET.text(c, '$', 0, -4, 17, '#ecdfb3', 'center');
    } else {
      c.fillStyle = '#c3cbd0';
      c.fillRect(-35, -8, 70, 7);
      STREET.text(c, 'PIPE', 0, 20, 11, '#d5e6e9', 'center');
    }
    c.restore();
  }

  drawStreet(c) {
    if(this.lift){this.lift.draw(this,c);return;}
    if (BeltArt.drawStreet(this, c)) return;
    c.fillStyle = '#0b1420';
    c.fillRect(0, 0, W, H);
    const art = StageArt.artwork.get(1);
    if (art) {
      c.save();
      c.globalAlpha = 0.62;
      const offset = -(this.camera * 0.18) % 1280;
      for (let i = -1; i < 2; i++)
        c.drawImage(art.image, 0, 0, art.image.width, art.horizon, offset + i * 1280, 0, 1280, 400);
      c.restore();
    }
    const cam = this.camera;
    // Every block has its own storefront, shutters, fire escape, brickwork and signage.
    c.save();
    c.translate(-cam, 0);
    for (let i = Math.max(0, Math.floor(cam / 310) - 1); i < Math.min(20, Math.ceil((cam + W) / 310) + 1); i++) {
      const x = i * 310,
        tall = i % 3 === 0 ? 145 : 190,
        colors = ['#24303a', '#302b38', '#25383d', '#30333b'];
      STREET.panel(c, x, tall, 302, 436 - tall, colors[i % 4], '#4d5159');
      c.fillStyle = '#171c27';
      c.fillRect(x + 9, tall + 12, 282, 72);
      for (let k = 0; k < 6; k++) {
        c.fillStyle = (k + i) % 3 ? '#665548' : '#9e8660';
        c.fillRect(x + 19 + k * 45, tall + 23, 28, 42);
        c.fillStyle = '#222b36';
        c.fillRect(x + 32 + k * 45, tall + 23, 3, 42);
      }
      for (let y = tall + 90; y < 425; y += 15) {
        c.fillStyle = '#41414a';
        c.fillRect(x + 4, y, 294, 1);
        for (let bx = 0; bx < 7; bx++) c.fillRect(x + bx * 47 + (y % 30 ? 24 : 0), y, 1, 15);
      }
      STREET.panel(c, x + 28, 302, 246, 124, '#17212b', '#586069');
      for (let y = 310; y < 425; y += 8) {
        c.fillStyle = y % 16 ? '#323d46' : '#3d454b';
        c.fillRect(x + 31, y, 240, 3);
      }
      const names = ['NIGHT OWL', 'PAWN / 24H', 'DEAD PIXEL', 'NO VACANCY', 'BLACK MARKET', 'IRON DISTRICT'];
      const color = i % 2 ? '#ed8669' : '#76cec9';
      STREET.panel(c, x + 20, 263, 262, 34, '#141b27', color);
      STREET.text(c, names[i % 6], x + 151, 287, 19, color, 'center', '900');
      STREET.text(
        c,
        ['NO LAW', 'VOSS RULES', 'KEEP OUT', 'BURN IT'][i % 4],
        x + 85,
        395,
        20,
        i % 2 ? '#a57278' : '#6c9b9a',
        'center',
        '900'
      );
      // Chipped masonry, rust streaks, rivets, taped notices and disconnected utility boxes.
      for (let n = 0; n < 65; n++) {
        const px = x + 7 + ((n * 73 + i * 17) % 285),
          py = tall + 8 + ((n * 41 + i * 31) % (426 - tall));
        c.fillStyle = n % 3 ? 'rgba(185,177,154,.09)' : 'rgba(3,9,18,.24)';
        c.fillRect(px, py, 3 + (n % 7), 1 + (n % 3));
      }
      for (let y = 312; y < 425; y += 22) {
        c.fillStyle = '#8a7d6a';
        c.fillRect(x + 35, y, 2, 2);
        c.fillRect(x + 267, y, 2, 2);
      }
      STREET.panel(c, x + 242, tall + 97, 39, 45, '#566167', '#879092');
      for (let n = 0; n < 5; n++) {
        c.fillStyle = '#27353e';
        c.fillRect(x + 247, tall + 105 + n * 6, 28, 2);
      }
      c.strokeStyle = '#111921';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(x + 259, tall + 142);
      c.lineTo(x + 259, 259);
      c.lineTo(x + 285, 259);
      c.lineTo(x + 285, 420);
      c.stroke();
      const paper = i % 2 ? '#8b9b92' : '#af9b83';
      STREET.panel(c, x + 185, 354, 31, 43, paper, null);
      STREET.text(c, i % 2 ? 'MISSING' : 'WANTED', x + 200, 365, 5, '#222a31', 'center', '900');
      c.fillStyle = '#465052';
      c.fillRect(x + 194, 371, 13, 13);
      c.fillRect(x + 190, 390, 21, 2);
      c.fillStyle = '#d0b877';
      c.fillRect(x + 182, 350, 10, 5);
      c.fillRect(x + 208, 393, 11, 4);
      c.strokeStyle = '#0a1723';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, 230);
      c.quadraticCurveTo(x + 150, 261, x + 310, 216);
      c.stroke();
      if (i % 3 === 0) {
        c.fillStyle = '#191d27';
        c.fillRect(x + 278, 191, 8, 241);
        for (let y = 203; y < 427; y += 19) c.fillRect(x + 258, y, 30, 4);
        c.fillRect(x + 211, 244, 90, 7);
      }
      c.fillStyle = '#0b1018';
      c.fillRect(x + 298, tall, 12, 292);
      c.fillStyle = '#5d666a';
      c.fillRect(x + 4, 430, 298, 9);
      if (i > 15) {
        c.strokeStyle = '#748083';
        c.lineWidth = 2;
        for (let j = 0; j < 9; j++) {
          c.beginPath();
          c.moveTo(x + j * 35, 302);
          c.lineTo(x + j * 35 + 110, 432);
          c.stroke();
        }
      }
    }
    if (cam > 2100 && cam < 3900) {
      c.fillStyle = '#131b25';
      c.fillRect(2480, 170, 1240, 58);
      for (let x = 2500; x < 3720; x += 400) {
        c.fillStyle = '#3f464c';
        c.fillRect(x, 224, 65, 212);
        c.fillStyle = '#202b37';
        c.fillRect(x + 10, 230, 10, 204);
      }
    }
    // Asphalt has a broad traversable depth plane, separate from the distant city image.
    const floor = c.createLinearGradient(0, 435, 0, 650);
    floor.addColorStop(0, '#39454d');
    floor.addColorStop(0.12, '#26343d');
    floor.addColorStop(1, '#17232e');
    c.fillStyle = floor;
    c.fillRect(cam, 438, W, 215);
    c.fillStyle = '#819295';
    c.fillRect(cam, 440, W, 3);
    c.fillStyle = '#111e2a';
    c.fillRect(cam, 450, W, 7);
    for (let i = Math.floor(cam / 130); i < (cam + W) / 130; i++) {
      c.fillStyle = '#a99873';
      c.fillRect(i * 130, 617, 68, 4);
      c.fillStyle = '#374750';
      c.fillRect(i * 130 + 40, 531 + (i % 3) * 15, 72, 2);
      c.fillStyle = '#0f1b24';
      c.fillRect(i * 130 + 65, 476, 45, 13);
      for (let n = 0; n < 6; n++) {
        c.fillStyle = '#45545b';
        c.fillRect(i * 130 + 68 + n * 7, 477, 2, 11);
      }
    }
    for (let i = Math.floor(cam / 400); i < (cam + W) / 400; i++) {
      const x = i * 400 + 90;
      c.fillStyle = i % 2 ? 'rgba(229,108,124,.08)' : 'rgba(100,210,209,.10)';
      c.beginPath();
      c.ellipse(x + 80, 574, 118, 18, -0.1, 0, 7);
      c.fill();
      for (let j = 0; j < 8; j++) {
        c.fillStyle = '#4b5357';
        c.fillRect(x + j * 33, 490 + ((j * 29) % 120), 3 + (j % 3), 2);
      }
      c.fillStyle = '#0c1923';
      c.fillRect(x, 242, 7, 199);
      c.fillStyle = '#a1b7b7';
      c.fillRect(x - 22, 239, 55, 7);
      c.fillStyle = '#f3d69d';
      c.fillRect(x - 18, 246, 47, 4);
      const g = c.createRadialGradient(x + 5, 280, 8, x + 5, 280, 125);
      g.addColorStop(0, 'rgba(255,210,148,.14)');
      g.addColorStop(1, 'rgba(255,210,148,0)');
      c.fillStyle = g;
      c.fillRect(x - 120, 248, 250, 190);
    }
    // Abandoned patrol car, alley fire and boss gate are landmarks, not combat obstructions.
    for (const x of [700, 3300, 4500]) {
      c.fillStyle = '#0d1621';
      c.fillRect(x, 390, 160, 45);
      c.fillStyle = '#44515d';
      c.fillRect(x + 12, 398, 136, 25);
      c.fillStyle = '#728488';
      c.fillRect(x + 38, 368, 78, 31);
      c.fillStyle = '#172530';
      c.fillRect(x + 44, 373, 65, 22);
      for (const off of [29, 128]) {
        c.fillStyle = '#0a121b';
        c.beginPath();
        c.arc(x + off, 434, 16, 0, 7);
        c.fill();
        c.fillStyle = '#6c7880';
        c.fillRect(x + off - 4, 429, 8, 8);
      }
      c.fillStyle = Math.floor(this.tick / 25) % 2 ? '#e75964' : '#4ca9ca';
      c.fillRect(x + 65, 361, 20, 7);
    }
    for (const x of [1450, 2780, 4820]) {
      STREET.panel(c, x, 392, 36, 42, '#4e4a43', '#817261');
      for (let j = 0; j < 6; j++) {
        const h = 18 + Math.sin(this.tick * 0.16 + j) * 9;
        c.fillStyle = j % 2 ? '#efb463' : '#d87446';
        c.beginPath();
        c.moveTo(x + j * 6, 397);
        c.lineTo(x + j * 6 + 5, 397 - h);
        c.lineTo(x + j * 6 + 10, 397);
        c.fill();
      }
      c.fillStyle = 'rgba(151,145,141,.12)';
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        c.ellipse(
          x + 18 + Math.sin(this.tick * 0.02 + j) * 10,
          373 - ((this.tick + j * 20) % 80),
          12 + j * 5,
          15 + j * 5,
          0,
          0,
          7
        );
        c.fill();
      }
    }
    c.fillStyle = '#0e1620';
    c.fillRect(5910, 185, 210, 250);
    for (let x = 5920; x < 6120; x += 19) {
      c.fillStyle = '#596168';
      c.fillRect(x, 190, 6, 242);
    }
    STREET.text(c, 'VOSS', 6017, 256, 43, '#df8269', 'center', '900');
    c.restore();
    // Rain and smoke are deterministic decoration, independent of combat simulation.
    c.strokeStyle = 'rgba(165,191,209,.17)';
    c.lineWidth = 1;
    for (let i = 0; i < 55; i++) {
      const x = (i * 173 + this.tick * 2) % W,
        y = (i * 91 + this.tick * 8) % 640;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 7, y + 18);
      c.stroke();
    }
    const shade = c.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(4,10,20,.32)');
    shade.addColorStop(0.5, 'rgba(4,10,20,0)');
    shade.addColorStop(1, 'rgba(4,10,20,.18)');
    c.fillStyle = shade;
    c.fillRect(0, 0, W, H);
  }
}

// Additive scene routing: the original fighting simulation stays in Game.updateBattle.
const classicUpdate = Game.prototype.update,
  classicDraw = Game.prototype.draw,
  classicPause = Game.prototype.togglePause;
Game.prototype.openHub = function () {
  this.street?.lift?.motor(false);
  ThrowMotion.cancel(this);
  if (this.street) this.street.breakGrab();
  fighterVoice.stopAll();
  MetroCrowd.stop();
  MetroSound.stopAll();
  this.scene = 'HUB';
  this.streetStageMenu = false;
  this.paused = false;
  this.hubChoice = this.hubChoice || 0;
  this.street = null;
  input.keys = {};
  input.clear();
  if (this.modalOpen) toggleModal(false);
  sound.playBGM(0);
};
// Roster card rectangle shared by STREET_SELECT drawing and click detection. Pitch shrinks when CHARACTERS grows past 6.
Game.prototype.streetCard = function (i) {
  const n = CHARACTERS.length,
    pitch = Math.min(200, Math.floor((W - 80) / n));
  return { x: 42 + i * pitch, y: 200, w: pitch - 12, h: 260 };
};
// Small HUB-only shortcut; starts a fresh run at the selected stage after choosing a hero.
Game.prototype.streetStageButton = function () { return {x:1000,y:658,w:218,h:30}; };
Game.prototype.streetStageOption = function (i) { return {x:1000,y:652-STREET_STARTS.length*36+i*36,w:218,h:36}; };
Game.prototype.updateStreetStageMenu = function () {
  if(input.clicked&&STREET.inside(this.streetStageButton())) {
    this.streetStageMenu=!this.streetStageMenu;this.streetStageCursor=STREET_STARTS.findIndex(option=>option.id===(this.streetStartStage??0));
    sound.playUI('cursor');return true;
  }
  if(!this.streetStageMenu)return false;
  if(STREET.press('ArrowUp','KeyW')){this.streetStageCursor=(this.streetStageCursor+STREET_STARTS.length-1)%STREET_STARTS.length;sound.playUI('cursor');}
  if(STREET.press('ArrowDown','KeyS')){this.streetStageCursor=(this.streetStageCursor+1)%STREET_STARTS.length;sound.playUI('cursor');}
  let choose=STREET.press('Enter','Space','KeyJ','KeyZ');
  if(input.clicked) {
    for(let i=0;i<STREET_STARTS.length;i++)if(STREET.inside(this.streetStageOption(i))){this.streetStageCursor=i;choose=true;}
    this.streetStageMenu=false;
  }
  if(choose){this.streetStartStage=STREET_STARTS[this.streetStageCursor].id;this.streetStageMenu=false;this.hubChoice=1;sound.playUI('confirm');}
  return true;
};
Game.prototype.drawStreetStageMenu = function () {
  const r=this.streetStageButton(),hover=STREET.inside(r),selected=this.streetStartStage||0;
  STREET.panel(ctx,r.x,r.y,r.w,r.h,hover?'#182634':'#101b28',hover?'#667c8c':'#344454');
  STREET.text(ctx,'ベルト開始：'+STREET_STARTS.find(option=>option.id===selected).label+'  ▾',r.x+r.w/2,r.y+20,12,'#96aab9','center');
  if(this.streetStageMenu)for(let i=0;i<STREET_STARTS.length;i++){
    const q=this.streetStageOption(i),active=i===this.streetStageCursor||STREET.inside(q);
    STREET.panel(ctx,q.x,q.y,q.w,q.h,active?'#233747':'#101b28','#405363');
    const option=STREET_STARTS[i];STREET.text(ctx,(option.id===selected?'✓ ':'')+(option.id==='bonus'?'BONUS':i+1)+'  '+option.title,q.x+12,q.y+23,12,active?'#e0eaf0':'#9db2c2');
  }
};
Game.prototype.startStreet = function (index, stage = 0, carry = null) {
  this.street?.lift?.motor(false);
  if((stage===3||stage===4)&&!FighterSprites.metroMasksReady){this.scene='STREET_SELECT';this.metroPreparing=true;BeltArt.ready.then(()=>{this.metroPreparing=false;if(this.scene==='STREET_SELECT')this.startStreet(index,stage,carry);});return;}
  MetroCrowd.stop();
  MetroSound.stopAll();
  fighterVoice.stopAll();
  this.paused = false;
  this.scene = 'STREET';
  this.p1Char = index;
  this.street = new NeonUprising(this, index, stage, carry);
  input.clear();
};
Game.prototype.togglePause = function () {
  if (this.scene === 'STREET') {
    if (this.street.result) return;
    this.paused = !this.paused;
    this.street.resetDashTap();
    if (this.paused) {
      this.street.lift?.motor(false);
      MetroCrowd.stop();
      MetroSound.stopAll();
      fighterVoice.stopAll();
      input.keys = {};
    } else {
      this.street.resumeVoice();
    }
    sound.playUI('cursor');
  } else classicPause.call(this);
};
Game.prototype.update = function () {
  if (!['HUB', 'STREET_SELECT', 'STREET'].includes(this.scene)) {
    classicUpdate.call(this);
    return;
  }
  if (this.isPaused()) {
    this.street?.lift?.motor(false);
    MetroCrowd.stop();
    if (this.scene === 'STREET') this.street.resetDashTap();
    input.clear();
    return;
  }
  this.stageTick++;
  if (this.scene === 'STREET') this.street.update();
  else if (this.scene === 'HUB') {
    // v2.8.1 start gate: browsers keep audio locked until a user gesture, and the first click on a card used to
    // leave the HUB at once, so its music was never heard. The first click / key now only starts (the input
    // handlers already called sound.init() and ensureBGM()). Escape and modifier keys are not gestures for browsers.
    if (this.awaitStart) {
      if (input.clicked || Object.keys(input.just).some((code) => !/^(Escape|Shift|Control|Alt|Meta|OS)/.test(code))) {
        this.awaitStart = false;
        sound.playUI('confirm');
      }
      input.clear();
      return;
    }
    if(this.updateStreetStageMenu()){input.clear();return;}
    if (STREET.press('ArrowLeft','ArrowRight', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS')) {
      this.hubChoice = 1 - (this.hubChoice || 0);
      sound.playUI('cursor');
    }
    let enter = STREET.press('Enter', 'Space', 'KeyJ', 'KeyZ');
    if (input.clicked)
      for (let i = 0; i < 2; i++)
        if (STREET.inside({ x: 62 + i * 590, y: 221, w: 566, h: 350 })) {
          this.hubChoice = i;
          enter = true;
        }
    if (enter) {
      sound.playUI('confirm');
      this.scene = this.hubChoice ? 'STREET_SELECT' : 'TITLE';
    }
  } else {
    if (this.metroPreparing) { input.clear(); return; }
    if (STREET.press('ArrowLeft', 'KeyA')) { this.p1Char = (this.p1Char + CHARACTERS.length - 1) % CHARACTERS.length; sound.playUI('cursor'); }
    if (STREET.press('ArrowRight', 'KeyD')) { this.p1Char = (this.p1Char + 1) % CHARACTERS.length; sound.playUI('cursor'); }
    let enter = STREET.press('Enter', 'Space', 'KeyJ', 'KeyZ');
    if (input.clicked)
      for (let i = 0; i < CHARACTERS.length; i++)
        if (STREET.inside(this.streetCard(i))) {
          this.p1Char = i;
          enter = true;
        }
    if (enter) { sound.playUI('confirm'); this.startStreet(this.p1Char,this.streetStartStage||0); }
  }
  input.clear();
};
Game.prototype.draw = function () {
  if (this.scene === 'STREET') {
    ctx.clearRect(0, 0, W, H);
    this.street.draw(ctx);
    return;
  }
  if (!['HUB', 'STREET_SELECT'].includes(this.scene)) {
    classicDraw.call(this);
    return;
  }
  ctx.save();
  StageArt.draw(ctx, 1, 0, this.stageTick, false);
  ctx.fillStyle = 'rgba(4,11,22,.86)';
  ctx.fillRect(0, 0, W, H);
  if (this.scene === 'HUB') {
    STREET.text(ctx, 'CHRONO BLITZ / ARCADE COLLECTION', 64, 65, 15, '#92abbc', 'left', '800');
    STREET.text(ctx, 'VERSION ' + STREET.version, W - 64, 65, 13, '#7c93a3', 'right', '800');
    STREET.text(ctx, 'CHOOSE YOUR BATTLE', 64, 132, 47, '#f0efea', 'left', '900');
    STREET.text(ctx, '二つの戦場。一つの闘志。', 66, 170, 18, '#9fb1c1');
    for (let i = 0; i < 2; i++) {
      const x = 62 + i * 590,
        selected = (this.hubChoice || 0) === i,
        color = i ? '#efaf78' : '#71dce2';
      STREET.panel(ctx, x, 221, 566, 350, selected ? '#182a39' : '#111c2c', selected ? color : '#344456');
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 1, 222, 564, 200);
      ctx.clip();
      ctx.globalAlpha = 0.45;
      ctx.translate(x, 222);
      ctx.scale(566 / 1280, 200 / 720);
      StageArt.draw(ctx, i ? 1 : 0, 0, this.stageTick, false);
      ctx.restore();
      for (let j = 0; j < 2; j++) {
        const f = this.getPreviewFighter((i * 3 + j) % CHARACTERS.length);
        f.animTick = this.stageTick;
        ctx.save();
        ctx.translate(x + 165 + j * 240, 422);
        ctx.scale(1.2, 1.2);
        f.drawBody(ctx, 0, 0, j ? -1 : 1, 'IDLE', 0, false);
        ctx.restore();
      }
      STREET.text(
        ctx,
        i ? '02 / SIDE-SCROLLING ACTION' : '01 / VERSUS FIGHTING',
        x + 24,
        251,
        12,
        color,
        'left',
        '800'
      );
      STREET.text(ctx, i ? 'NEON UPRISING' : 'OVERDRIVE', x + 24, 467, 36, '#f1efea', 'left', '900');
      STREET.text(ctx, i ? '犯罪都市を、拳で切り拓け。' : '一対一、限界を超える決闘。', x + 24, 503, 17, '#bdd0da');
      STREET.text(
        ctx,
        i ? '1 PLAYER  /  5 STAGES + BONUS: CITY · FACTORY · RESORT · METRO · SKYHOOK' : 'ARCADE  /  VS CPU  /  VS 2P  /  TRAINING',
        x + 24,
        540,
        12,
        color,
        'left',
        '700'
      );
      if (selected) STREET.text(ctx, 'SELECTED', x + 540, 251, 11, color, 'right', '800');
    }
    STREET.text(
      ctx,
      '← → / A D で選択     ENTER で決定     またはカードをクリック',
      W / 2,
      623,
      16,
      '#b8cad8',
      'center'
    );
    this.drawStreetStageMenu();
    if (this.awaitStart) {
      // Draw only: pulse comes from stageTick, no state or RNG is touched.
      const pulse = 0.72 + 0.28 * Math.sin(this.stageTick * 0.09);
      ctx.fillStyle = 'rgba(3,8,17,.62)';
      ctx.fillRect(0, 0, W, H);
      STREET.panel(ctx, W / 2 - 330, 300, 660, 150, '#0d1826', '#71dce2');
      ctx.globalAlpha = pulse;
      STREET.text(ctx, 'PRESS ANY KEY  /  CLICK TO START', W / 2, 362, 30, '#f1efea', 'center', '900');
      ctx.globalAlpha = 1;
      STREET.text(ctx, 'キーを押すか、画面をクリックするとスタートします（音楽が流れます）', W / 2, 408, 16, '#b8cad8', 'center');
    }
  } else {
    STREET.text(ctx, 'NEON UPRISING', 44, 65, 18, '#efb980', 'left', '900');
    STREET.text(ctx, 'VERSION ' + STREET.version, W - 44, 65, 13, '#7c93a3', 'right', '800');
    STREET.text(ctx, this.metroPreparing?'PREPARING COLORS…':'CHOOSE YOUR REBEL', 44, 120, 44, '#efeee8', 'left', '900');
    const start=STREET_STARTS.find(option=>option.id===(this.streetStartStage??0));
    STREET.text(ctx, 'START '+start.label+' / '+start.title, 44, 163, 17, '#9bb7c7');
    for (let i = 0; i < CHARACTERS.length; i++) {
      const d = CHARACTERS[i],
        r = this.streetCard(i),
        cx = r.x + r.w / 2,
        sel = this.p1Char === i;
      STREET.panel(ctx, r.x, r.y, r.w, r.h, sel ? '#243340' : '#111e2e', sel ? d.color : '#344859');
      const f = this.getPreviewFighter(i);
      f.animTick = this.stageTick;
      ctx.save();
      ctx.translate(cx, 385);
      f.drawBody(ctx, 0, 0, 1, 'IDLE', 0, false);
      ctx.restore();
      STREET.text(ctx, d.name, cx, 413, 22, d.color, 'center', '900');
      STREET.text(ctx, d.jpName, cx, 441, 13, '#c4d5df', 'center');
    }
    const d = CHARACTERS[this.p1Char];
    STREET.text(ctx, d.title, 44, 507, 21, d.color);
    STREET.text(
      ctx,
      'POWER ' + d.stats[0] + ' / SPEED ' + d.stats[1] + ' / REACH ' + d.stats[2],
      44,
      540,
      16,
      '#bfd0d9'
    );
    STREET.text(
      ctx,
      '移動: WASD/矢印   連撃: J/Z (↓+3発目=投げ)   前×2+J: 炎ダッシュ   ↓→↑: 3段上昇   ジャンプ: K/X   緊急技: L/C',
      44,
      583,
      15,
      '#dfc59d'
    );
    STREET.text(ctx, '← → で選択  /  ENTER またはカードをクリックで出撃  /  ESC で戻る', 44, 626, 15, '#91aaba');
  }
  ctx.restore();
};
// Avoid stuck movement on tab switch. Pause active runs until the player explicitly resumes.
window.addEventListener('blur', () => {
  game.street?.lift?.motor(false);
  MetroCrowd.stop();
  MetroSound.stopAll();
  input.keys = {};
  input.clear();
  if (game.scene === 'STREET' && !game.street.result) {
    game.street.resetDashTap();
    game.paused = true;
    fighterVoice.stopAll();
  }
  // The versus battle pauses too; otherwise the CPU keeps hitting a player whose keys were just released.
  else if (game.scene === 'BATTLE' && !game.paused && game.roundOverTimer === 0) {
    game.paused = true;
    fighterVoice.stopAll();
  }
});
