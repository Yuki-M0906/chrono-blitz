// Builds the distributable: ai_studio_code.html (code only) + data/*.js (asset packs as data URIs).
// v2.6.0: assets moved out of the HTML because the single file passed GitHub's 100 MB limit. Packs are plain
// scripts so the game still opens from file:// (fetch() and canvas pixel reads of separate PNG files would be
// blocked there). Run: node tools/build-sprites.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'ai_studio_code.html');
const dataDir = path.join(root, 'data');
const b64 = (...parts) => fs.readFileSync(path.join(root, ...parts)).toString('base64');
const characters = ['kagura', 'volt', 'freya', 'titan', 'ayame', 'celine'];
const stageIds = ['crimson','cyber','crystal','harbor'];
const stageHorizons = [660/822,635/822,636/821,604/821];
const voiceProfiles=JSON.parse(fs.readFileSync(path.join(root,'assets/voices/manifest.json'),'utf8')).profiles;
const artManifest=JSON.parse(fs.readFileSync(path.join(root,'assets/belt/art/manifest.json'),'utf8'));
const art = filter => Object.fromEntries(Object.entries(artManifest.assets).filter(([id]) => filter(id)).map(([id, entry]) => [id, {...entry,
  src: 'data:image/' + (entry.file.endsWith('.jpg') ? 'jpeg' : 'png') + ';base64,' + b64('assets/belt/art', entry.file)}]));

// ---- Asset packs. Order matters: the game reads keys in insertion order. Each pack stays below 45 MB (checked).
const PRISON_MOVES = /^prison-sheet-(attack|hit|getup|aim|summon|enrage)-/;
const PRISON_VARIANTS = /^prison-sheet-(.+-)?(enforcer|gunbot|heavybot)$/;
const PRISON_SCENERY = /^prison-sheet-(fx-slam|fx-plasma|fx-hit|ambient|fore-)/;
const packs = [
  ...characters.map(id => ({name: 'sprites-' + id, kind: 'sprites', data: Object.fromEntries([id, id + '-motion', id + '-throw', id + '-locomotion'].filter(key =>
    // v3.21.0 [ANIM-217]: the walk / run sheet is optional; a character without one keeps the older cells.
    !key.endsWith('-locomotion') || fs.existsSync(path.join(root, 'assets', 'sprites', 'design-v33', key + '.png'))).map(key =>
    [key, 'data:image/png;base64,' + b64('assets', 'sprites', 'design-v33', key + '.png')]))})),
  {name: 'stages', kind: 'stages', data: stageIds.map((id, i) => ({id, horizon: stageHorizons[i], src: 'data:image/png;base64,' + b64('assets/stages', id + '.png')}))},
  {name: 'voices', kind: 'voices', data: Object.fromEntries(Object.entries(voiceProfiles).flatMap(([id, profile]) => Object.keys(profile.lines).map(event =>
    [id + '-' + event, 'data:audio/wav;base64,' + b64('assets/voices', id + '-' + event + '.wav')])))},
  // v3.33.0 [REPO-270] Every belt pack lists what it takes (by prefix or by name). Until v3.32.0 'belt-actors' was
  // "everything the other packs do not take" and had grown to 48.5 MB, 1.2 MB under GitHub's 50 MB warning, like
  // 'belt-backgrounds' (48.8 MB). Both are split by stage. The checks below the list fail the build when an image
  // of the manifest is in no pack or in two, or when a pack passes 45 MB.
  {name: 'belt-backgrounds', kind: 'beltArt', data: art(id => id.startsWith('district-'))},
  {name: 'factory-backgrounds', kind: 'beltArt', data: art(id => id.startsWith('factory-'))},
  {name: 'belt-actors', kind: 'beltArt', data: art(id => ['props', 'fx-fire', 'rise-fx', 'yard-gt', 'yard-debris'].includes(id) || id.startsWith('voss-'))},
  {name: 'factory-actors', kind: 'beltArt', data: art(id => id === 'maw' || id.startsWith('maw-'))},
  {name: 'belt-v3280', kind: 'beltArt', data: art(id => id.startsWith('v3280-'))},
  {name: 'belt-v3290', kind: 'beltArt', data: art(id => id.startsWith('v3290-'))},
  // v3.35.0 Armed walk (8 cells x 5 weapons a hero) and the street enemies' own bodies (4 sheets a body).
  // v3.36.0 The armed run sheets (v3360-holdrun-*) share this pack.
  {name: 'belt-v3350', kind: 'beltArt', data: art(id => id.startsWith('v3350-') || id.startsWith('v3360-'))},
  {name: 'street-mooks', kind: 'beltArt', data: art(id => id.startsWith('mook-'))},
  {name: 'boss-climax', kind: 'beltArt', data: art(id => id.startsWith('v3370-') || id.startsWith('v3500-') || id.startsWith('v3511-'))},
  {name: 'skyhook-art', kind:'beltArt',data:art(id=>id.startsWith('ascent-')||id.startsWith('skyhook-'))},
  {name: 'skyhook-actors', kind:'beltArt',data:art(id=>id.startsWith('hoist-'))},
  {name: 'resort-backgrounds',kind:'beltArt',data:art(id=>id.startsWith('resort-'))},
  {name: 'resort-actors',kind:'beltArt',data:art(id=>id.startsWith('beach-')&&!id.startsWith('beach-warlord'))},
  {name:'metro-backgrounds',kind:'beltArt',data:art(id=>id.startsWith('metro-'))},
  {name:'metro-actors',kind:'beltArt',data:art(id=>id==='subway-train'||id.startsWith('beach-warlord')||id==='arena-crowd'||id.startsWith('v3380-'))},
  {name:'prison-backgrounds',kind:'beltArt',data:art(id=>(id.startsWith('prison-')&&!id.startsWith('prison-sheet-'))||id.startsWith('v3410-')||id.startsWith('v3440-'))},
  // v3.46.0 [BUILD-371] The attack / hit / getting-up cells and the warden's acting have a pack of their own.
  // v3.47.0 [BUILD-381] The three enemies with a body of their own since prison-v3470 and the painted effects,
  // foreground and props have a pack each.
  {name:'prison-actors',kind:'beltArt',data:art(id=>id.startsWith('prison-sheet-')&&!PRISON_MOVES.test(id)&&!PRISON_VARIANTS.test(id)&&!PRISON_SCENERY.test(id))},
  {name:'prison-moves',kind:'beltArt',data:art(id=>PRISON_MOVES.test(id)&&!PRISON_VARIANTS.test(id))},
  {name:'prison-variants',kind:'beltArt',data:art(id=>PRISON_VARIANTS.test(id))},
  {name:'prison-scenery',kind:'beltArt',data:art(id=>PRISON_SCENERY.test(id))},
  {name: 'belt-dash', kind: 'beltArt', data: art(id => id.startsWith('dash-'))},
  {name:'flight-scenery',kind:'beltArt',data:art(id=>id.startsWith('flight-')&&!/^flight-(crew|boss)-/.test(id))},
  {name:'flight-actors',kind:'beltArt',data:art(id=>/^flight-(crew|boss)-/.test(id))},
  {name:'eclipse-scenery',kind:'beltArt',data:art(id=>id.startsWith('eclipse-scene-'))},
  {name:'eclipse-guards',kind:'beltArt',data:art(id=>/^eclipse-(voss|maw|oswald|vesper|warden|drake|plates-)/.test(id))},
  {name:'eclipse-throne',kind:'beltArt',data:art(id=>/^eclipse-(krauss-|twins-|trinity)/.test(id))},
  ...Object.entries({
    'sunrise-cast': ['iron','unbound','luka','misha','arm','surge-0','surge-1','surge-2'],
    'sunrise-citadel': ['lift','reactor','gallery','reign','triad','fallen','ruin','roof'],
    'sunrise-story': ['redline','heart','overheat','rebirth','epilogue-a','epilogue-b','relics']
  }).map(([name,keys])=>({name,kind:'beltArt',data:art(id=>id.startsWith('sun-')&&keys.includes(id.slice(4)))})),
  ...Object.entries({
    'requiem-cast': ["voss","maw","shogun","vesper","warden","drake","revenant"],
    'requiem-story': ["undeath","lastfall","knock","promise","alive"]
  }).map(([name,keys])=>({name,kind:'beltArt',data:art(id=>id.startsWith('rq-')&&keys.includes(id.slice(3)))})),
  {name:'requiem-dialogue',kind:'voices',data:Object.fromEntries(
    fs.readdirSync(path.join(root,'assets/voices/requiem')).filter(n=>/^rq-\w+\.wav$/.test(n)).sort()
      .map(file=>[file.slice(0,-4),'data:audio/wav;base64,'+b64('assets','voices','requiem',file)]))},
  {name:'sunrise-dialogue',kind:'voices',data:Object.fromEntries(
    fs.readdirSync(path.join(root,'assets/voices/sunrise')).filter(n=>/^sun-\w+\.wav$/.test(n)).sort()
      .map(file=>[file.slice(0,-4),'data:audio/wav;base64,'+b64('assets','voices','sunrise',file)]))},
  {name: 'sprites-transitions', kind: 'sprites', data: {
    landing: 'data:image/png;base64,' + b64('assets', 'sprites', 'design-v33', 'landing.png'),
    clinch: 'data:image/png;base64,' + b64('assets', 'sprites', 'design-v33', 'clinch.png')
  }}
];
{
  const taken = new Map();
  for (const pack of packs) if (pack.kind === 'beltArt') for (const id of Object.keys(pack.data)) {
    if (taken.has(id)) throw new Error('Image ' + id + ' is in two packs: ' + taken.get(id) + ' and ' + pack.name);
    taken.set(id, pack.name);
  }
  const missing = Object.keys(artManifest.assets).filter(id => !taken.has(id));
  if (missing.length) throw new Error('Images of the manifest that no pack takes: ' + missing.join(', '));
}
const PACK_LIMIT = 45 * 1048576; // GitHub warns at 50 MB and refuses 100 MB
fs.mkdirSync(dataDir, {recursive: true});
let total = 0;
for (const pack of packs) {
  const json = JSON.stringify(pack.data);
  pack.bytes = json.length; total += json.length;
  if (pack.bytes > PACK_LIMIT) throw new Error('Pack ' + pack.name + ' is ' + (pack.bytes / 1048576).toFixed(1) + ' MB: split it (limit 45 MB)');
  // One call per file, JSON on a single line: tools/packs.cjs parses it without running it.
  const text = 'CB_ASSETS.add(' + JSON.stringify(pack.kind) + ',' + json + ',' + pack.bytes + ');\n';
  pack.hash = crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);
  const target = path.join(dataDir, pack.name + '.js');
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== text) fs.writeFileSync(target, text);
}
for (const stale of fs.readdirSync(dataDir)) if (stale.endsWith('.js') && !packs.some(p => p.name + '.js' === stale)) fs.unlinkSync(path.join(dataDir, stale));

let html = fs.readFileSync(file, 'utf8');
// Markers count only as whole lines: the header comment may mention them in prose (it did in v2.2.0, and a plain
// indexOf() then wiped everything between the header and the real end marker).
const find = (text, marker) => { const m = text.match(new RegExp('^' + marker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\r?$', 'm')); return m ? m.index : -1; };
const cut = (text, b, e, replacement) => { const i = find(text, b), j = find(text, e); if (i < 0 || j < i) throw new Error('Marker pair broken: ' + b); return text.slice(0, i) + replacement + text.slice(j + e.length); };

// ---- Loader block: loading overlay, CB_ASSETS registry and one script tag per pack (?v=hash busts stale caches,
// so a code-only update re-downloads nothing but the HTML).
const packsBegin = '<!-- DATA_PACKS_BEGIN -->', packsEnd = '<!-- DATA_PACKS_END -->';
const loader = packsBegin + `
<div id="cbLoading" style="position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#05070f;color:#cfe9f5;font:700 15px 'Segoe UI',Meiryo,sans-serif;letter-spacing:1px;text-align:center">
  <div>CHRONO BLITZ — LOADING <span id="cbLoadingPct">0%</span></div>
  <div style="width:min(420px,70vw);height:8px;border:1px solid #2b5566;border-radius:6px;overflow:hidden"><div id="cbLoadingBar" style="width:0;height:100%;background:#00f0ff"></div></div>
  <div id="cbLoadingNote" style="font-weight:400;font-size:12px;color:#7f9aaa;line-height:1.7">画像・音声データを読み込んでいます / Loading assets</div>
</div>
<script data-cb-loader>
// Asset registry filled by data/*.js. The main script reads CB_ASSETS.sprites / stages / voices / beltArt.
const CB_ASSETS = {
  sprites: {}, stages: [], voices: {}, beltArt: {}, total: ${total}, loaded: 0, failed: [],
  add(kind, data, bytes) {
    if (Array.isArray(this[kind])) this[kind].push(...data); else Object.assign(this[kind], data);
    this.loaded += bytes;
    const pct = Math.min(100, Math.round(this.loaded / this.total * 100));
    document.getElementById('cbLoadingPct').textContent = pct + '%';
    document.getElementById('cbLoadingBar').style.width = pct + '%';
  },
  fail(name) {
    this.failed.push(name);
    const note = document.getElementById('cbLoadingNote');
    note.style.color = '#ff8a7a';
    note.innerHTML = 'data/' + name + '.js を読み込めませんでした。ai_studio_code.html と同じ場所に data フォルダを置いてください。<br>Could not load data/' + name + '.js. Keep the data folder next to ai_studio_code.html.';
  }
};
document.addEventListener('DOMContentLoaded', () => { if (!CB_ASSETS.failed.length) document.getElementById('cbLoading').remove(); });
</script>
` + packs.map(p => `<script src="data/${p.name}.js?v=${p.hash}" onerror="CB_ASSETS.fail('${p.name}')"></script>`).join('\n') + '\n' + packsEnd;
if (find(html, packsBegin) >= 0) html = cut(html, packsBegin, packsEnd, loader);
else {
  const m = html.match(/^<script>\r?$/m);
  if (!m) throw new Error('Main script tag missing');
  html = html.slice(0, m.index) + loader + '\n\n' + html.slice(m.index);
}

const begin = '// SPRITE_ASSETS_BEGIN';
const end = '// SPRITE_ASSETS_END';
const code = begin + '\nconst SPRITE_SOURCES = CB_ASSETS.sprites;\n' +
  'const STAGE_SOURCES = CB_ASSETS.stages;\n'+
  'const VOICE_SOURCES = CB_ASSETS.voices;\n'+
  'const VOICE_PROFILES = '+JSON.stringify(voiceProfiles)+';\n'+
  fs.readFileSync(path.join(root, 'assets/sprites/throws.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(root, 'assets/sprites/renderer.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(root, 'assets/stages/renderer.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(root, 'assets/voices/engine.js'), 'utf8') + '\n' + end;
if (find(html, begin) >= 0) {
  html = cut(html, begin, end, code);
} else {
  const marker = '// 1. WEB AUDIO API SYNTHESIZER';
  const index = html.lastIndexOf('// ============================================================================', html.indexOf(marker));
  if (index < 0) throw new Error('Sprite insertion anchor missing');
  html = html.slice(0, index) + code + '\n\n' + html.slice(index);
}
const beltBegin = '// BELT_ENGINE_BEGIN', beltEnd = '// BELT_ENGINE_END';
const audioBegin='// AUDIO_ENGINE_BEGIN',audioEnd='// AUDIO_ENGINE_END';
const audioCode=audioBegin+'\n'+fs.readFileSync(path.join(root,'assets/audio/engine.js'),'utf8')+'\n'+audioEnd;
if(find(html,audioBegin)>=0)html=cut(html,audioBegin,audioEnd,audioCode);
else {const start=html.indexOf('class SoundEngine {'),end=html.indexOf('const sound = new SoundEngine();',start)+'const sound = new SoundEngine();'.length;if(start<0||end<start)throw Error('Audio insertion anchor missing');html=html.slice(0,start)+audioCode+html.slice(end);}
const beltCode = beltBegin+'\nconst BELT_ART_SOURCES = CB_ASSETS.beltArt;\n'+
  fs.readFileSync(path.join(root,'assets/belt/art.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/breaker-yard.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/skyhook.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/flight-crew.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/flight-bosses.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/flight.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/cinema.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/audio/eclipse.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/krauss.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/eclipse-twins.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/requiem.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/last-act.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/sunrise-art.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/sunrise-film.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/eclipse.js'),'utf8')+'\n'+
  fs.readFileSync(path.join(root,'assets/belt/engine.js'),'utf8')+'\n'+beltEnd;
if(find(html,beltBegin)>=0) html=cut(html,beltBegin,beltEnd,beltCode);
else html=html.replace('const game = new Game();',()=>beltCode+'\n\nconst game = new Game();\ngame.scene = \'HUB\';');
fs.writeFileSync(file, html);
const sizes = packs.map(p => p.name + ' ' + (fs.statSync(path.join(dataDir, p.name + '.js')).size / 1048576).toFixed(1) + 'MB').join(', ');
console.log('HTML ' + fs.statSync(file).size + ' bytes. ' + packs.length + ' packs in data/: ' + sizes);
