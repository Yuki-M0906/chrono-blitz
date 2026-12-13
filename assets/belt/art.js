// v3.0 anime characters / v2.5 scenery. Visual layer only. No combat state, RNG, input, AI, audio or hitboxes are changed here.
const BeltArt = {
  images: new Map(),
  boards: new Map(),
  factoryBoards: new Map(),
  metroBoards:new Map(), metroGlass:new Map(), resortBoards:new Map(), resortWater:new Map(), beachSheets:new Map(), beachPalettes:new Map(), beachDecor:[],
  monsterSheet: null,
  monsterCells: [],
  monsterAtlases: new Map(),
  monsterContacts: new Map(),
  risingFx: null,
  breathFx: null,
  bossCells: new Map(),
  bossWalk: null,
  bossSheets: new Map(),
  dashSheets: new Map(),
  actionSheets: new Map(),
  weaponSheets: new Map(),
  weaponHoldSheets: new Map(),
  weaponWalkSheets: new Map(), // v3.35.0 holdwalk-<hero>.png: 8 walk cells x 5 weapons, 320 px cells
  weaponRunSheets: new Map(),  // v3.36.0 holdrun-<hero>.png: 8 run cells x 5 weapons, 320 px cells
  weaponCellW: 448,            // v3.36.0 cell width of the repaired weapon-attack sheets (384 + 64 for the swing trail)
  weaponRepairs: new Map(),    // v3.36.0 hero -> what prepareWeaponSheet() moved (read by the tests)
  mookSheets: new Map(),       // v3.35.0 own bodies of the street enemies: id -> { atlas, cells:Set, ghost }
  bossP2Boards: new Map(),     // v3.37.0 Phase-2 awakened boss arena boards (stage 0..3)
  bossFx3370: [],              // v3.37.0 3x2 painted boss climax VFX sprites
  metroMidFrames: [],          // v3.38.0 2-row articulated mid-car & halted smoking subway car
  metroSignage: [],            // v3.38.0 2x2 hanging LED board, EXIT sign, volumetric steam, flying newspaper
  prisonBoards: new Map(),     // v3.41.0 Stage 6 Blackgate Penitentiary 7 panoramic areas (0..6)
  prisonP2Board: null,         // v3.41.0 Stage 6 Boss Phase-2 shattered lockdown arena
  prisonSheets: new Map(),     // v3.41.0 Optional bespoke 3x2 painted character sheets for Stage 6
  containers3280: [],
  items3280: [],
  weaponOrder: ['pipe', 'bat', 'knife', 'katana', 'crowbar'],
  weaponAttackScale: { ayame: 1.12 },
  containerOrder3280: ['oil_drum', 'locker', 'vending', 'safe'],
  itemOrder3280: ['ramen', 'steak', 'drink', 'gold', 'overdrive', 'bat', 'knife', 'katana', 'crowbar'],
  props: [],
  errors: [],
  ready: null,
  boardWidth: 1432,
  curbY: 440,
  floorBottom: 641,

  load(sources) {
    this.ready = Promise.all(Object.entries(sources).map(([id, entry]) => new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        try {
          this.images.set(id, img);
          if (id.startsWith('rq-')) RequiemArt.prepare(id.slice(3), img);
          else if (id.startsWith('district-')) this.prepareBoard(Number(id.slice(-1)), img, entry.horizon);
          else if (id.startsWith('metro-')) this.prepareMetroBoard(Number(id.slice(-1)),img,entry.horizon);
          else if (id.startsWith('resort-')) { const n=Number(id.slice(-1));this.prepareBoard(n,img,entry.horizon,this.resortBoards);this.prepareResortWater(n); }
          else if(id==='subway-train'){
            const cc=document.createElement('canvas');cc.width=img.width;cc.height=img.height;const g=cc.getContext('2d');g.drawImage(img,0,0);
            const top=this.bounds(g,0,0,img.width,img.height/2);
            this.trainFrames=[top,this.bounds(g,0,img.height/2,img.width,img.height/2)];this.trainBounds=top;
          }
          else if(id==='beach-decor')this.prepareBeachDecor(img);
          else if(id.startsWith('beach-')&&id.endsWith('-walk'))this.beachSheets.set(id.slice(6),this.prepareWalkAtlas(img,96,this.twinWalkMarks[id]));
          else if(id.startsWith('beach-'))this.beachSheets.set(id.slice(6),this.prepareBeachAtlas(img));
          else if (id.startsWith('factory-')) this.prepareBoard(Number(id.slice(-1)), img, entry.horizon, this.factoryBoards);
          else if (id === 'maw') {
            this.monsterSheet = FighterSprites.prepareAtlas(img, 'maw');
            const c=this.monsterSheet.getContext('2d',{willReadFrequently:true}),cell=FighterSprites.cell;
            this.monsterCells=Array.from({length:24},(_,i)=>this.bounds(c,i%6*cell,Math.floor(i/6)*cell,cell,cell));
          }
          else if (id === 'maw-walk' || id === 'voss-walk') {
            // v3.21.0 [ANIM-219] Walk sheets of the two bosses. One sole line (cell 0) is used for all eight cells.
            const atlas=this.prepareWalkAtlas(img,64),c=atlas.getContext('2d',{willReadFrequently:true}),cell=FighterSprites.cell;
            const foot=this.bounds(c,0,0,cell,cell).bottom+1;
            if(id==='maw-walk'){this.monsterAtlases.set(id,atlas);this.monsterContacts.set(id,Array.from({length:24},()=>foot));}
            else this.bossWalk={atlas,foot};
          }
          else if (['maw-motion','maw-breath','maw-hurt'].includes(id)) {
            const atlas=this.prepareStrictAtlas(img),c=atlas.getContext('2d',{willReadFrequently:true}),cell=FighterSprites.cell;
            this.monsterAtlases.set(id,atlas);
            this.monsterContacts.set(id,Array.from({length:24},(_,i)=>this.bounds(c,i%6*cell,Math.floor(i/6)*cell,cell,cell).bottom+1));
          }
          else if (id === 'rise-fx') this.risingFx = this.prepareStrictAtlas(img, true);
          else if (id === 'maw-flame') {
            this.breathFx=document.createElement('canvas'); this.breathFx.width=img.width; this.breathFx.height=img.height;
            const c=this.breathFx.getContext('2d',{willReadFrequently:true}); c.drawImage(img,0,0);
            const data=c.getImageData(0,0,img.width,img.height);
            for(let i=3;i<data.data.length;i+=4) if(data.data[i]<24)data.data[i]=0;
            c.putImageData(data,0,0);
          }
          else if (id === 'props') this.prepareProps(img);
          else if (id === 'v3280-containers') this.prepareGridBounds(img, 4, 2, this.containers3280);
          else if (id === 'v3280-items') this.prepareGridBounds(img, 3, 3, this.items3280);
          else if (id.startsWith('v3280-wp-')) this.weaponSheets.set(id.slice(9), this.prepareWeaponSheet(id.slice(9), img));
          else if (id.startsWith('v3290-hold-')) this.weaponHoldSheets.set(id.slice(11), img);
          else if (id.startsWith('v3350-holdwalk-')) this.weaponWalkSheets.set(id.slice(15), img);
          else if (id.startsWith('v3360-holdrun-')) this.weaponRunSheets.set(id.slice(14), img);
          else if (id === 'v3370-boss-fx') this.prepareGridBounds(img, 3, 2, this.bossFx3370);
          else if (id === 'v3380-train-midcar') {
            const cc = document.createElement('canvas'); cc.width = img.width; cc.height = img.height;
            const g = cc.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
            this.metroMidFrames = [
              this.bounds(g, 0, 0, img.width, Math.floor(img.height / 2)),
              this.bounds(g, 0, Math.floor(img.height / 2), img.width, Math.floor(img.height / 2))
            ];
          }
          else if (id === 'v3380-metro-signage') this.prepareGridBounds(img, 2, 2, this.metroSignage);
          // The painted floor and the six joining thresholds are already registered in the JPEGs.
          else if (id === 'prison-p2-warden') this.prisonP2Board = img;
          else if (/^prison-[0-6]$/.test(id)) this.prisonBoards.set(Number(id.slice(7)), img);
          else if (id.startsWith('prison-sheet-')) this.prisonSheets.set(id.slice(13), img);
          else if (id.startsWith('v3370-bg-p2-')) {
            const st = Number(id.slice(-1));
            if (st === 3) {
              const board = document.createElement('canvas'); board.width = 1920; board.height = 641;
              const bc = board.getContext('2d'), split = Math.round(img.height * (entry.horizon || 0.70));
              bc.drawImage(img, 0, 0, img.width, split, 0, 0, 1920, 440);
              bc.drawImage(img, 0, split, img.width, img.height - split, 0, 440, 1920, 201);
              this.bossP2Boards.set(3, board);
            } else if (st >= 0 && st <= 2) {
              const board = document.createElement('canvas'); board.width = this.boardWidth; board.height = this.floorBottom;
              const bc = board.getContext('2d'), split = Math.round(img.height * (entry.horizon || 0.71));
              bc.imageSmoothingEnabled = true; bc.imageSmoothingQuality = 'high';
              bc.drawImage(img, 0, 0, img.width, split, 0, 0, board.width, this.curbY);
              bc.drawImage(img, 0, split, img.width, img.height - split, 0, this.curbY, board.width, board.height - this.curbY);
              if (st <= 1) this.joinStreetBoard(bc, 4, st === 1);
              this.bossP2Boards.set(st, board);
            }
          }
          else if (id.startsWith('mook-')) this.prepareMook(id, img);
          else if (id.startsWith('voss-')) this.prepareBoss(id, img);
          else if (id.startsWith('dash-')) this.prepareDash(id.slice(5), img);
          else if (id.startsWith('rise-') || id === 'fx-fire') this.actionSheets.set(id, FighterSprites.prepareAtlas(img, id));
        } catch (error) { this.errors.push(id + ': ' + error.message); }
        resolve();
      };
      img.onerror = () => { this.errors.push(id + ': image decode failed'); resolve(); };
      img.src = entry.src;
    })));
    return this.ready;
  },

  // v3.36.0 [ART-286] The weapon-attack sheets (wp-<hero>.png, 3 x 5 cells of 384 px) were cut out of wider pictures
  // with a window that was too small: what stuck out to the right of a cell (the swing trail) lies at the left of
  // the next cell, and what stuck out above a cell (a weapon raised overhead) lies below the feet of the cell above.
  // In the game the trail was cut off in front and its rest showed behind the next pose. The pieces are moved back:
  //   - a loose piece at the left of a cell whose cut edge lines up with the cut edge at the right of the previous
  //     cell is appended to that cell (the new sheet has 448 px wide cells for it);
  //   - the same the other way round for a piece at the right of a cell that belongs to the left of the next one;
  //   - a loose piece under the feet whose cut edge lines up with the top of the cell below is put on top of that cell.
  // Loose pieces that match nothing stay where they are. `weaponRepairs` lists the moves.
  prepareWeaponSheet(hero, image) {
    const CW = 384, CH = 384, W = this.weaponCellW, cols = 3, rows = 5, TH = 24, moves = [];
    const src = document.createElement('canvas'); src.width = image.width; src.height = image.height;
    const sc = src.getContext('2d', { willReadFrequently: true }); sc.drawImage(image, 0, 0);
    const out = document.createElement('canvas'); out.width = W * cols; out.height = CH * rows;
    const oc = out.getContext('2d'), cells = [], stack = new Int32Array(CW * CH);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const data = sc.getImageData(c * CW, r * CH, CW, CH), a = data.data, label = new Int32Array(CW * CH), comps = [];
      for (let start = 0; start < CW * CH; start++) {
        if (label[start] || a[start * 4 + 3] <= TH) continue;
        const k = comps.length + 1, comp = { n: 0, minX: CW, maxX: 0, minY: CH, maxY: 0, to: null };
        let top = 0; stack[top++] = start; label[start] = k;
        while (top) {
          const i = stack[--top], x = i % CW, y = (i - x) / CW;
          comp.n++; if (x < comp.minX) comp.minX = x; if (x > comp.maxX) comp.maxX = x; if (y < comp.minY) comp.minY = y; if (y > comp.maxY) comp.maxY = y;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= CW || yy >= CH) continue;
            const j = yy * CW + xx;
            if (!label[j] && a[j * 4 + 3] > TH) { label[j] = k; stack[top++] = j; }
          }
        }
        comps.push(comp);
      }
      let main = 0; comps.forEach((q, i) => { if (q.n > comps[main].n) main = i; });
      cells.push({ data, label, comps, main });
    }
    // Opaque extent along one column (vertical) or one row of a cell, counting only the given pieces (null = all).
    const span = (cell, at, vertical, only) => {
      let lo = -1, hi = -1, n = 0;
      for (let t = 0; t < (vertical ? CH : CW); t++) {
        const k = cell.label[vertical ? t * CW + at : at * CW + t];
        if (!k || (only && !only.has(k - 1))) continue;
        if (lo < 0) lo = t; hi = t; n++;
      }
      return { lo, hi, n };
    };
    const lined = (p, q) => p.n >= 6 && q.n >= 6 && Math.min(p.hi, q.hi) - Math.max(p.lo, q.lo) >= .5 * Math.min(p.hi - p.lo, q.hi - q.lo);
    const sum = (cell, set) => [...set].reduce((n, i) => n + cell.comps[i].n, 0);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cell = cells[r * cols + c];
      if (c > 0) {
        const prev = cells[r * cols + c - 1], loose = new Set();
        cell.comps.forEach((q, i) => { if (i !== cell.main && q.n >= 12 && q.maxX < 130 && !q.to) loose.add(i); });
        if (loose.size) {
          const base = Math.min(...[...loose].map(i => cell.comps[i].minX)), cut = Math.max(...prev.comps.filter(q => q.n >= 12).map(q => q.maxX));
          if (lined(span(cell, base, true, loose), span(prev, cut, true, null))) {
            const to = { r, c: c - 1, dx: cut + 1 - base, dy: 0 };
            for (const i of loose) cell.comps[i].to = to;
            moves.push({ row: r, from: c, to: c - 1, kind: 'right', px: sum(cell, loose), reach: to.dx + Math.max(...[...loose].map(i => cell.comps[i].maxX)) });
          }
        }
      }
      if (c < cols - 1) {
        // The other way round: the tip of a weapon pointing backwards stuck out to the left of the next cell.
        const next = cells[r * cols + c + 1], loose = new Set();
        cell.comps.forEach((q, i) => { if (i !== cell.main && q.n >= 12 && q.minX >= 280 && !q.to) loose.add(i); });
        if (loose.size) {
          const base = Math.max(...[...loose].map(i => cell.comps[i].maxX)), cut = Math.min(...next.comps.filter(q => q.n >= 12 && q.maxX >= 130).map(q => q.minX));
          if (lined(span(cell, base, true, loose), span(next, cut, true, null))) {
            const to = { r, c: c + 1, dx: cut - 1 - base, dy: 0 };
            for (const i of loose) cell.comps[i].to = to;
            moves.push({ row: r, from: c, to: c + 1, kind: 'left', px: sum(cell, loose), reach: to.dx + Math.min(...[...loose].map(i => cell.comps[i].minX)) });
          }
        }
      }
      if (r < rows - 1) {
        const next = cells[(r + 1) * cols + c], loose = new Set();
        cell.comps.forEach((q, i) => { if (i !== cell.main && q.n >= 12 && q.minY >= 270 && !q.to) loose.add(i); });
        if (loose.size) {
          const base = Math.max(...[...loose].map(i => cell.comps[i].maxY)), cut = Math.min(...next.comps.filter(q => q.n >= 12).map(q => q.minY));
          if (lined(span(cell, base, false, loose), span(next, cut, false, null))) {
            const to = { r: r + 1, c, dx: 0, dy: cut - 1 - base };
            for (const i of loose) cell.comps[i].to = to;
            moves.push({ row: r, from: c, to: c, kind: 'above', px: sum(cell, loose), top: to.dy + Math.min(...[...loose].map(i => cell.comps[i].minY)) });
          }
        }
      }
    }
    const part = document.createElement('canvas'); part.width = CW; part.height = CH;
    const pc = part.getContext('2d');
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const cell = cells[r * cols + c], a = cell.data.data, targets = new Set([null]);
      cell.comps.forEach((q) => { if (q.to) targets.add(q.to); });
      for (const to of targets) {
        const copy = new ImageData(CW, CH), b = copy.data;
        for (let i = 0; i < CW * CH; i++) {
          const k = cell.label[i];
          if (!k || cell.comps[k - 1].to !== to) continue;
          b[i * 4] = a[i * 4]; b[i * 4 + 1] = a[i * 4 + 1]; b[i * 4 + 2] = a[i * 4 + 2]; b[i * 4 + 3] = a[i * 4 + 3];
        }
        pc.clearRect(0, 0, CW, CH); pc.putImageData(copy, 0, 0);
        if (!to) { oc.drawImage(part, c * W, r * CH); continue; }
        oc.save(); oc.beginPath(); oc.rect(to.c * W, to.r * CH, W, CH); oc.clip();
        oc.drawImage(part, to.c * W + to.dx, to.r * CH + to.dy); oc.restore();
      }
    }
    this.weaponRepairs.set(hero, moves);
    return out;
  },

  // v3.35.0 A street enemy body: same 6 x 4 sheet format as the heroes (256 px cells, moved into 384 px cells).
  // The enemies use only some cells; `cells` lists the painted ones so that a missing cell can be replaced.
  prepareMook(id, image) {
    const atlas = FighterSprites.prepareAtlas(image, id), c = atlas.getContext('2d', { willReadFrequently: true }), cell = FighterSprites.cell;
    // Painted cells are read from the source picture: in the atlas an empty cell holds the overhang of its neighbours
    // (prepareAtlas copies 64 px around every cell), which is wiped here.
    const raw = document.createElement('canvas'); raw.width = image.width; raw.height = image.height;
    const r = raw.getContext('2d', { willReadFrequently: true }); r.drawImage(image, 0, 0);
    const cells = new Set();
    for (let i = 0; i < 24; i++) {
      try { this.bounds(r, i % 6 * 256, Math.floor(i / 6) * 256, 256, 256); cells.add(i); }
      catch (empty) { c.clearRect(i % 6 * cell, Math.floor(i / 6) * cell, cell, cell); }
    }
    let made = null;
    this.mookSheets.set(id, { atlas, cells, get ghost() {
      if (made) return made;
      made = document.createElement('canvas'); made.width = atlas.width; made.height = atlas.height;
      const g = made.getContext('2d'); g.drawImage(atlas, 0, 0); g.globalCompositeOperation = 'source-in';
      g.fillStyle = '#ff5a6a'; g.fillRect(0, 0, made.width, made.height);
      return made;
    } });
  },
  // One walk cell lasts this many units of actor.gait (= frames at full speed). Set from the art: the planted foot
  // moves back 28 source px a cell (punk), 30 (knife), 22 (brute); speed x hold = that distance on screen.
  mookWalkHold: { punk: 9, knife: 8, brute: 12 },
  mookWalkCell(role, gait, back) {
    const step = Math.floor((gait || 0) / (this.mookWalkHold[role] || 9)) % 8;
    return 72 + (back ? (8 - step) % 8 : step);
  },

  prepareDash(id, image) {
    this.dashSheets.set(id, FighterSprites.prepareAtlas(image, 'dash-' + id));
  },

  dashFrame(actor) {
    if (actor.state === 'STREET_DASH') return Math.floor(actor.f / 3) % 8;
    if (actor.state !== 'DASH_ATTACK') return null;
    // VOLT and CELINE's EX lunges are already live on tick two and have a
    // shorter recovery than the common running attack.
    const d = actor.attack?.dash ? actor.attack : STREET.dash;
    if (actor.f < d.active) return 8 + Math.min(3, Math.floor(actor.f * 4 / d.active));
    if (actor.f <= d.until) return 12 + Math.min(5, Math.floor((actor.f - d.active) * 6 / (d.until - d.active + 1)));
    return 18 + Math.min(5, Math.floor((actor.f - d.until - 1) * 6 / (d.end - d.until - 1)));
  },

  drawDash(actor, c) {
    let f = this.dashFrame(actor), image = this.dashSheets.get(actor.data.id);
    if (f === null || !image) return false;
    const scale = FighterSprites.scaleFor(actor.data.id), cell = FighterSprites.cell;
    // v3.21.0 [ANIM-217] The running loop comes from the walk / run sheet when the character has one. The older loop
    // started on a standing pose and its hips wandered 34 px. The dash attack (cells 8-23) stays on the dash sheet.
    const run = actor.state === 'STREET_DASH' ? this.locomotion(actor.data.id) : null;
    let nudge = null;
    if (run) { f = this.runCell(actor.runGait ?? actor.f); image = run.atlas; nudge = this.heroNudge(actor.data.id, '-locomotion', f, 'DASH_F'); }
    c.save(); c.scale(actor.facing, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (actor.invuln > 0 && Math.floor(actor.animTick / 3) % 2) c.globalAlpha *= .72;
    if (actor.flashTimer > 0 && actor.flashTimer % 4 < 2) c.filter = 'brightness(1.48)';
    if (nudge) c.translate(Math.round(nudge.x * scale), Math.round(nudge.y * scale));
    const draw = offset => c.drawImage(image, f % 6 * cell, Math.floor(f / 6) * cell, cell, cell,
      -Math.round(FighterSprites.pivotX * scale) + offset, -Math.round(FighterSprites.pivotY * scale), Math.round(cell * scale), Math.round(cell * scale));
    const alpha = c.globalAlpha;
    if (actor.state === 'STREET_DASH' || actor.f <= (actor.attack?.dash ? actor.attack.until : STREET.dash.until)) {
      c.globalAlpha = alpha * .12; draw(-32);
      c.globalAlpha = alpha * .22; draw(-16);
      c.globalAlpha = alpha;
    }
    draw(0); c.restore(); return true;
  },

  // v3.4.2: Render-only action atlases, synchronized to fixed simulation frames.
  drawAction(key, frame, actor, c, offsetX = 0, offsetY = 0, alpha = 1, direction = actor.facing) {
    const image = this.actionSheets.get(key);
    if (!image) return false;
    const scale = FighterSprites.scaleFor(actor.data.id), cell = FighterSprites.cell;
    c.save(); c.scale(direction, 1); c.globalAlpha *= alpha;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(image, frame % 6 * cell, Math.floor(frame / 6) * cell, cell, cell,
      -FighterSprites.pivotX * scale + offsetX, -FighterSprites.pivotY * scale + offsetY, cell * scale, cell * scale);
    c.restore(); return true;
  },
  // v3.21.0 [ANIM-219] Enemy walk sheets (assets/belt/art/locomotion-v3210): 256 px cells, cells 0-7 walk, 12-19 jog,
  // hips at x = 128, soles at y = 249, 6 px margin. Each cell is copied as it is (no bleed from its neighbours).
  // `left` is where the cell's left edge goes inside the 384 px atlas cell: 96 for the seaside sheets (their atlases
  // keep 96 px of bleed on the left), 64 for the others.
  // Measured hip and last opaque sole in each 256px cell, first walking,
  // then jogging. Align them once at load. Jog 3 and 7 clear the floor.
  twinWalkMarks: {
    'beach-luka-walk': [
      [129,250],[128,250],[128,250],[129,250],[127,250],[128,250],[127,250],[125,250],
      [127,250],[125,250],[129,249],[124,246],[129,250],[129,251],[128,250],[124,247]
    ],
    'beach-misha-walk': [
      [127,251],[131,251],[129,251],[130,250],[126,251],[128,250],[126,250],[123,250],
      [127,250],[127,250],[130,250],[125,245],[128,251],[128,251],[127,250],[123,245]
    ]
  },
  prepareWalkAtlas(image, left, marks) {
    const c=document.createElement('canvas'),cell=FighterSprites.cell; c.width=cell*6; c.height=cell*4;
    const g=c.getContext('2d',{willReadFrequently:true});
    for(let f=0;f<24;f++) {
      const pin=marks?.[f<12?f:f-4];
      if(marks&&f%12>=8)continue;
      const dx=pin?128-pin[0]:0, dy=pin?(f===15||f===19?245:249)-pin[1]:0;
      g.drawImage(image,f%6*256,Math.floor(f/6)*256,256,256,f%6*cell+left+dx,Math.floor(f/6)*cell+64+dy,256,256);
    }
    return c;
  },
  // Cell of an enemy walk sheet. `hold` is in units of actor.gait (one unit = one frame at the actor's full walking
  // speed): [walk, jog]. It is chosen per enemy so that speed x hold / drawn scale is what the planted foot moves per cell.
  enemyWalkHold: { coral:[8,7], azure:[8,7], pearl:[10,9], luka:[8,7], misha:[8,7], warlord:[12,12], voss:[10,10], maw:[12,12] },
  enemyWalkCell(name, gait, back, jog = false) {
    const hold=this.enemyWalkHold[name][jog?1:0], step=Math.floor((gait||0)/hold)%8;
    return (jog?12:0)+(back?(8-step)%8:step);
  },
  prepareStrictAtlas(image, effects = false) {
    // New atlases never borrow pixels from adjacent drawings. Shared renderer stays unchanged.
    const c=document.createElement('canvas'); c.width=FighterSprites.cell*6; c.height=FighterSprites.cell*4;
    const g=c.getContext('2d',{willReadFrequently:true}), cell=FighterSprites.cell;
    for(let f=0;f<24;f++) {
      g.drawImage(image,f%6*256,Math.floor(f/6)*256,256,256,f%6*cell+64,Math.floor(f/6)*cell+64,256,256);
      FighterSprites.cleanCell(g,f%6*cell,Math.floor(f/6)*cell,effects);
    }
    return c;
  },
  risingBodyFrame(t) {
    // The body comes from the normal character atlas, at exactly its normal scale and pivot.
    // Separate VFX means a tall trail can never shrink/elongate the person to fit an action cell.
    // updateRising hits on 6 / 12 / 18 and touches down on 42. In particular
    // 37 and 41 have hands on the floor (and Titan's 41 has impact sparks).
    // Tuck the knees between blows and keep the landing art off the apex.
    const keys=[[0,0],[2,37],[4,34],[6,15],[9,7],[12,15],
      [15,7],[18,15],[27,7],[35,38],[42,41]];
    let frame=0; for(const [at,pose] of keys) { if(t<at)break;frame=pose; } return frame;
  },
  drawRisingBody(actor, c) {
    const id=actor.data.id, key=this.risingBodyFrame(actor.f);
    const frame=key===37 && id==='celine' ? 41 : key===41 && id==='titan' ? 37 : key;
    const sheet=FighterSprites.sheets.get(id+FighterSprites.suffixOf(frame));
    if(!sheet) return false;
    const cell=FighterSprites.cell,scale=FighterSprites.scaleFor(id),f=frame%24;
    c.save(); c.scale(actor.facing,1); c.imageSmoothingEnabled=true;
    if(actor.f>=40 && FighterSprites.drawTransition(c,id,actor.f>=42?1:0)) { c.restore(); return true; }
    const nudge=FighterSprites.nudge(id,frame);
    if(nudge) c.translate(Math.round(nudge.x*scale),Math.round(nudge.y*scale));
    c.drawImage(sheet.atlas,f%6*cell,Math.floor(f/6)*cell,cell,cell,
      -Math.round(FighterSprites.pivotX*scale),-Math.round(FighterSprites.pivotY*scale),Math.round(cell*scale),Math.round(cell*scale));
    c.restore(); return true;
  },
  drawRising(actor, c) {
    if (actor.state !== 'SP_2') return false;
    const ok=this.drawRisingBody(actor,c), t=actor.f;
    if(ok && this.risingFx && t>=4 && t<39) {
      const phase=t<6?0:t<9?1:t<12?0:t<15?1:t<18?0:t<28?2:3;
      const frame=CHARACTERS.findIndex(x=>x.id===actor.data.id)+phase*6,cell=FighterSprites.cell,scale=FighterSprites.scaleFor(actor.data.id);
      c.save(); c.scale(actor.facing,1); c.globalAlpha*=t>=28?Math.max(0,(39-t)/11):.9;
      c.drawImage(this.risingFx,frame%6*cell,Math.floor(frame/6)*cell,cell,cell,-FighterSprites.pivotX*scale,-FighterSprites.pivotY*scale,cell*scale,cell*scale);
      c.restore();
    }
    return ok;
  },
  drawBurn(actor, c) {
    if (!(actor.burnTicks > 0 || actor.blueBurnTicks > 0) || !['HIT_AIR','KNOCKDOWN','DEAD'].includes(actor.state)) return false;
    // v3.44.0 [STAGE6-340] The Stage 6 cast burns in its own painted cells (drawPrisonSheet tints them). It used to fall
    // through to the lines below: the twins turned into their beach selves, the warden into IRON VOSS, the rest into
    // the generic burning figure.
    if (actor.prisonRole && this.prisonSheets.has(this.prisonBodyKey(actor))) return false;
    if (actor.monster) return this.drawMonster(actor, c);
    if (actor.resort) return this.drawResortActor(actor,c);
    if (actor.kind === 'boss' && !actor.alien) return this.drawBoss(actor, c, actor.state, actor.f);
    const frame = actor.state === 'HIT_AIR' ? Math.min(11, Math.floor(actor.f / 2)) : 12 + Math.min(5, Math.floor(actor.f / 5));
    // Fire atlas tumbles to the RIGHT: orient by the captured launch vector, not the victim facing the attacker.
    const blue = actor.blueBurnTicks > 0;
    if (blue) { c.save(); c.filter = 'hue-rotate(192deg) saturate(2.5) brightness(1.18)'; c.shadowColor = '#28d8ff'; c.shadowBlur = 18; }
    const ok = this.drawAction('fx-fire', frame, actor, c, 0, 0, 1, actor.burnDirection || Math.sign(actor.knockX) || -actor.facing);
    if (blue) c.restore();
    return ok;
  },
  drawFlameDash(actor, c) {
    if (actor.state !== 'DASH_ATTACK') return;
    const d = actor.attack?.dash ? actor.attack : STREET.dash;
    if (actor.f > d.until + 5) return;
    const alpha = actor.f < d.active ? .45 : actor.f > d.until ? .55 : .9;
    this.drawAction('fx-fire', 18 + Math.floor(actor.f / 2) % 6, actor, c, 24, -12, alpha);
  },

  prepareMetroBoard(index,image,horizon){
    const board=document.createElement('canvas');board.width=1920;board.height=641;
    const c=board.getContext('2d'),split=Math.round(image.height*horizon);
    c.imageSmoothingQuality='high';
    c.drawImage(image,0,0,image.width,split,0,0,1920,440);
    c.drawImage(image,0,split,image.width,image.height-split,0,440,1920,201);
    this.metroBoards.set(index,board);
    // Preserve the original chipped glass and hairline cracks over the moving tunnel.
    // Read only this 128px strip during loading, never the playing field during combat.
    if (index === 1 || index === 2) {
      const glass = document.createElement('canvas');
      glass.width = board.width; glass.height = 128;
      const g = glass.getContext('2d', { willReadFrequently:true });
      g.drawImage(board, 0, -190);
      const rgba = g.getImageData(0, 0, glass.width, glass.height), a = rgba.data;
      for (let j=0; j<a.length; j+=4) {
        const light = (a[j]*2 + a[j+1]*3 + a[j+2]) / 6;
        a[j+3] = 38 + Math.max(0, light - 60) * 2.25;
      }
      g.putImageData(rgba, 0, 0);
      this.metroGlass.set(index, glass);
    }
  },
  prepareBoard(index, image, horizon = .685, boards = this.boards) {
    const board = document.createElement('canvas');
    board.width = this.boardWidth; board.height = this.floorBottom;
    const c = board.getContext('2d'), split = Math.round(image.height * horizon);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    // Pin the painted curb to the existing depth plane. Buildings never change the playable bounds.
    c.drawImage(image, 0, 0, image.width, split, 0, 0, board.width, this.curbY);
    c.drawImage(image, 0, split, image.width, image.height - split, 0, this.curbY, board.width, board.height - this.curbY);
    if (index > 0 && (boards === this.boards || boards === this.factoryBoards))
      this.joinStreetBoard(c, index, boards === this.factoryBoards);
    boards.set(index, board);
  },

  // v3.50.0 The 192px overlaps used to superimpose two walls, signs and lit windows on
  // one another. Meet at an actual drainpipe / corner / girder above the kerb. Only the
  // pavement needs a wide dissolve. Coordinates are local to the incoming 1432px board.
  joinStreetBoard(c, index, factory) {
    const join = (factory ? [0,15,49,89,66] : [0,134,10,12,116])[index];
    c.save();
    c.globalCompositeOperation = 'destination-out';
    const strip = (y, h, t) => {
      const g = c.createLinearGradient((join-6)*(1-t), 0, (join+6)*(1-t)+192*t, 0);
      g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, y, 192, h);
    };
    strip(0, 419, 0);
    for (let y=419; y<451; y++) strip(y, 1, (y-419)/32);
    strip(451, this.floorBottom-451, 1);
    c.restore();
  },

  bounds(c, x, y, width, height) {
    const data = c.getImageData(x, y, width, height).data;
    let left = width, top = height, right = -1, bottom = -1, count = 0;
    for (let py = 0; py < height; py++) for (let px = 0; px < width; px++) {
      if (data[(py * width + px) * 4 + 3] <= 24) continue;
      left = Math.min(left, px); right = Math.max(right, px);
      top = Math.min(top, py); bottom = Math.max(bottom, py); count++;
    }
    if (right < left) throw Error('Empty sprite cell');
    return { x: x + left, y: y + top, w: right - left + 1, h: bottom - top + 1, bottom, count };
  },

  prepareProps(image) {
    const board = document.createElement('canvas'); board.width = image.width; board.height = image.height;
    const c = board.getContext('2d', { willReadFrequently: true }); c.drawImage(image, 0, 0);
    for (let i = 0; i < 8; i++) {
      const x0 = Math.round((i % 4) * image.width / 4), x1 = Math.round((i % 4 + 1) * image.width / 4);
      const y0 = Math.round(Math.floor(i / 4) * image.height / 2), y1 = Math.round((Math.floor(i / 4) + 1) * image.height / 2);
      this.props[i] = this.bounds(c, x0, y0, x1 - x0, y1 - y0);
    }
  },
  prepareGridBounds(image, cols, rows, target) {
    const board = document.createElement('canvas'); board.width = image.width; board.height = image.height;
    const c = board.getContext('2d', { willReadFrequently: true }); c.drawImage(image, 0, 0);
    target.length = 0;
    for (let i = 0; i < cols * rows; i++) {
      const x0 = Math.round((i % cols) * image.width / cols), x1 = Math.round((i % cols + 1) * image.width / cols);
      const y0 = Math.round(Math.floor(i / cols) * image.height / rows), y1 = Math.round((Math.floor(i / cols) + 1) * image.height / rows);
      target[i] = this.bounds(c, x0, y0, x1 - x0, y1 - y0);
    }
  },
  // v3.28.0 Dedicated weapon-attack renderer: draws the newly painted 3x5 hero weapon-attack sprite sheet
  // showing each hero genuinely gripping and swinging/stabbing the picked-up weapon with their own hands!
  drawWeaponAttack(actor, c) {
    if (actor.team !== 0 || actor.weapon <= 0 || !actor.attack) return false;
    if (!['ATK_H', 'ATK_J_H', 'DASH_ATTACK'].includes(actor.state)) return false;
    const sheet = this.weaponSheets.get(actor.data.id);
    if (!sheet) return false;
    const wt = actor.weaponType || 'pipe';
    const row = this.weaponOrder.indexOf(wt);
    if (row < 0) return false;
    const atk = actor.attack;
    const active = atk.active ?? 5;
    const until = atk.until ?? active;
    const col = actor.f < active ? 0 : actor.f <= until ? 1 : 2;
    const cell = FighterSprites.cell;
    // v3.31.0 AYAME's attack figures were painted about 11 % smaller than her other sheets (measured: opaque area of
    // the body 1.0x her idle against 1.2-1.3x for the other five). Drawn larger about the foot pivot.
    const scale = FighterSprites.scaleFor(actor.data.id) * (this.weaponAttackScale[actor.data.id] || 1);
    c.save();
    c.scale(actor.facing, 1);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (actor.invuln > 0 && Math.floor(actor.animTick / 3) % 2) c.globalAlpha *= 0.72;
    if (actor.flashTimer > 0 && actor.flashTimer % 4 < 2) c.filter = 'brightness(1.48)';
    // v3.36.0 The repaired sheet has 448 px wide cells (prepareWeaponSheet); the extra 64 px are on the right.
    c.drawImage(
      sheet,
      col * this.weaponCellW, row * cell, this.weaponCellW, cell,
      -Math.round(FighterSprites.pivotX * scale),
      -Math.round(FighterSprites.pivotY * scale),
      Math.round(this.weaponCellW * scale),
      Math.round(cell * scale)
    );
    c.restore();
    return true;
  },
  // v3.35.0 / v3.36.0 One cell of an armed walk or run sheet (320 px cells; the 256 px unarmed cell sits at (+32, +30),
  // which puts the fighter pivot (128, 244) at (160, 274)). `trail` adds the two afterimages of the dash.
  drawArmedCell(actor, c, sheet, col, row, nudge, trail) {
    const scale = FighterSprites.scaleFor(actor.data.id);
    c.save();
    c.scale(actor.facing, 1);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (actor.invuln > 0 && Math.floor(actor.animTick / 3) % 2) c.globalAlpha *= 0.72;
    if (actor.flashTimer > 0 && actor.flashTimer % 4 < 2) c.filter = 'brightness(1.48)';
    if (nudge) c.translate(Math.round(nudge.x * scale), Math.round(nudge.y * scale));
    const draw = offset => c.drawImage(sheet, col * 320, row * 320, 320, 320,
      -Math.round(160 * scale) + offset, -Math.round(274 * scale), Math.round(320 * scale), Math.round(320 * scale));
    if (trail) {
      const alpha = c.globalAlpha;
      c.globalAlpha = alpha * 0.12; draw(-32);
      c.globalAlpha = alpha * 0.22; draw(-16);
      c.globalAlpha = alpha;
    }
    draw(0);
    c.restore();
    return true;
  },
  // v3.29.0 Dedicated weapon-carrying renderer: draws the 6x5 hold-<hero>.png sprite sheet
  // (IDLE / WALK0-2 / DASH / JUMP x 5 pickup weapons) with personal default weapons removed so each hero
  // clearly grips the equipped pickup weapon across all non-attack stances and movement states!
  drawWeaponHold(actor, c) {
    if (actor.team !== 0 || actor.weapon <= 0 || actor.attack || actor.diveKick || actor.airStomp) return false;
    if (!['IDLE', 'WALK_F', 'STREET_DASH', 'JUMP'].includes(actor.state)) return false;
    const id = actor.data.id;
    const sheet = this.weaponHoldSheets.get(id);
    if (!sheet) return false;
    const row = this.weaponOrder.indexOf(actor.weaponType || 'pipe');
    if (row < 0) return false;
    let col = 0, nudge = null;
    if (actor.state === 'IDLE') {
      col = 0;
      nudge = this.heroNudge(id, '', 0, 'IDLE');
    } else if (actor.state === 'WALK_F' && this.weaponWalkSheets.get(id)) {
      // v3.35.0 Eight armed walk cells: the unarmed walk cells with the weapon in hand, so the same cell, pace and
      // foot correction as the unarmed walk. The 256 px walk cell sits at (+32, +30) in the 320 px cell, which puts
      // the fighter pivot (128, 244) at (160, 274).
      const walk = this.heroWalkCell(id, actor.gait, actor.walkBack) - 72;
      return this.drawArmedCell(actor, c, this.weaponWalkSheets.get(id), walk, row,
        this.heroNudge(id, '-locomotion', walk, actor.walkBack ? 'WALK_B' : 'WALK_F'), false);
    } else if (actor.state === 'STREET_DASH' && this.weaponRunSheets.get(id)) {
      // v3.36.0 [ART-285] Eight armed run cells: the unarmed run cells (12-19) with the weapon in hand, at the same
      // pace and with the same foot correction. Until v3.35.0 the armed dash was one still picture sliding along.
      const run = this.runCell(actor.runGait ?? actor.f);
      return this.drawArmedCell(actor, c, this.weaponRunSheets.get(id), run - 12, row,
        this.heroNudge(id, '-locomotion', run, 'DASH_F'), true);
    } else if (actor.state === 'WALK_F') {
      const hold = this.strideHold + (id === 'titan' ? 1 : 0);
      // v3.31.0 The three armed walk cells (1,2,3,2) are one full stride: they take as long as the eight unarmed
      // cells (8 x hold), i.e. 2 x hold each. At 1 x hold the legs ran twice as fast as the ground moved.
      const step = Math.floor((actor.gait || 0) / (hold * 2)) % 4;
      const seq = [1, 2, 3, 2];
      col = seq[actor.walkBack ? (4 - step) % 4 : step];
      nudge = this.heroNudge(id, '-locomotion', (col - 1) * 2, actor.walkBack ? 'WALK_B' : 'WALK_F');
    } else if (actor.state === 'STREET_DASH') {
      col = 4;
      nudge = this.heroNudge(id, '-locomotion', 12, 'DASH_F');
    } else {
      col = 5;
    }
    const cell = 320, pivotX = 160, pivotY = 276;
    const scale = FighterSprites.scaleFor(id);
    c.save();
    c.scale(actor.facing, 1);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (actor.invuln > 0 && Math.floor(actor.animTick / 3) % 2) c.globalAlpha *= 0.72;
    if (actor.flashTimer > 0 && actor.flashTimer % 4 < 2) c.filter = 'brightness(1.48)';
    if (nudge) c.translate(Math.round(nudge.x * scale), Math.round(nudge.y * scale));
    const draw = offset => c.drawImage(
      sheet,
      col * cell, row * cell, cell, cell,
      -Math.round(pivotX * scale) + offset,
      -Math.round(pivotY * scale),
      Math.round(cell * scale),
      Math.round(cell * scale)
    );
    if (actor.state === 'STREET_DASH') {
      const alpha = c.globalAlpha;
      c.globalAlpha = alpha * 0.12; draw(-32);
      c.globalAlpha = alpha * 0.22; draw(-16);
      c.globalAlpha = alpha;
    }
    draw(0);
    c.restore();
    return true;
  },
  drawHeldWeaponSprite(c, wt) {
    if (wt === 'pipe') return this.drawPipe(c);
    const idx = this.itemOrder3280.indexOf(wt);
    const img = this.images.get('v3280-items'), box = this.items3280[idx];
    if (idx < 0 || !img || !box) return false;
    const maxLen = wt === 'katana' ? 96 : wt === 'knife' ? 54 : 82;
    const sc = maxLen / Math.max(box.w, box.h);
    const dw = Math.round(box.w * sc), dh = Math.round(box.h * sc);
    c.save();
    // Rotate horizontal painted weapon sprite -90° so grip sits at bottom (hand) and tip points upward!
    c.rotate(-Math.PI / 2);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, box.x, box.y, box.w, box.h, -Math.round(dw * 0.22), -Math.round(dh / 2), dw, dh);
    c.restore();
    return true;
  },
  drawFlyingWeaponSprite(c, wt) {
    if (wt === 'pipe') {
      const img = this.images.get('props'), box = this.props[6];
      if (!img || !box) return false;
      const sc = 78 / Math.max(box.w, box.h), dw = Math.round(box.w * sc), dh = Math.round(box.h * sc);
      c.drawImage(img, box.x, box.y, box.w, box.h, -dw / 2, -dh / 2, dw, dh);
      return true;
    }
    const idx = this.itemOrder3280.indexOf(wt);
    const img = this.images.get('v3280-items'), box = this.items3280[idx];
    if (idx < 0 || !img || !box) return false;
    const sc = (wt === 'katana' ? 92 : wt === 'knife' ? 54 : 78) / Math.max(box.w, box.h);
    const dw = Math.round(box.w * sc), dh = Math.round(box.h * sc);
    c.imageSmoothingEnabled = true;
    c.drawImage(img, box.x, box.y, box.w, box.h, -dw / 2, -dh / 2, dw, dh);
    return true;
  },

  prepareBoss(id, image) {
    const board = FighterSprites.prepareAtlas(image, id), cell = FighterSprites.cell;
    const c = board.getContext('2d', { willReadFrequently: true }), cells = [];
    for (let i = 0; i < 24; i++) cells.push(this.bounds(c, i % 6 * cell, Math.floor(i / 6) * cell, cell, cell));
    this.bossSheets.set(id, board);
    this.bossCells.set(id, cells);
  },

  resortGlints: new Map(),
  prepareResortWater(index) {
    const source=this.resortBoards.get(index),water=document.createElement('canvas');water.width=source.width;water.height=source.height;
    const c=water.getContext('2d',{willReadFrequently:true});c.drawImage(source,0,0);const d=c.getImageData(0,0,water.width,water.height);
    // Per-room waterlines exclude awnings, windows, tiled floors and the sky through the arches.
    const spans = [[610,265,1432,340],[165,249,1380,419],[535,251,1432,354],
                   [574,307,1015,342],[785,225,1432,324]];
    const [left,top,right,bottom] = spans[index], a = d.data, highlights = [];
    for (let y=0; y<water.height; y++) {
      let start = -1;
      for (let x=0; x<=water.width; x++) {
        const j = (y*water.width+x)*4;
        // The quayside and the infinity-pool deck project into the bounding boxes.
        const wet = x>=left && x<right && y>=top && y<bottom &&
          !(index===1 && y < 413 - .22*x) && !(index===2 && x<770 && y<304) &&
          !(index===3 && x>861 && x<949) && !(index===4 && x<941 && y<273) &&
          a[j+1]>98 && a[j+2]>118 && a[j]<a[j+1]*.74 && a[j+2]>a[j+1]*.91;
        if (wet) { if (start<0) start=x; continue; }
        if (x<water.width) a[j+3]=0;
        if (start<0) continue;
        // Keep three stationary pixels at either end so the wake cannot cross the railings.
        for (let k=start;k<x;k++) a[(y*water.width+k)*4+3] = Math.max(0,Math.min(k-start-2,x-k-3)*68);
        if (x-start>48 && y%3===1) highlights.push([start+18+((y*79+start*11)%(x-start-36)),y]);
        start=-1;
      }
    }
    c.putImageData(d,0,0);this.resortWater.set(index,water);
    this.resortGlints.set(index,highlights.filter((_,n)=>n%Math.ceil(highlights.length/14)===0));
  },
  prepareBeachAtlas(image) {
    // Lunges cross the nominal cell's left edge. Include horizontal bleed only,
    // then retain the character's connected silhouette, never the adjacent row.
    const canvas=document.createElement('canvas'),cell=FighterSprites.cell;
    canvas.width=cell*6;canvas.height=cell*4;
    const c=canvas.getContext('2d',{willReadFrequently:true});
    for(let f=0;f<24;f++){
      const col=f%6,row=Math.floor(f/6);
      c.drawImage(image,col*256-96,row*256,384,256,col*cell,row*cell+64,384,256);
      FighterSprites.cleanCell(c,col*cell,row*cell,false);
    }
    return canvas;
  },
  prepareBeachDecor(image) {
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,0,0);
    for(let i=0;i<8;i++)this.beachDecor[i]=this.bounds(c,i%4*384,Math.floor(i/4)*512,384,512);
  },
  drawBeachDecor(c,frame,x,y,w,h) {
    const box=this.beachDecor[frame],image=this.images.get('beach-decor');if(!box||!image)return;
    c.drawImage(image,box.x,box.y,box.w,box.h,x,y,w,h);
  },
  drawResortStreet(s,c) {
    if(this.resortBoards.size!==5)return false;
    const t=s.tick, p2=s.area===4 ? (s.bossPhaseBlend||0) : 0;
    c.save();c.fillStyle=p2>0.4?'#220a2e':'#a8e8ff';c.fillRect(0,0,W,H);c.translate(-Math.round(s.camera),0);
    for(const i of [s.area]){
      const x=s.stage.areas[i].left; // Same world origin as actors, props and collision bounds.
      c.save();c.beginPath();c.rect(Math.round(s.camera),0,W,641);c.clip();
      c.drawImage(this.resortBoards.get(i),x,0);
      const water=this.resortWater.get(i);
      // Move only the water pixels: boats, rails and architecture remain anchored.
      if(p2<0.95) for(let y=216;y<420;y+=4){const shift=Math.sin(t*.045+y*.09+i)*2.8;c.drawImage(water,0,y,1432,4,x+shift,y,1432,4);}
      // v3.37.0 Phase-2 Crimson Typhoon Eclipse arena transformation!
      const p2Board = i===4 ? this.bossP2Boards.get(2) : null;
      if(p2Board && p2>0.01){
        c.save(); c.globalAlpha = Math.min(1, p2);
        c.drawImage(p2Board, x, 0);
        c.restore();
      }
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=(.33+.10*Math.sin(t*.04+i))*(1-p2);
      const glints = this.resortGlints.get(i) || [];
      for (let n=0;n<glints.length;n++) {
        const [wx,wy] = glints[n], blink = Math.max(0,Math.sin(t*.06+n*2.8));
        c.fillStyle = 'rgba(230,255,255,'+blink+')';
        c.fillRect(x+wx+Math.sin(t*.02+n)*5-7,wy,4+blink*14,1);
      }
      c.restore();
      // Cross-fade the slow and storm wind. Switching angular velocity mid-cycle made
      // the leaf tips jump, and the sunny leaves used to cover the painted eclipse.
      const wind = Math.sin(t*.026+i)*.047*(1-p2)+Math.sin(t*.09+i)*.11*p2;
      c.save();c.globalAlpha=1-p2;c.translate(x+30,-18);c.rotate(wind);this.drawBeachDecor(c,0,0,0,200,220);c.restore();
      c.save();c.globalAlpha=1-p2;c.translate(x+1260,-22);c.rotate(-wind);this.drawBeachDecor(c,1,-170,0,200,220);c.restore();
      if(i===4&&p2<1){for(let j=0;j<2;j++){c.save();c.globalAlpha=1-p2;c.translate(x+350+j*320,90);c.transform(1,0,Math.sin(t*.04+j)*.045,1,0,0);this.drawBeachDecor(c,4+j,0,0,65,160);c.restore();}}
      c.restore();
    }
    c.restore();c.save();
    if(p2>0.05) this.drawPhase2Atmosphere(s, c, p2);
    c.globalAlpha=1-p2;
    for(let j=0;j<3 && p2<1;j++){
      const span=W+140, travel=t*(.8+j*.18)+j*440-(s.camera-s.areaData().left)*.18;
      const x=((travel%span)+span)%span-70, y=133+j*35+Math.sin(t*.02+j)*12;
      this.drawBeachDecor(c,Math.floor(t/12+j)%2?2:3,x,y,46,30);
    }
    c.restore();return true;
  },
  lifeBeat(tick, spans) {
    let total=0;
    for(const span of spans) total+=span[1];
    let t=(tick|0)%Math.max(1,total);
    for(const [frame,len] of spans){ if(t<len) return frame; t-=len; }
    return spans[0][0];
  },
  // v3.51.1 [TWINS-411] Stature in 1280 x 720 game pixels. actor.scale belongs to
  // the simulation too (throw offsets). Cancel it for the painting only. The divisor
  // is the atlas's equivalent standing height, never the current silhouette height.
  twinHeight: 216,
  // Hand-painted offsets for the kick and attached effects were measured at 196 px.
  get twinDetailScale() { return this.twinHeight / 196; },
  twinScale(a, standingPixels) {
    return this.twinHeight / (standingPixels * a.scale);
  },
  // Source rect, pivot (absolute in the sheet), scale reference. Local +X faces
  // the opponent. A ponytail or a raised boot is never used as the pivot.
  twinCels: {
    'surf-guard': [
      [145,8,385,618,332,618,595], [740,8,380,618,925,618,595],
      [145,631,385,623,332,1242,595], [740,631,380,623,925,1242,596]
    ],
    'cabin-guard': [
      [130,4,408,625,341,622,600], [750,4,390,625,942,622,600],
      [130,636,408,618,341,1248,600], [750,636,390,618,942,1248,600]
    ],
    'surf-fall': [
      [85,64,584,298,374,343,550], [806,64,584,298,1096,343,550],
      [62,448,650,180,390,613,570], [784,448,650,180,1112,613,570],
      [120,706,580,280,402,968,552], [840,706,580,280,1124,968,552]
    ],
    recovery: [
      [17,57,407,372,230,412,585], [467,57,407,375,666,418,585],
      [904,57,407,372,1117,412,585], [1354,57,407,375,1553,418,585],
      [17,500,407,374,230,859,585], [467,500,407,382,666,863,585],
      [904,500,407,374,1117,858,585], [1354,500,407,382,1553,862,585]
    ],
    // The first drawing on cabin.png is cropped at the calf. Use original 15
    // for takeoff. Tuck and extension pivot at the pelvis, landing at the toe.
    cabin: [
      [730,0,325,395,902,252,535], [102,423,483,399,252,713,535],
      [758,414,310,506,873,910,550],
      [32,922,557,309,320,1209,535], [648,922,582,320,940,1222,535]
    ]
  },
  twinCel(a, c, sheet, index, dx = 0, dy = 0) {
    const image = this.images.get('v3511-' + sheet);
    if (!image) return false;
    const [x,y,w,h,px,py,base] = this.twinCels[sheet][index];
    const k = this.twinScale(a, base);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(image, x,y,w,h, (x-px)*k + dx/a.scale, (y-py)*k + dy/a.scale, w*k,h*k);
    return true;
  },
  // The prison has its own matching 3-cell guard and 4-cell recovery.
  twinRest(a, c) {
    const side = a.twin === 'misha' ? 1 : 0, f = a.f | 0;
    if (a.state === 'IDLE' && !a.dead) {
      const period = a.enraged ? 51 : 78;
      const wind = ((a.animTick|0) + side * 17) % period >= period * .58;
      return this.twinCel(a, c, a.flightBoss ? 'cabin-guard' : 'surf-guard', side + (wind ? 2 : 0));
    }
    if (a.state === 'WAKEUP' && f >= 5 && f < 11) {
      const knee = f >= 8;
      return this.twinCel(a, c, 'recovery', (a.flightBoss ? 4 : 0) + 2*side + (knee ? 1 : 0),
        knee ? -6 : -15, knee ? 0 : 3);
    }
    return false;
  },
  twinSurf(a, c, id, f) {
    if (this.twinRest(a, c)) return true;
    const side = a.twin === 'misha' ? 1 : 0, n = a.f | 0;
    if (a.dead || a.state === 'DEAD' || a.state === 'KNOCKDOWN' || (a.state === 'WAKEUP' && n < 5)) {
      const bounce = !a.dead && a.state === 'KNOCKDOWN' && n < 3;
      const elbow = a.state === 'WAKEUP' && n >= 2;
      return this.twinCel(a, c, 'surf-fall', side + (bounce ? 0 : elbow ? 4 : 2), 0, bounce ? 3 : elbow ? 5 : 9);
    }
    if (id.endsWith('-life') && f === 22)
      return this.twinCel(a,c,'surf-fall',side,0,-Math.min(45, (a.z || 0) * .93));
    return false;
  },
  twinBeachScale(a, id, f) {
    if (id.endsWith('-walk')) return this.twinScale(a, a.twin === 'luka' ? 242 : 243);
    if (id.endsWith('-motion')) return this.twinScale(a, a.twin === 'luka' ? 241 : 244);
    if (id.endsWith('-life')) {
      const lowGuard = a.twin === 'misha' && ((f < 5 && f !== 2) || f >= 18);
      return this.twinScale(a, lowGuard ? 233 : 241);
    }
    return this.twinScale(a, 243);
  },
  twinMotionFrame(a) {
    // Match twinAI's five-frame contact windows and the three release ticks.
    // The two tonfa punches need a distinct recoil, otherwise the second
    // contact at 26 looks like a hit from a stationary arm.
    const mode=a.twinMode, pattern=a.twinPattern|0, f=a.f|0;
    const row=mode==='spear'||mode==='parasol'?(pattern===2?3:1):mode==='tonfa'?(pattern===1?2:0):(pattern===2?2:0);
    const base=row*6;
    if(a.state==='TWIN_WINDUP'){
      // Cell 13 is already airborne. Save it for the last few ticks.
      const coil=((a.windup|0)-f)<=(mode==='tonfa'&&row===2?4:12);
      return base+(coil?1:0);
    }
    if(mode==='tonfa'){
      if(row===2)return f<9?14:f<18?15:f<25?3:f<37?16:17;
      return base+(f<9?1:f<18?2:f<25?3:f<37?4:5);
    }
    if(mode==='spear'){
      if(pattern===2)return base+(f<11?1:f<22?2:f<31?3:f<41?4:5);
      return base+(f<12?2:f<22?3:f<30?2:f<39?3:f<46?4:5);
    }
    if(mode==='rings'){
      if(f>=42)return base+5;
      const beat=f%14;
      return base+(beat<4?2:beat<8?3:4);
    }
    if(pattern===2)return base+(f<11?1:f<22?2:f<26?3:f<30?4:5);
    return base+(f<8?2:f<14?3:f<22?4:f<29?3:f<40?5:2);
  },
  resortPose(a) {
    if(a.state==='TWIN_WINDUP'&&a.twinMoving&&a.f<a.windup-12&&this.beachSheets.has(a.resort+'-walk')){
      const back=!!a.twinRetreating;
      return [a.resort+'-walk',this.enemyWalkCell(a.resort,a.twinApproach/(a.speed||2.4),back,!back)];
    }
    if(a.twin&&['TWIN_WINDUP','TWIN_ATTACK'].includes(a.state)) return [a.resort+'-motion',this.twinMotionFrame(a)];
    if(a.armored){
      const n=a.f|0;
      if(a.state==='WINDUP')return ['warlord',n<a.windup*.45?1:a.plan==='slam'||a.plan==='thunder'?12:8];
      if(a.state==='CHARGE')return ['warlord',n<10?9:n<24?10:11];
      if(a.state==='SLAM'){
        if(a.plan==='crescent'&&n<10)return ['warlord',n<5?9:10];
        return ['warlord',n<12?12:n<17?13:n<20?14:n<33?15:n<42?18:11];
      }
      if(a.state==='WAKEUP')return ['warlord',n<3?20:n<8?21:n<12?18:0];
      if(a.state==='HIT_STAND')return ['warlord',a.z>0?17:n<10?16:18];
    }
    // Every life-sheet cell belongs to a state the actor actually enters.
    // Walk phase is a.gait, which restarts when a step begins. Strikes rotate
    // across attacks. Hit timing and damage stay on the caller.
    const life=a.resort+'-life';
    if(this.beachSheets.has(life)){
      const tick=a.animTick|0, af=a.f|0;
      // 22 is still flying and 21 is a backward stumble. Once on the floor,
      // go from lying to one knee to a bent stance without re-launching.
      if(a.dead||a.state==='DEAD'||a.state==='KNOCKDOWN')return [life,23];
      if(a.state==='WAKEUP')return af<3?[life,23]:af<8?[a.resort,21]:af<12||a.twin?[a.resort,18]:[life,0];
      if(a.state==='GRABBED'){
        if((a.throwFrame|0)>=62||a.z>24) return [life,22];
        if((a.throwFrame|0)===61) return [life,18];
        if(af<6) return [life,18];
        if(af<12) return [life,19];
        return [a.resort,18];
      }
      // A standing stumble between launch and fall used to pop the head
      // upright in mid-air. Use the two backward tilts from the base set.
      if(a.twin && a.state==='HIT_AIR' && !a.throwFlight && af>=3 && af<10)
        return [a.resort, af<6?16:17];
      if(a.state==='HIT_AIR') return [life, a.throwFlight?22:af<5?20:af<10?21:22];
      if(a.state==='HIT_STAND') return [life, a.z>0?22:af<6?20:af<13?19:18];
      if(a.state==='WINDUP') return [life, af<Math.floor((a.windup||24)*.55)?12:13];
      if(a.state==='ATK_H'){
        const strike=[14,15,16][(a.strike|0)%3];
        return [life, af<6?13:af<16?strike:af<24?17:0];
      }
      if(a.state==='WALK_F'&&this.beachSheets.has(a.resort+'-walk')){
        // v3.21.0 [ANIM-219] Eight-cell walk, and an eight-cell jog while closing in from far away.
        return [a.resort+'-walk', this.enemyWalkCell(a.resort, a.gait|0, a.walkBack, !!a.rush&&!a.walkBack)];
      }
      if(a.state==='WALK_F'){
        const pace=Math.max(6,Math.min(8,Math.round(15/Math.max(1.5,a.speed||2))));
        const gait=a.gait|0;
        if(a.rush){
          const hold=pace+2;
          return [life, [10,11,8,11][Math.floor(gait/hold)%4]];
        }
        // Coral and pearl store the same contact in frames 8 and 9. Playing
        // those two in a row freezes the step, so the second contact is frame 9
        // and frame 8 is kept for the rush landing.
        const near=(a.resort==='coral'||a.resort==='pearl')?[6,7,9,7]:[6,7,8,9];
        const step=Math.floor(gait/pace)%4;
        return [life, near[a.walkBack ? (4-step)%4 : step]];
      }
      if(a.state==='IDLE'){
        if(a.twin){
          // Life 12-17 are real strikes. Idle must never telegraph a phantom attack.
          const spans=a.enraged
            ?[[2,40],[3,12],[2,28],[1,18],[4,20],[1,18]]
            :[[0,32],[1,36],[3,12],[4,36],[5,40],[2,18],[1,22]];
          return [life, this.lifeBeat(tick, spans)];
        }
        const spans=[[0,44],[3,14],[1,52],[2,20],[4,44],[5,60],[0,28],[4,36]];
        return [life, this.lifeBeat(tick, spans)];
      }
    }
    let f=0;
    if(a.dead||a.state==='KNOCKDOWN')f=20;
    else if(a.state==='WAKEUP')f=a.f<9?21:1;
    else if(a.state==='GRABBED')f=a.throwFrame>=62?19:a.throwFrame===61?16:18;
    else if(a.state==='HIT_AIR')f=a.throwFlight?19:17;
    else if(a.state==='HIT_STAND')f=16;
    else if(a.state==='WINDUP')f=8;
    else if(a.state==='ATK_H')f=a.f<5?8:a.f<12?9:a.f<20?10:11;
    else if(a.state==='WALK_F'&&this.beachSheets.has(a.resort+'-walk')) return [a.resort+'-walk', this.enemyWalkCell(a.resort, a.gait??a.animTick, a.walkBack)]; // v3.21.0 [ANIM-219] IRON SHOGUN
    else if(a.state==='WALK_F'){const step=Math.floor((a.gait??a.animTick)/4)%6;f=2+(a.walkBack?(6-step)%6:step);}
    return [a.resort,f];
  },
  beachPalette(id,hue) {
    const key=id+':'+hue;if(this.beachPalettes.has(key))return this.beachPalettes.get(key);
    const src=this.beachSheets.get(id);if(!src)return null;
    if(!hue)return src;
    // v3.41.0 Stage 6 Mid-Boss Blackgate Luka & Misha: transform beach outfits into Syndicate Penal Enforcer armored bodysuits!
    if(hue==='blackgate_luka'||hue==='blackgate_misha'){
      const isLuka=hue==='blackgate_luka';
      const canvas=document.createElement('canvas');canvas.width=src.width;canvas.height=src.height;
      const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(src,0,0);
      const img=c.getImageData(0,0,src.width,src.height),d=img.data,cell=FighterSprites.cell,w=src.width;
      for(let py=0;py<src.height;py++){
        const cy=py%cell;
        const bodyZone=cy>120&&cy<318; // torso, midriff & legs (keeps blonde ponytail & face natural!)
        for(let px=0;px<w;px++){
          const i=(py*w+px)*4;
          if(d[i+3]<30)continue;
          const r=d[i],g=d[i+1],b=d[i+2];
          const max=Math.max(r,g,b),min=Math.min(r,g,b),sat=max?(max-min)/max:0;
          const isBlonde=r>175&&g>145&&b>85&&b<195&&r-b>24&&cy<175;
          const isSkin=r>155&&g>95&&b>65&&r>g&&g>=b-10&&sat>0.14&&sat<0.58;
          const isOutfit=isLuka
            ?((r>g*1.75&&r>b*1.65)||(r>150&&g>115&&b<68&&r-b>95)) // crimson bikini + gold gauntlets/tonfas only (keeps face/skin natural!)
            :((b>r*1.22&&b>g*1.05)||(b>135&&r>115&&g>115&&Math.abs(r-b)<45&&cy>140)); // blue bikini + silver chakrams
          if(isBlonde)continue;
          if(isOutfit){
            // Glowing Syndicate crimson-gold (Luka) or electric-violet-silver (Misha) tactical armor trim!
            if(isLuka){
              d[i]=Math.min(255,Math.round(r*1.05+30));
              d[i+1]=Math.round(g*0.18+10);
              d[i+2]=Math.round(b*0.24+16);
            }else{
              d[i]=Math.min(255,Math.round(b*0.72+68));
              d[i+1]=Math.round(g*0.28+24);
              d[i+2]=Math.min(255,Math.round(b*1.12+48));
            }
          }else if(isSkin&&bodyZone&&cy>146&&cy<296){
            // Sleek matte obsidian-charcoal tactical bodysuit fabric over torso/thighs!
            const lum=0.299*r+0.587*g+0.114*b;
            const shade=Math.max(18,Math.min(78,Math.round(lum*0.28)));
            d[i]=isLuka?Math.min(92,shade+12):Math.min(86,shade+8);
            d[i+1]=Math.max(16,shade-2);
            d[i+2]=isLuka?Math.max(20,shade+4):Math.min(108,shade+22);
          }
        }
      }
      c.putImageData(img,0,0);this.beachPalettes.set(key,canvas);return canvas;
    }
    const canvas=document.createElement('canvas');canvas.width=src.width;canvas.height=src.height;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(src,0,0);const original=c.getImageData(0,0,src.width,src.height);
    c.clearRect(0,0,src.width,src.height);c.filter='hue-rotate('+hue+'deg)';c.drawImage(src,0,0);c.filter='none';const d=c.getImageData(0,0,src.width,src.height),a=original.data;
    const base=id.startsWith('coral')?'coral':id.startsWith('azure')?'azure':id.startsWith('pearl')?'pearl':'';
    for(let i=0;i<a.length;i+=4){const costume=base==='coral'?a[i]>a[i+1]*1.8:base==='azure'?a[i+2]>a[i]*1.2:base==='pearl'?a[i+2]>a[i+1]*1.3:false;if(!costume)for(let k=0;k<3;k++)d.data[i+k]=a[i+k];}
    c.putImageData(d,0,0);this.beachPalettes.set(key,canvas);return canvas;
  },
  // v3.20.1 [ANIM-211] Per-cell body anchors, measured once per atlas. The generated poses are not drawn around a
  // common centre: a wind-up or a flinch could sit 50 px beside the idle pose, so the body jumped off its shadow.
  // hip = median x of the opaque pixels in the pelvis band (48-66 % of the silhouette height; arms, hair and
  // weapons barely reach it), measured from the given pivot. Low poses (crouch, tumble, lying) use the box centre.
  anchorCache: new Map(),
  cellAnchors(key, canvas, pivotX) {
    if (key.startsWith('hero-') && FighterSprites.marks.has(key.slice(5))) return FighterSprites.marks.get(key.slice(5));
    if (this.anchorCache.has(key)) return this.anchorCache.get(key);
    const cell = FighterSprites.cell, c = canvas.getContext('2d', { willReadFrequently: true }), cells = [];
    for (let f = 0; f < 24; f++) {
      const data = c.getImageData(f % 6 * cell, Math.floor(f / 6) * cell, cell, cell).data;
      cells.push(FighterSprites.measureCell(data, pivotX));
    }
    this.anchorCache.set(key, cells);
    return cells;
  },
  // Match grounded poses to the actual idle sole. One common shift for the
  // entire walk/jog sheet preserves the airborne part of the stride.
  resortFloorDrop(id, f) {
    const name = id.replace(/-(life|motion|walk)$/, ''), sheet = this.beachSheets.get(id), px = FighterSprites.pivotX + 32;
    const life = this.beachSheets.get(name + '-life'), base = this.beachSheets.get(name);
    const ref = (life ? this.cellAnchors('beach-' + name + '-life', life, px)[0] : null) || (base ? this.cellAnchors('beach-' + name, base, px)[0] : null);
    const own = sheet ? this.cellAnchors('beach-' + id, sheet, px)[id.endsWith('-walk')?0:f] : null;
    return ref && own ? ref.bottom - own.bottom : 0;
  },
  // Parasol and spear cross the pelvis band, so the median x sometimes
  // follows the prop instead of the hips. Correct using the planted rear
  // foot in each row. E.g. Misha 8..11 land at -104,-134,-139,-186 px.
  resortPlant: {
    'misha-motion': {3:12,4:13,5:26,9:30,10:35,11:82,20:7,23:44},
    'luka-motion': {8:18,9:31,20:20,21:27}
  },
  // Shift (in source pixels) that puts this cell's body over the idle pose's body. Upright poses align hips.
  resortNudge(id, f) {
    const sheet = this.beachSheets.get(id), base = this.beachSheets.get(id.replace(/-(life|motion|walk)$/, ''));
    if (!sheet || !base) return 0;
    const px = FighterSprites.pivotX + 32, cellInfo = this.cellAnchors('beach-' + id, sheet, px)[f];
    const life = this.beachSheets.get(id.replace(/-(life|motion|walk)$/, '') + '-life');
    const ref = (life ? this.cellAnchors('beach-' + id.replace(/-(life|motion|walk)$/, '') + '-life', life, px)[0] : null) ||
      this.cellAnchors('beach-' + id.replace(/-(life|motion|walk)$/, ''), base, px)[0];
    if (!cellInfo || !ref) return 0;
    const upright = cellInfo.h > ref.h * .75;
    const shift = Math.max(-90, Math.min(90, ref.hip - (upright ? cellInfo.hip : cellInfo.centre)));
    return shift + (this.resortPlant[id]?.[f] || 0);
  },
  // v3.20.2 [ANIM-216] Walk cycle of the fighter atlases in the side-scrolling mode.
  // The shared cycle alternates the base walk cells (2, 3, 4, 5: contact, passing, contact, passing) with four cells
  // of the "in-between" sheet (28-31). Those were drawn separately: 4-6 % larger, and each repeats the phase of the
  // cell before it (contact, contact, passing, passing). Shown for 3 frames each, the body pulsed and the legs
  // flickered through ten steps a second. Here only the four matching cells are used, each for `hold` units of
  // actor.gait (one unit = one frame at full walking speed), so a step takes 2 * hold frames.
  walkHold: 8,
  walkCell(gait, back, hold = this.walkHold) {
    const step = Math.floor((gait || 0) / hold) % 4;
    return 2 + (back ? (4 - step) % 4 : step);
  },
  // v3.21.0 [ANIM-217] Characters with a walk / run sheet (<id>-locomotion: cells 0-7 walk, 12-19 run, drawn as one
  // continuous cycle at one size) use it; the rest keep the four base cells above. Returned cells are 72 + n.
  // Pace: one cell lasts strideHold units of actor.gait (walk) or runHold frames (run). They are set so that the
  // body advances as far per cell as the planted foot moves back in the art (VOLT: about 33 source px a cell walking,
  // 69 running; measured on the delivered sheet), which keeps the planted foot nearly still on the ground.
  // Walk: 24 frames a step (2.5 steps a second). Run: 20 frames a step. Faster holds make the feet skate.
  locomotion(id) { return FighterSprites.sheets.get(id + '-locomotion') || null; },
  strideHold: 6,
  heroWalkCell(id, gait, back, hold = this.walkHold) {
    if (!this.locomotion(id)) return this.walkCell(gait, back, hold);
    const step = Math.floor((gait || 0) / (this.strideHold + (id === 'titan' ? 1 : 0))) % 8;
    return 72 + (back ? (8 - step) % 8 : step);
  },
  runHold: 5,
  runCell(f) { return 12 + Math.floor(f / this.runHold) % 8; },
  // Player heroes and the recoloured street / metro enemies share the fighter atlases. While standing, walking
  // and running the hips stay over the feet and the soles stay on one line; other states keep their authored lunge.
  heroNudge(id, suffix, f, state) {
    if (!['IDLE', 'WALK_F', 'WALK_B', 'DASH_F'].includes(state)) return null;
    return FighterSprites.nudge(id, (suffix === '-locomotion' ? 72 : 0) + f);
  },
  drawResortActor(a,c) {
    const [id,f]=this.resortPose(a),image=this.beachPalette(id,a.resortHue||0);if(!image)return false;
    // Three life sheets swap head and feet between the airborne and prone
    // drawings. Resolve this in local coordinates, including the wake-up hold.
    const flip=(f===23&&(id==='coral-life'||id==='pearl-life'))||(f===22&&id==='luka-life');
    const cell=FighterSprites.cell,k=a.twin?this.twinBeachScale(a,id,f):FighterSprites.scaleFor(a.data.id);
    c.save();c.scale(a.facing,1);c.imageSmoothingEnabled=true;
    if(a.invuln>0&&Math.floor(a.animTick/3)%2)c.globalAlpha*=.72;
    if(a.blueBurnTicks>0){c.filter='hue-rotate(175deg) saturate(2.6) brightness(1.15)';c.shadowColor='#29d8ff';c.shadowBlur=18;}
    else if(a.burnTicks>0){c.filter='sepia(.8) saturate(3)';c.shadowColor='#ff671c';c.shadowBlur=16;}
    else if(a.flashTimer>0&&a.flashTimer%4<2){c.filter='brightness(1.48)';}
    if(a.twin && this.twinSurf(a,c,id,f)){c.restore();return true;}
    if(flip)c.scale(-1,1);
    if(a.twin) {
      // The old resort sole was four pixels below the other stages.
      const marks=this.cellAnchors('beach-'+id,image,FighterSprites.pivotX+32);
      const foot=marks[id.endsWith('-walk')?0:f];
      if(foot)c.translate(0,-(foot.bottom+1)*k);
      if(a.state==='HIT_AIR' && id===a.resort && (f===16||f===17))
        c.translate(0,-Math.min(a.z||0,f===16?18:32)/a.scale);
      c.imageSmoothingQuality='high';
    }
    // Lift for the painted takeoff only. The real HIT_AIR arc is already supplied by StreetActor.
    if(id==='warlord'&&f===13)c.translate(0,-18);
    else if(id==='luka-motion'&&(f===13||f===14)){
      const beat=f===13?a.f-a.windup+4:a.f+4;
      c.translate(0,-16*Math.sin(Math.PI*beat/13));
    }else if(!a.z&&!a.twin)c.translate(0,Math.round(this.resortFloorDrop(id,f)*k));
    if(a.state==='WALK_F'&&!id.endsWith('-walk')){
      const who=a.resort;
      const passing=(who==='coral'&&f===7)||(who==='azure'&&(f===7||f===9))||(who==='misha'&&f===9);
      const bob=f===11?-2:(passing?1:0);
      if(bob) c.translate(0, bob);
    }
    c.drawImage(image,f%6*cell,Math.floor(f/6)*cell,cell,cell,Math.round((this.resortNudge(id,f)-(FighterSprites.pivotX+32))*k),-FighterSprites.pivotY*k,cell*k,cell*k);c.restore();return true;
  },
  drawMetroWindowScenery(s, c, x, i) {
    // High-speed underground subway tunnel scenery scrolling through every carriage window pane,
    // plus a 3D-perspective rushing front tunnel in the driver cab windshield!
    const travel = s.metroTravel(), brake = s.metroBrakeSpeed();
    const speedRatio = s.metroEvent?.kind === 'stop' ? brake : 1;
    const scroll = travel * 22;
    // Registered to the *inside* of each gasket on the 1920 x 641 cabin boards.
    // The wired pane on the exit door is opaque. The tall grab rails are nearer than the glass.
    const sideWindows = i === 1
      ? [[-30,212,124,93], [169,220,51,84], [255,220,51,84], [401,212,214,93],
         [690,220,50,84], [773,220,50,84], [919,212,209,93], [1206,220,50,84],
         [1291,220,49,84], [1434,212,148,93]]
      : [[58,194,366,116], [577,215,62,101], [689,215,62,101], [889,194,287,116]];
    const frontWindow = i === 1 ? [1791,221,93,56] : [1433,198,193,78];

    c.save();
    // Clip to all side window panes in one compound path
    c.beginPath();
    for (const [wx, wy, ww, wh] of sideWindows) c.roundRect(x + wx, wy, ww, wh, ww < 80 ? 9 : 13);
    c.clip();

    // Deep concrete underground tunnel backdrop
    const bg = c.createLinearGradient(0, 190, 0, 315);
    bg.addColorStop(0, '#070e18');
    bg.addColorStop(0.45, '#132234');
    bg.addColorStop(1, '#08101c');
    c.fillStyle = bg;
    c.fillRect(x, 190, 1920, 128);

    // Repeating tiled concrete masonry blocks rushing past so speed is unmistakable on every single frame
    const brickStep = 64;
    const brickOff = ((scroll * 0.72) % brickStep + brickStep) % brickStep;
    c.fillStyle = 'rgba(34, 58, 82, 0.42)';
    for (let bx = x - brickStep + brickOff; bx < x + 2040; bx += brickStep) {
      c.fillRect(bx, 198, 52, 22);
      c.fillRect(bx - 26, 224, 52, 22);
      c.fillRect(bx, 250, 52, 22);
      c.fillRect(bx - 26, 276, 52, 22);
    }

    // High-voltage catenary power cables undulating swiftly across the tunnel wall
    const cableStep = 240;
    const cableOff = ((scroll * 0.92) % cableStep + cableStep) % cableStep;
    c.strokeStyle = 'rgba(92, 136, 168, 0.55)';
    c.lineWidth = 2;
    for (const baseY of [214, 278]) {
      c.beginPath();
      for (let cx = x - cableStep + cableOff; cx < x + 2200; cx += cableStep) {
        c.moveTo(cx, baseY - 6);
        c.quadraticCurveTo(cx + cableStep * 0.5, baseY + 12, cx + cableStep, baseY - 6);
      }
      c.stroke();
    }

    // Passing underground station tile bays every 1360px (gives exhilarating sense of speed & journey!)
    const tilePeriod = 1360;
    const tileOff = ((scroll * 0.88) % tilePeriod + tilePeriod) % tilePeriod;
    for (let tx = x - tilePeriod + tileOff; tx < x + 2200; tx += tilePeriod) {
      c.fillStyle = '#1b3146';
      c.fillRect(tx, 200, 440, 112);
      c.fillStyle = '#295b7a';
      c.fillRect(tx, 240, 440, 18);
      c.fillStyle = '#ebac4d';
      c.fillRect(tx, 258, 440, 5);
      // Blurred station name plaque
      c.fillStyle = 'rgba(246, 240, 224, 0.72)';
      c.fillRect(tx + 120, 220, 170, 13);
    }

    // Thick vertical concrete/steel tunnel support ribs whipping right across the glass
    const pillarStep = 154;
    const pillarOff = (scroll % pillarStep + pillarStep) % pillarStep;
    // v3.33.0 Only what the camera can see is drawn, and each kind of gradient is made once per frame and moved
    // into place (it used to be about 45 new gradients per frame, most of them outside the picture).
    const seeLo = s.camera - 80, seeHi = s.camera + W + 80;
    const blurW = Math.round(16 + speedRatio * 20);
    const pg = c.createLinearGradient(-blurW, 0, blurW, 0);
    pg.addColorStop(0, 'rgba(6,11,18,0)');
    pg.addColorStop(0.28, 'rgba(18,30,44,0.92)');
    pg.addColorStop(0.5, 'rgba(54,78,100,0.96)');
    pg.addColorStop(0.72, 'rgba(18,30,44,0.92)');
    pg.addColorStop(1, 'rgba(6,11,18,0)');
    c.fillStyle = pg;
    for (let px = x - pillarStep + pillarOff; px < x + 2100; px += pillarStep) {
      if (px + blurW < seeLo || px - blurW > seeHi) continue;
      c.save(); c.translate(px, 0); c.fillRect(-blurW, 190, blurW * 2, 128); c.restore();
    }

    // Glowing tunnel fluorescent & amber emergency lamps streaking past with speed blur!
    const lampStep = 260;
    const lampOff = ((scroll * 1.18) % lampStep + lampStep) % lampStep;
    const streakW = Math.round(30 + speedRatio * 115);
    const lampArt = [true, false].map(isAmber => {
      const lg = c.createLinearGradient(-streakW, 0, streakW * 0.5, 0);
      lg.addColorStop(0, isAmber ? 'rgba(255,180,82,0)' : 'rgba(130,225,255,0)');
      lg.addColorStop(0.55, isAmber ? 'rgba(255,196,110,0.62)' : 'rgba(165,238,255,0.52)');
      lg.addColorStop(0.85, isAmber ? 'rgba(255,242,195,0.96)' : 'rgba(235,252,255,0.92)');
      lg.addColorStop(1, 'rgba(255,255,255,0)');
      // Warm light wash onto tunnel wall below lamp
      const wash = c.createRadialGradient(0, 234, 4, 0, 250, 88);
      wash.addColorStop(0, isAmber ? 'rgba(255,185,90,0.34)' : 'rgba(130,225,255,0.28)');
      wash.addColorStop(1, 'rgba(0,0,0,0)');
      return { lg, wash };
    });
    for (let lx = x - lampStep + lampOff, idx = 0; lx < x + 2200; lx += lampStep, idx++) {
      if (lx + Math.max(90, streakW * 0.5) < seeLo || lx - Math.max(90, streakW) > seeHi) continue;
      // A lamp keeps its colour and height when the scroll remainder rolls over.
      const isAmber = (idx - Math.floor(scroll * 1.18 / lampStep)) % 3 === 0, art = lampArt[isAmber ? 0 : 1];
      c.save(); c.translate(lx, 0);
      c.fillStyle = art.lg;
      c.fillRect(-streakW, isAmber ? 222 : 208, streakW * 1.5, isAmber ? 11 : 9);
      c.fillStyle = art.wash;
      c.fillRect(-90, 195, 180, 118);
      c.restore();
    }

    // Emergency brake wheel sparks & billowing smoke flashing up outside ALL side windows!
    const ev = s.metroEvent;
    if (ev?.kind === 'stop' && !ev.swapped) {
      const v = s.metroBrakeSpeed();
      if (ev.f >= ev.brakeAt && ev.f < ev.stopAt) {
        c.save(); c.globalCompositeOperation = 'lighter';
        // Warm under-carriage spark wash flashing across the glass
        for (let n = 0; n < 9; n++) {
          const h = Math.sin((ev.f * 7 + n) * 12.9898) * 43758.5453, r = h - Math.floor(h);
          if (r < 0.65 * v + 0.16) {
            const sx = x + 30 + ((n * 373 + ev.f * 59) % 1780);
            const g = c.createLinearGradient(0, 314, 0, 195);
            g.addColorStop(0, 'rgba(255,185,78,' + (0.78 * v + 0.16) + ')');
            g.addColorStop(0.55, 'rgba(255,110,35,' + (0.38 * v) + ')');
            g.addColorStop(1, 'rgba(255,80,20,0)');
            c.fillStyle = g;
            c.fillRect(sx, 195, 52 + r * 130, 119);
          }
        }
        // Incandescent diagonal steel friction spark streaks whipping across the windows!
        for (let sp = 0; sp < 28; sp++) {
          const sx = x + ((sp * 197 + ev.f * (18 + 26 * v)) % 1920);
          const sy = 312 - ((sp * 43 + ev.f * (6 + 9 * v)) % 122);
          const len = 18 + 38 * v;
          c.strokeStyle = sp % 3 === 0 ? '#fff9d8' : '#ffae38';
          c.lineWidth = sp % 3 === 0 ? 2.5 : 1.7;
          c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + len, sy - len * 0.34); c.stroke();
        }
        c.restore();
      }
      // Rising brake smoke plumes rolling past the bottom of the side windows as the train slows & halts!
      if (ev.f >= ev.brakeAt + 50) {
        const sm = Math.min(1, (ev.f - (ev.brakeAt + 50)) / 70);
        for (let k = 0; k < 7; k++) {
          const drift = ((ev.f * 1.6 + k * 270) % 1920);
          const lift = Math.sin(ev.f * 0.04 + k) * 14;
          this.drawMetroSignage(c, 2, x + drift, 295 - sm * 24 + lift, 220, 120, 0, 0.44 * sm);
        }
      }
    }

    const board = this.metroBoards.get(i), glass = this.metroGlass.get(i);
    if (glass) c.drawImage(glass, x, 190);
    // Restore metal sash bars, uprights and hanging grips in front of the moving image.
    const sill = i === 1 ? 237 : 222;
    for (const [wx,,ww] of sideWindows) if (ww > 80) {
      const left = Math.max(wx,0);
      c.drawImage(board, left,sill,ww,8, x+left,sill,ww,8);
    }
    if (i === 2) {
      for (const pole of [133,1140]) c.drawImage(board,pole,193,14,119,x+pole,193,14,119);
      c.drawImage(board,0,190,1920,9,x,190,1920,9);
    }
    for (const [wx, wy, ww, wh] of sideWindows) {
      if (x + wx + ww < seeLo || x + wx > seeHi) continue;
      const sheen = c.createLinearGradient(x + wx, wy, x + wx + ww, wy + wh);
      sheen.addColorStop(0, 'rgba(180,215,235,0.10)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
      sheen.addColorStop(1, 'rgba(10,18,28,0.18)');
      c.fillStyle = sheen;
      c.fillRect(x + wx, wy, ww, wh);
    }
    c.restore();

    // Front Driver Cab Windshield: 3D-perspective rushing tunnel arches, tracks & EMERGENCY STOP BARRICADE!
    const [fx, fy, fw, fh] = frontWindow;
    c.save();
    c.beginPath();
    c.roundRect(x + fx, fy, fw, fh, i === 1 ? 3 : 13);
    c.clip();
    // Retain the painted brick vault and console bezel, including the tunnel's depth.
    c.fillStyle = 'rgba(4,8,16,.38)';
    c.fillRect(x + fx, fy, fw, fh);
    const vpx = x + fx + fw * 0.54, vpy = fy + fh * 0.56;
    const signalX = i === 2 ? x + 1600 : vpx + 20, signalY = i === 2 ? 229 : vpy - 8;
    // Perspective tracks converging to vanishing point
    c.strokeStyle = 'rgba(120,160,188,0.45)';
    c.lineWidth = 2;
    for (const dx of [-fw * 0.28, fw * 0.28]) {
      c.beginPath(); c.moveTo(vpx, vpy); c.lineTo(vpx + dx, fy + fh + 10); c.stroke();
    }
    // Concentric rushing tunnel ribs + overhead lamps expanding outward from vanishing point
    for (let ring = 0; ring < 7; ring++) {
      const phase = ((travel * 0.055 + ring / 7) % 1);
      const z = phase * phase;
      const rw = 10 + z * fw * 0.95;
      const rh = 8 + z * fh * 0.95;
      c.strokeStyle = 'rgba(44,72,96,' + (0.2 + z * 0.65) + ')';
      c.lineWidth = 1.5 + z * 4;
      c.beginPath();
      c.ellipse(vpx, vpy, rw, rh, 0, Math.PI, Math.PI * 2);
      c.stroke();
      // Overhead rushing tunnel light
      const ly = vpy - rh * 0.88;
      c.fillStyle = ring % 2 ? 'rgba(170,235,255,' + (0.25 + z * 0.65) + ')' : 'rgba(255,190,95,' + (0.25 + z * 0.65) + ')';
      c.fillRect(vpx - (2 + z * 10), ly, 4 + z * 20, 2 + z * 4);
    }
    // v3.38.0 During Emergency Brake: Looming Steel Stop-Buffer Barricade & Blinding Red Signal rushing toward windshield!
    if (i === 2 && ev?.kind === 'stop' && !ev.swapped && ev.f >= ev.brakeAt) {
      const approach = STREET.clamp(1 - speedRatio, 0, 1);
      const scale = 0.22 + 0.78 * Math.pow(approach, 1.35);
      const bw = fw * 0.76 * scale, bh = 18 * scale;
      const by = vpy + 6 + 14 * scale;
      // Weathered steel rail stop-buffer crossbar with diagonal hazard stripes & dim tunnel shadow
      c.save();
      c.beginPath(); c.rect(vpx - bw / 2, by - bh / 2, bw, bh); c.clip();
      c.fillStyle = '#1b1f26';
      c.fillRect(vpx - bw / 2, by - bh / 2, bw, bh);
      c.fillStyle = 'rgba(218,158,42,0.78)';
      const step = Math.max(10, 18 * scale);
      for (let sx = -bw / 2 - bh; sx < bw / 2 + bh; sx += step) {
        c.beginPath();
        c.moveTo(vpx + sx, by - bh / 2); c.lineTo(vpx + sx + step * 0.48, by - bh / 2);
        c.lineTo(vpx + sx + step * 0.48 - bh * 0.6, by + bh / 2); c.lineTo(vpx + sx - bh * 0.6, by + bh / 2);
        c.closePath(); c.fill();
      }
      // Top steel bevel & dark grime vignette
      c.strokeStyle = 'rgba(140,152,168,0.45)'; c.lineWidth = 1.5;
      c.strokeRect(vpx - bw / 2, by - bh / 2, bw, bh);
      c.restore();
      // Blazing crimson stop-signal lamp looming huge on right side of windshield
      const rRad = 18 + 46 * scale;
      const sPulse = 0.72 + 0.28 * Math.sin(ev.f * 0.45);
      const sig = c.createRadialGradient(signalX, signalY, 2, signalX, signalY, rRad);
      sig.addColorStop(0, '#fff4e0');
      sig.addColorStop(0.28, 'rgba(255,55,40,' + sPulse + ')');
      sig.addColorStop(1, 'rgba(255,20,15,0)');
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = sig;
      c.fillRect(signalX - rRad, signalY - rRad, rRad * 2, rRad * 2);
      // Radial sparks streaking outward past front windshield while braking!
      if (ev.f < ev.stopAt) {
        for (let k = 0; k < 10; k++) {
          const ang = (k * 0.63 + ev.f * 0.19) % (Math.PI * 2);
          const r0 = 14 + ((ev.f * 9 + k * 23) % 75);
          c.strokeStyle = k % 2 ? '#fff4c4' : '#ff9832'; c.lineWidth = 2;
          c.beginPath();
          c.moveTo(vpx + Math.cos(ang) * r0, vpy + Math.sin(ang) * r0 * 0.6);
          c.lineTo(vpx + Math.cos(ang) * (r0 + 24), vpy + Math.sin(ang) * (r0 + 24) * 0.6);
          c.stroke();
        }
      }
      c.restore();
    } else {
      // Distant crimson signal beacon inside tunnel
      const pulse = 0.65 + 0.35 * Math.sin(s.tick * 0.14);
      const sig = c.createRadialGradient(signalX, signalY, 1, signalX, signalY, 16);
      sig.addColorStop(0, 'rgba(255,90,70,' + pulse + ')');
      sig.addColorStop(1, 'rgba(255,40,30,0)');
      c.fillStyle = sig;
      c.fillRect(signalX - 16, signalY - 16, 32, 32);
    }
    c.restore();
  },
  // v3.38.0 Draw a sprite from metro-signage.png (0:LED arrival board, 1:EXIT sign, 2:volumetric steam, 3:flying newspaper)
  drawMetroSignage(c, idx, x, y, w, h, rot = 0, alpha = 1) {
    const img = this.images.get('v3380-metro-signage'), box = this.metroSignage[idx];
    if (!img || !box) return false;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(Math.round(x), Math.round(y));
    if (rot) c.rotate(rot);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, box.x, box.y, box.w, box.h, -Math.round(w / 2), -Math.round(h / 2), Math.round(w), Math.round(h));
    c.restore();
    return true;
  },
  // v3.38.0 Full-width anime subway cinema cut-in banner (0:ARRIVAL, 1:EMERGENCY BRAKE, 2:DISEMBARK)
  drawMetroCutIn(c, stripIdx, kicker, title, sub, accent, progress) {
    if (StreetCinema.caption(c, StreetCinema.subway[stripIdx], kicker, title, sub, accent, progress)) return true;
    const img = this.images.get('v3380-metro-cutins');
    if (!img) return false;
    const st = Math.max(0, Math.min(2, stripIdx | 0));
    const stripH = Math.floor(img.height / 3);
    const easeIn = progress < 0.18 ? 1 - Math.pow(1 - progress / 0.18, 3) : 1;
    const easeOut = progress > 0.80 ? Math.pow((progress - 0.80) / 0.20, 2) : 0;
    const slideX = Math.round((1 - easeIn) * 480 - easeOut * 560);
    const alpha = Math.min(1, progress < 0.10 ? progress / 0.10 : 1 - easeOut);
    const bandY = 186, bandH = 192;

    c.save();
    c.fillStyle = 'rgba(4,6,14,' + (0.48 * alpha) + ')';
    c.fillRect(0, 0, W, 641);
    c.save();
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(0, bandY + 10); c.lineTo(W, bandY - 10);
    c.lineTo(W, bandY + bandH - 10); c.lineTo(0, bandY + bandH + 10);
    c.closePath();
    c.clip();
    c.drawImage(img, 0, st * stripH, img.width, stripH, slideX - 36, bandY - 12, W + 72, bandH + 24);
    const scrim = c.createLinearGradient(0, 0, 720, 0);
    scrim.addColorStop(0, 'rgba(6,8,16,0.90)');
    scrim.addColorStop(0.65, 'rgba(6,8,16,0.52)');
    scrim.addColorStop(1, 'rgba(6,8,16,0)');
    c.fillStyle = scrim;
    c.fillRect(0, bandY - 14, 740, bandH + 28);
    if (progress < 0.14) {
      c.fillStyle = 'rgba(255,255,255,' + ((1 - progress / 0.14) * 0.55) + ')';
      c.fillRect(0, bandY - 14, W, bandH + 28);
    }
    c.restore();
    c.globalAlpha = alpha;
    c.strokeStyle = accent || '#ffb84d'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, bandY + 10); c.lineTo(W, bandY - 10); c.stroke();
    c.beginPath(); c.moveTo(0, bandY + bandH + 10); c.lineTo(W, bandY + bandH - 10); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, bandY + 14); c.lineTo(W, bandY - 6); c.stroke();
    c.beginPath(); c.moveTo(0, bandY + bandH + 6); c.lineTo(W, bandY + bandH - 14); c.stroke();
    const tx = 64 - Math.round((1 - easeIn) * 150 + easeOut * 170);
    STREET.text(c, kicker, tx, bandY + 52, 16, accent || '#ffd080', 'left', '900', true);
    STREET.text(c, title, tx, bandY + 112, 46, '#ffffff', 'left', '900', true);
    if (sub) STREET.text(c, sub, tx + 2, bandY + 154, 20, '#ffe4b5', 'left', '800', true);
    c.restore();
    return true;
  },
  // v3.38.0 Hanging Illuminated Subway LED Arrival Displays & Trackside Warning Beacons on Area 0 Platform!
  // v3.50.0 The lead car is 1631 x 390 at game scale. Its two doors are metal leaves
  // with separate glazed cutouts. Move the leaves on the cabin side of the fixed jambs.
  // This keeps a boarded hero visible through both panes even on the last closing frame.
  drawMetroDoors(s, c, r) {
    const e = s.metroEvent, image = this.images.get('subway-train');
    if (!image || (!e.boarded && !r.open)) return;
    const [closed, open] = this.trainFrames;
    const cx = e.doorWorld + r.x - r.rest, top = r.y + 86, height = 207;
    const gap = Math.min(1, Math.max(0, r.open)) * 74;
    c.save();
    c.beginPath();
    c.roundRect(cx - 74, top, 148, height, [12, 12, 0, 0]);
    c.clip();
    c.drawImage(image, open.x, open.y, open.w, open.h, r.x, r.y, r.w, r.h);
    const glow = c.createLinearGradient(0, top, 0, top + height);
    glow.addColorStop(0, 'rgba(255,207,112,.24)');
    glow.addColorStop(.75, 'rgba(255,174,74,.04)');
    glow.addColorStop(1, 'rgba(255,222,143,.20)');
    c.fillStyle = glow;
    c.fillRect(cx - 74, top, 148, height);
    if (e.boarded) {
      c.save();
      c.translate(r.x - r.rest, 0);
      s.player.render(c);
      c.fillStyle = 'rgba(60,30,6,.18)';
      c.fillRect(e.doorWorld - 74, top, 148, height);
      c.restore();
    }
    if (gap < 74) for (const dir of [-1, 1]) {
      c.save();
      c.translate(gap * dir, 0);
      const pane = new Path2D();
      pane.roundRect(cx + (dir < 0 ? -58 : 19), top + 18, 39, 91, 7);
      const leaf = new Path2D(pane);
      leaf.rect(cx + (dir < 0 ? -76 : -.5), top - 1, 76.5, height + 2);
      c.save();
      c.clip(leaf, 'evenodd');
      c.drawImage(image, closed.x, closed.y, closed.w, closed.h, r.x, r.y, r.w, r.h);
      c.restore();
      c.clip(pane);
      c.globalAlpha = e.boarded ? .45 : 1;
      c.drawImage(image, closed.x, closed.y, closed.w, closed.h, r.x, r.y, r.w, r.h);
      c.restore();
    }
    c.restore();
  },
  drawMetroPlatformSignage(s, c, x) {
    const ev = s.metroEvent, arrival = ev?.kind === 'arrival' && !ev.swapped;
    const t = s.tick;
    let msg = 'LINE 09  //  DEADLINE EXPRESS  //  STAND CLEAR', col = '#ffbe48', alert = false;
    if (arrival) {
      if (ev.f < ev.stopAt) { msg = 'APPROACHING   /   列車接近'; col = '#ff5a3c'; alert = true; }
      else if (ev.f < ev.openEnd) { msg = 'STAND BY   /   乗車待機'; }
      else if (ev.f < ev.closeAt) { msg = 'BOARD NOW   /   乗車開始'; col = '#52ff9a'; }
      else if (ev.f < ev.departAt) { msg = 'CLOSING   /   扉が閉まります'; col = '#ff5a3c'; alert = true; }
      else { msg = 'DEPARTING   /   発車します'; col = '#ff5a3c'; alert = true; }
    }
    for (const bx of [x + 870, x + 1460]) {
      if (bx + 200 < s.camera || bx - 200 > s.camera + W) continue;
      // Painted hanging steel LED housing (Cell 0)
      this.drawMetroSignage(c, 0, bx, 84, 300, 152, 0, 1);
      // Scrolling glowing LED matrix text vertically centered inside the recessed dark glass screen
      c.save();
      c.beginPath(); c.rect(bx - 122, 90, 244, 46); c.clip();
      c.font = '900 15px Consolas, "Courier New", monospace';
      c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 7;
      // The old fixed 520px crawl left a blank display during much of the short boarding window.
      if (arrival) {
        c.textAlign = 'center'; c.fillText(msg, bx, 118, 240);
      } else {
        c.textAlign = 'left';
        const stride = c.measureText(msg).width + 38;
        const start = bx - 122 - (t * 1.4) % stride;
        c.fillText(msg, start, 118); c.fillText(msg, start + stride, 118);
      }
      c.restore();
      // Alternating flashing caged warning strobes on left & right shoulders during arrival/departure!
      if (alert) {
        const side = Math.floor(t / 7) % 2;
        const sx = bx + (side ? 114 : -114), sy = 62;
        c.save(); c.globalCompositeOperation = 'lighter';
        const rg = c.createRadialGradient(sx, sy, 3, sx, sy, 52);
        rg.addColorStop(0, '#fff4cc'); rg.addColorStop(0.35, 'rgba(255,70,40,0.85)'); rg.addColorStop(1, 'rgba(255,40,20,0)');
        c.fillStyle = rg; c.beginPath(); c.arc(sx, sy, 52, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }
    // Pulsing trackside amber/crimson approach beacons along y = 438 (strictly < 446 so floor stays untouched!)
    if (arrival && ev.f < ev.stopAt) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 10; k++) {
        const px = x + 320 + k * 155;
        const wave = 0.5 + 0.5 * Math.sin(t * 0.36 - k * 0.7);
        const bg = c.createRadialGradient(px, 438, 1, px, 438, 18);
        bg.addColorStop(0, 'rgba(255,210,110,' + (0.75 * wave) + ')');
        bg.addColorStop(0.5, 'rgba(255,65,35,' + (0.45 * wave) + ')');
        bg.addColorStop(1, 'rgba(255,40,20,0)');
        c.fillStyle = bg; c.fillRect(px - 18, 420, 36, 24);
      }
      c.restore();
    }
  },
  // v3.38.0 Live Cab Interior Spectacle (Area 2): Rotating red siren, console arcs, fluorescent buzz & OPENING EXIT DOOR!
  drawMetroCabEffects(s, c, x) {
    const ev = s.metroEvent, isStop = ev?.kind === 'stop' && !ev.swapped;
    if (!isStop) return;
    const f = ev.f, braking = f >= ev.brakeAt && f < ev.stopAt;

    // 1. Flickering ceiling fluorescent light glow during braking!
    if (braking && f % 6 < 3) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const lx of [360, 950]) {
        const fg = c.createRadialGradient(x + lx, 105, 4, x + lx, 105, 110);
        fg.addColorStop(0, 'rgba(255,244,210,0.34)'); fg.addColorStop(1, 'rgba(255,210,150,0)');
        c.fillStyle = fg; c.fillRect(x + lx - 110, 45, 220, 140);
      }
      c.restore();
    }

    // 2. Rotating Red Caged Emergency Siren Beacon sweeping volumetric crimson beams across the cab!
    const bx = x + 1510, by = 148;
    const sweep = Math.sin(f * 0.24);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const dir of [-1, 1]) {
      const ang = (dir > 0 ? 0.55 : -0.55) + sweep * 0.65;
      c.save(); c.translate(bx, by); c.rotate(ang);
      const beam = c.createLinearGradient(0, 0, 0, 440);
      beam.addColorStop(0, 'rgba(255,48,36,0.46)');
      beam.addColorStop(0.55, 'rgba(255,32,24,0.18)');
      beam.addColorStop(1, 'rgba(255,20,15,0)');
      c.fillStyle = beam;
      c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineTo(130, 440); c.lineTo(-130, 440); c.closePath(); c.fill();
      c.restore();
    }
    const orb = c.createRadialGradient(bx, by, 3, bx, by, 68);
    orb.addColorStop(0, '#fff2e0'); orb.addColorStop(0.35, 'rgba(255,48,36,0.92)'); orb.addColorStop(1, 'rgba(255,25,20,0)');
    c.fillStyle = orb; c.beginPath(); c.arc(bx, by, 68, 0, Math.PI * 2); c.fill();

    // 3. Driver Console Short-Circuit Electric Arcs & Smoke during emergency braking!
    if (braking && f % 5 < 3) {
      const cx = x + 1555 + ((f * 19) % 70) - 35, cy = 312;
      c.strokeStyle = '#92f0ff'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(cx, cy);
      for (let k = 1; k <= 4; k++) c.lineTo(cx + Math.sin(f * 3.1 + k * 7) * 28, cy - k * 14);
      c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.2; c.stroke();
      const sparkGlow = c.createRadialGradient(cx, cy, 2, cx, cy, 38);
      sparkGlow.addColorStop(0, 'rgba(210,252,255,0.85)'); sparkGlow.addColorStop(1, 'rgba(80,200,255,0)');
      c.fillStyle = sparkGlow; c.beginPath(); c.arc(cx, cy, 38, 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // 4. Slide the painted panel behind the fixed jambs, below the illuminated sign.
    const exitOpenStart = ev.stopAt + 12;
    const u = STREET.clamp((f - exitOpenStart) / 22, 0, 1);
    const openT = u*u*(3-2*u);
    const ex = x + 1834;
    this.drawMetroSignage(c, 1, ex, 169, 94, 31, 0, 0.86 + 0.14 * Math.sin(f * 0.25));
    if (openT > 0.01) {
      const dw = 126 * openT;
      c.save();
      c.translate(x + 1770, 190);
      c.beginPath(); c.roundRect(0, 0, 126, 244, [9,9,0,0]); c.clip();
      const tunnel = this.metroBoards.get(3), cab = this.metroBoards.get(2);
      if (tunnel) c.drawImage(tunnel, 215, 156, 142, 278, 0, 0, 126, 244);
      const inset = c.createLinearGradient(0, 0, 0, 244);
      inset.addColorStop(0,'rgba(8,10,14,.8)');
      inset.addColorStop(.14,'rgba(255,143,58,.10)');
      inset.addColorStop(.94,'rgba(255,178,80,.22)');
      inset.addColorStop(1,'rgba(8,10,14,.62)');
      c.fillStyle = inset; c.fillRect(0, 0, 126, 244);
      const shadow = c.createLinearGradient(0, 0, dw, 0);
      shadow.addColorStop(0,'rgba(8,10,14,.85)');
      shadow.addColorStop(.12,'rgba(8,10,14,0)');
      shadow.addColorStop(.8,'rgba(8,10,14,0)');
      shadow.addColorStop(1,'rgba(8,10,14,.8)');
      c.fillStyle = shadow; c.fillRect(0, 0, dw, 244);
      c.drawImage(cab, 1770, 190, 126, 244, dw, 0, 126, 244);
      c.fillStyle = '#1c161b'; c.fillRect(dw-3, 0, 3, 244);
      c.restore();
      // Volumetric golden-red tunnel light shaft spilling diagonally across the smoky dark cab floor!
      c.save(); c.globalCompositeOperation = 'lighter';
      const shaft = c.createLinearGradient(x + 1885, 240, x + 1480, 560);
      shaft.addColorStop(0, 'rgba(255,182,88,' + (0.36 * openT) + ')');
      shaft.addColorStop(0.55, 'rgba(255,105,45,' + (0.15 * openT) + ')');
      shaft.addColorStop(1, 'rgba(255,80,30,0)');
      c.fillStyle = shaft;
      c.beginPath();
      c.moveTo(x + 1770, 434); c.lineTo(x + 1770 + dw, 434);
      c.lineTo(x + 1690 + dw, 625); c.lineTo(x + 1450, 625);
      c.closePath(); c.fill();
      c.restore();
      // Pneumatic steam puff venting from the unlocked emergency door latch!
      const puffAge = f - exitOpenStart;
      if (puffAge < 48) {
        const pa = Math.sin((puffAge / 48) * Math.PI);
        this.drawMetroSignage(c, 2, x + 1775 - puffAge * 2.2, 340 - puffAge * 0.9, 140 + puffAge * 2.5, 92 + puffAge * 1.4, 0, pa * 0.72);
      }
    }
  },
  // v3.38.0 Area 3 (DISUSED TUNNEL / tracks.png): Park the actual halted, smoking, open-door DEADLINE EXPRESS train right on the rails!
  drawMetroParkedTrain(s, c, x) {
    const img = this.images.get('v3380-train-midcar'), box = this.metroMidFrames[1];
    if (!img || !box) return;
    const h = 342, w = Math.round(box.w / box.h * h);
    // Position so the wide-open illuminated center doorway aligns right at x + 220 (where hero disembarks!)
    const tx = x + 220 - Math.round(w * 0.516), ty = 440 - Math.round(h * 0.785);
    if (tx + w < s.camera - 120 || tx > s.camera + W + 120) return;
    c.save();
    // Clip cleanly above y = 446 so the foreground wet concrete walkway stays in front of the tracks!
    c.beginPath(); c.rect(s.camera, 0, W, 446); c.clip();
    // Dim dusty headlight glow piercing into the dark brick tunnel to the left
    c.save(); c.globalCompositeOperation = 'lighter';
    const hl = c.createRadialGradient(tx + 30, ty + h * 0.64, 4, tx + 30, ty + h * 0.64, 150);
    hl.addColorStop(0, 'rgba(255,228,155,0.58)'); hl.addColorStop(1, 'rgba(255,190,100,0)');
    c.fillStyle = hl; c.fillRect(tx - 120, ty + h * 0.64 - 150, 300, 300);
    c.restore();

    // Draw the halted, wide-open-doorway subway car right on the tracks!
    c.drawImage(img, box.x, box.y, box.w, box.h, tx, ty, w, h);

    // Warm golden cabin light pouring down onto the doorway & tracks + pulsing red emergency hazard beacons!
    const t = s.tick, blink = 0.5 + 0.5 * Math.sin(t * 0.22);
    c.save(); c.globalCompositeOperation = 'lighter';
    const spill = c.createLinearGradient(x + 220, ty + 70, x + 220, 446);
    spill.addColorStop(0, 'rgba(255,215,125,0.34)');
    spill.addColorStop(1, 'rgba(255,180,80,0.08)');
    c.fillStyle = spill;
    c.beginPath(); c.moveTo(x + 170, ty + 75); c.lineTo(x + 270, ty + 75); c.lineTo(x + 315, 446); c.lineTo(x + 125, 446); c.closePath(); c.fill();
    for (const bx of [tx + w * 0.505, tx + w * 0.945]) {
      const rg = c.createRadialGradient(bx, ty + 48, 2, bx, ty + 48, 42);
      rg.addColorStop(0, 'rgba(255,235,215,' + (0.9 * blink) + ')');
      rg.addColorStop(0.35, 'rgba(255,48,36,' + (0.78 * blink) + ')');
      rg.addColorStop(1, 'rgba(255,25,20,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(bx, ty + 48, 42, 0, Math.PI * 2); c.fill();
    }
    // Residual glowing brake-pad embers & rising sparks from the overheated bogies!
    for (let k = 0; k < 10; k++) {
      const age = (t * 1.4 + k * 23) % 72;
      const sx = x + 60 + ((k * 107) % 680) + Math.sin(age * 0.1 + k) * 14;
      const sy = 438 - age * 1.65;
      c.fillStyle = k % 2 ? 'rgba(255,215,115,' + ((1 - age / 72) * 0.78) + ')' : 'rgba(255,105,40,' + ((1 - age / 72) * 0.65) + ')';
      c.beginPath(); c.arc(sx, sy, 1.8 + (k % 2), 0, Math.PI * 2); c.fill();
    }
    c.restore();

    // Lush drifting white-gray brake smoke plumes rising steadily from under the halted train!
    for (let k = 0; k < 6; k++) {
      const age = (t * 0.9 + k * 36) % 140;
      const u = age / 140;
      const sx = x + 40 + k * 128 + u * 44;
      const sy = 434 - u * 115;
      const a = Math.sin(u * Math.PI) * 0.56;
      this.drawMetroSignage(c, 2, sx, sy, 130 + u * 110, 74 + u * 56, 0, a);
    }
    c.restore();
  },
  // These groups stand in the gaps between the actual arches and pennants. The last value marks
  // the sight lines crossed by a flame jet on the transformed painting. Keep that fire in front.
  arenaRows: [
    [153, [[603,135,1], [744,142], [903,131], [1120,142,1]]],
    [247, [[171,170,1], [540,170,1], [742,164,1], [914,148], [1091,154,1], [1249,145,1], [1512,192,1]]],
    [342, [[-18,209,1], [201,203], [414,194,1], [992,197,1], [1200,191], [1752,207,1]]]
  ],
  drawMetroCrowd(s,c,x,p2) {
    const image = this.images.get('arena-crowd');
    if (!image) return;
    const poses = [0,3,1,2,1,3];
    c.save();
    for (const [base, groups] of this.arenaRows) for (const [offset,width,fire] of groups) {
      if (x+offset+width < s.camera || x+offset > s.camera+W) continue;
      const opacity = .79 * (fire ? 1-p2 : 1-p2*.37);
      if (opacity <= .01) continue;
      const h = Math.round(width*328/768);
      const step = Math.floor((s.tick + offset + 80)/(9 + (offset & 3)));
      const frame = poses[step % poses.length];
      c.globalAlpha = opacity;
      c.drawImage(image,frame%2*768,Math.floor(frame/2)*512+88,768,328,x+offset,base-h,width,h);
    }
    c.restore();
  },
  drawMetroStreet(s,c) {
    if(!this.metroBoards.size)return false;
    const p2 = s.area===4 ? (s.bossPhaseBlend||0) : 0;
    c.save();c.fillStyle='#080d14';c.fillRect(0,0,W,H);
    // Shake already moves the entire scene. Offsetting the board separately detached the floor
    // from shoes and left a one-pixel strip of clear colour at the top of both carriage rooms.
    c.translate(-Math.round(s.camera),0);
    for(const i of [s.area]){const x=s.areaData().left,board=this.metroBoards.get(i);if(!board)continue;
      c.save();c.beginPath();c.rect(Math.round(s.camera),0,W,641);c.clip();c.drawImage(board,x,0);
      if(i===0) this.drawMetroPlatformSignage(s, c, x);
      if(i===1||i===2) this.drawMetroWindowScenery(s, c, x, i);
      if(i===2) this.drawMetroCabEffects(s, c, x);
      if(i===3) this.drawMetroParkedTrain(s, c, x);
      const p2Board = i===4 ? this.bossP2Boards.get(3) : null;
      if(p2Board && p2>0.01){
        c.save(); c.globalAlpha = Math.min(1, p2);
        c.drawImage(p2Board, x, 0);
        c.restore();
      }
      if (i===4) this.drawMetroCrowd(s,c,x,p2);
      c.restore();
    }c.restore();
    if(p2>0.05) this.drawPhase2Atmosphere(s, c, p2);
    return true;
  },
  drawStreet(street, c) {
    if(street.stageIndex===5)return this.drawPrisonStreet(street,c);
    if(street.stageIndex===3)return this.drawMetroStreet(street,c);
    if(street.stageIndex===2)return this.drawResortStreet(street,c);
    const boards = street.stageIndex === 1 ? this.factoryBoards : this.boards;
    if (boards.size !== 5) return false;
    const p2 = street.area === 4 ? (street.bossPhaseBlend || 0) : 0;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#101924'; c.fillRect(0, 0, W, H);
    c.translate(-Math.round(street.camera), 0);
    for (let i = 0; i < 5; i++) {
      const x = i * 1240 - 96;
      if (x > street.camera + W || x + this.boardWidth < street.camera) continue;
      c.drawImage(boards.get(i), x, 0);
      if (i === 4 && p2 > 0.01) {
        const p2Board = this.bossP2Boards.get(street.stageIndex);
        if (p2Board) {
          c.save(); c.globalAlpha = Math.min(1, p2);
          c.drawImage(p2Board, x, 0);
          c.restore();
        }
      }
    }
    // Subtle moving reflections/steam/rain sit over painted detail without obscuring the lane warnings.
    const t = street.tick;
    for (let n = 0; n < 20; n++) {
      const x = 120 + n * 311;
      if (x < street.camera - 130 || x > street.camera + W + 130) continue;
      c.globalAlpha = .035 + .015 * Math.sin(t * .045 + n);
      c.fillStyle = n % 2 ? '#eb9f7d' : '#6fe1e5';
      for (let j = 0; j < 4; j++) c.fillRect(x + Math.sin(t * .028 + j) * 5, 488 + (n % 3) * 38 + j * 4, 24 + j * 16, 1);
    }
    for (const x of [710, 1820, 3010, 4450, 5610]) {
      if (x < street.camera - 80 || x > street.camera + W + 80) continue;
      for (let i = 0; i < 5; i++) {
        const age = (t + i * 29) % 145;
        c.globalAlpha = .035 * Math.sin(age / 145 * Math.PI);
        c.fillStyle = '#b9d3d5'; c.beginPath();
        c.ellipse(x + Math.sin(age * .035 + i) * 16, 438 - age * .62, 13 + age * .11, 9 + age * .07, 0, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
    c.save();
    if (street.stageIndex === 1) {
      // A late phase change used to multiply the entire elapsed stage time by a new speed,
      // teleporting every ember on every frame of the transformation. Keep the slow embers on
      // their existing paths and fade in a second, faster updraft as the furnace opens.
      const count = p2 > 0 ? 95 : 48;
      for (let i = 0; i < count; i++) {
        const fast = i >= 48;
        if (i === 48) c.globalAlpha *= p2;
        const x = (i * 173 + Math.sin(t * .04 + i) * 34 + t * (fast ? .55 : .25)) % W;
        const y = 641 - ((i * 97 + t * ((fast ? 2.5 : 1.1) + (i % 3) * .45)) % 641);
        const r = (1.1 + (i % 3) * .65) * (1 + p2 * 0.45);
        c.fillStyle = i % 3 === 0 ? 'rgba(255,224,122,.72)' : 'rgba(255,112,42,.52)';
        c.beginPath(); c.arc((x + W) % W, y, r, 0, Math.PI * 2); c.fill();
      }
    } else {
      c.strokeStyle = p2 > 0.3 ? 'rgba(255,170,130,.22)' : 'rgba(176,207,223,.17)'; c.lineWidth = 1;
      for (let i = 0; i < 62; i++) {
        const x = (i * 173 + t * 2) % W, y = (i * 91 + t * 8) % 641;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 14); c.stroke();
      }
    }
    c.restore();
    if (p2 > 0.05) this.drawPhase2Atmosphere(street, c, p2);
    return true;
  },

  // v3.37.0 Live animated Phase-2 atmospheric drama layer (searchlights, embers, storm lightning, pyro sparks)
  drawPhase2Atmosphere(street, c, blend) {
    const t = street.tick, st = street.stageIndex;
    c.save();
    c.beginPath(); c.rect(0, 0, W, 641); c.clip();
    if (st === 0) {
      // Stage 1: Sweeping crimson lockdown searchlights + rising molten embers + red alert pulse
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const sx = i === 0 ? 190 : 1090;
        const ang = (i === 0 ? 0.55 : -0.55) + Math.sin(t * 0.035 + i * 2.1) * 0.42;
        c.save(); c.translate(sx, 28); c.rotate(ang);
        const g = c.createLinearGradient(0, 0, 0, 560);
        g.addColorStop(0, 'rgba(255,65,45,' + (0.28 * blend) + ')');
        g.addColorStop(1, 'rgba(255,35,20,0)');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(-18, 0); c.lineTo(18, 0); c.lineTo(155, 560); c.lineTo(-155, 560); c.closePath(); c.fill();
        c.restore();
      }
      for (let i = 0; i < 55; i++) {
        const x = ((i * 197 + t * 1.1 + Math.sin(t * 0.04 + i) * 32) % W + W) % W;
        const y = 640 - ((i * 83 + t * (1.8 + (i % 3) * 0.6)) % 640);
        c.fillStyle = i % 2 ? 'rgba(255,210,110,' + (0.65 * blend) + ')' : 'rgba(255,80,35,' + (0.55 * blend) + ')';
        c.beginPath(); c.arc(x, y, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2); c.fill();
      }
    } else if (st === 1) {
      // Stage 2: Pulsing furnace meltdown orange glow + white-hot core shimmer
      c.globalCompositeOperation = 'lighter';
      const pulse = (0.12 + 0.07 * Math.sin(t * 0.11)) * blend;
      const g = c.createRadialGradient(W / 2, 340, 40, W / 2, 340, 560);
      g.addColorStop(0, 'rgba(255,190,70,' + (pulse * 1.4) + ')');
      g.addColorStop(0.55, 'rgba(255,70,15,' + pulse + ')');
      g.addColorStop(1, 'rgba(255,20,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, 641);
    } else if (st === 2) {
      // Stage 3: Crimson Typhoon wind-whipped storm rain + periodic turquoise sky lightning + glowing petals
      c.strokeStyle = 'rgba(175,245,255,' + (0.26 * blend) + ')'; c.lineWidth = 1.4;
      for (let i = 0; i < 85; i++) {
        const x = ((i * 151 - t * 9.5) % W + W) % W;
        const y = (i * 89 + t * 15) % 641;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 24); c.stroke();
      }
      // Periodic storm sky lightning flash
      const boltPhase = t % 135;
      if (boltPhase < 7) {
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = 'rgba(130,245,255,' + (0.24 * (1 - boltPhase / 7) * blend) + ')';
        c.fillRect(0, 0, W, 440);
        const bx = 760 + ((Math.floor(t / 135) * 193) % 420);
        c.strokeStyle = 'rgba(220,255,255,' + (0.9 * (1 - boltPhase / 7) * blend) + ')';
        c.lineWidth = 3.5; c.beginPath(); c.moveTo(bx, 0);
        for (let k = 1; k <= 6; k++) c.lineTo(bx + Math.sin(k * 7.3 + t) * 28, k * 58);
        c.stroke();
      }
      for (let i = 0; i < 24; i++) {
        const x = ((i * 211 - t * 4.5) % W + W) % W;
        const y = (i * 97 + Math.sin(t * 0.06 + i) * 35 + t * 1.4) % 641;
        c.fillStyle = i % 2 ? 'rgba(255,120,175,' + (0.72 * blend) + ')' : 'rgba(90,240,255,' + (0.68 * blend) + ')';
        c.beginPath(); c.ellipse(x, y, 5, 2.5, t * 0.08 + i, 0, Math.PI * 2); c.fill();
      }
    } else if (st === 3) {
      // Stage 4: Iron Pit sweeping golden-crimson stadium beams + cascading pyro sparks
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const sx = 240 + i * 400;
        const ang = Math.sin(t * 0.045 + i * 1.9) * 0.36;
        c.save(); c.translate(sx, 0); c.rotate(ang);
        const g = c.createLinearGradient(0, 0, 0, 620);
        g.addColorStop(0, i === 1 ? 'rgba(255,215,100,' + (0.24 * blend) + ')' : 'rgba(255,85,40,' + (0.22 * blend) + ')');
        g.addColorStop(1, 'rgba(255,150,40,0)');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(-24, 0); c.lineTo(24, 0); c.lineTo(140, 620); c.lineTo(-140, 620); c.closePath(); c.fill();
        c.restore();
      }
      for (let i = 0; i < 48; i++) {
        const x = ((i * 181 + Math.sin(t * 0.05 + i) * 24) % W + W) % W;
        const y = 640 - ((i * 113 + t * (2.1 + (i % 3) * 0.5)) % 640);
        c.fillStyle = i % 3 === 0 ? 'rgba(255,245,165,' + (0.75 * blend) + ')' : 'rgba(255,125,45,' + (0.62 * blend) + ')';
        c.beginPath(); c.arc(x, y, 1.5 + (i % 3) * 0.7, 0, Math.PI * 2); c.fill();
      }
    }
    c.restore();
  },

  // v3.37.0 Draw painted cel-shaded boss VFX sprite from boss-fx-atlas.png (0:magma meteor, 1:iron mortar,
  // 2:tsunami wave, 3:shogun crescent wave, 4:bio-acid meteor, 5:glowing lava crater)
  // v3.38.1 [BOSS-297] The crater of stage 5 in acid green: cell 5 of the effect sheet, recoloured once.
  acidCrater() {
    if (this.acidCraterArt) return this.acidCraterArt;
    const img = this.images.get('v3370-boss-fx'), box = this.bossFx3370[5];
    if (!img || !box) return null;
    const cv = document.createElement('canvas'); cv.width = box.w; cv.height = box.h;
    const g = cv.getContext('2d'); g.filter = 'hue-rotate(78deg) saturate(1.15)'; g.drawImage(img, box.x, box.y, box.w, box.h, 0, 0, box.w, box.h);
    return this.acidCraterArt = cv;
  },
  drawBossFx(c, idx, x, y, w, h, flipX = false, rot = 0, alpha = 1) {
    const img = this.images.get('v3370-boss-fx'), box = this.bossFx3370[idx];
    if (!img || !box) return false;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(Math.round(x), Math.round(y));
    if (rot) c.rotate(rot);
    if (flipX) c.scale(-1, 1);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, box.x, box.y, box.w, box.h, -Math.round(w / 2), -Math.round(h / 2), Math.round(w), Math.round(h));
    c.restore();
    return true;
  },

  // v3.41.0 Stage 6: BLACKGATE PENITENTIARY — 7 distinct panoramic prison environments + Phase-2 Storm Lockdown!
  drawPrisonStreet(street, c) {
    if (this.prisonBoards.size < 7) return false;
    const t = street.tick, cam = Math.round(street.camera);
    const areas = street.stage.areas;
    const p2 = street.area === areas.length - 1 ? STREET.clamp(street.bossPhaseBlend || 0, 0, 1) : 0;
    c.save();
    c.imageSmoothingEnabled = true;
    c.fillStyle = '#0a0f16'; c.fillRect(0, 0, W, H);
    // Each opaque painting owns a fixed interval of world space. The middle 2480 px are playable;
    // the 96 px bleed at either end continues the neighbour's floor and steel expansion joint.
    for (let area = 0; area < areas.length; area++) {
      const room = areas[area], board = this.prisonBoards.get(area);
      const roomWidth = room.right - room.left, bleed = (board.width - roomWidth) / 2;
      const origin = room.left - bleed;
      const x0 = Math.max(0, (area === 0 ? origin : room.left) - cam);
      const x1 = Math.min(W, (area === areas.length - 1 ? room.right + bleed : room.right) - cam);
      if (x1 <= x0) continue;
      const sx = cam + x0 - origin, width = x1 - x0;
      c.drawImage(board, sx, 0, width, board.height, x0, 0, width, this.floorBottom);
      if (area === areas.length - 1 && p2 && this.prisonP2Board) {
        c.save(); c.globalAlpha = p2;
        c.drawImage(this.prisonP2Board, sx, 0, width, board.height, x0, 0, width, this.floorBottom);
        c.restore();
      }
      const localLeft = room.left - cam;
      c.save();
      c.beginPath(); c.rect(x0, 0, x1 - x0, 641); c.clip();
      const props = this.drawPrisonAmbient(c, area, origin, cam, t, p2); // v3.47.0 [STAGE6-377]
      if (area === 0 || area === 4) {
        // Stormy outdoor causeway & rain-soaked exercise yard: sweeping white searchlights + freezing downpour!
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 2; i++) {
          const sx = localLeft + roomWidth * (i === 0 ? 0.18 : 0.82);
          const ang = (i === 0 ? 0.42 : -0.42) + Math.sin(t * 0.024 + i * 2.4) * 0.38;
          c.save(); c.translate(sx, 22); c.rotate(ang);
          const g = c.createLinearGradient(0, 0, 0, 560);
          g.addColorStop(0, 'rgba(205,235,255,0.22)'); g.addColorStop(1, 'rgba(160,210,245,0)');
          c.fillStyle = g;
          c.beginPath(); c.moveTo(-16, 0); c.lineTo(16, 0); c.lineTo(140, 560); c.lineTo(-140, 560); c.closePath(); c.fill();
          c.restore();
        }
        c.restore();
        c.strokeStyle = 'rgba(180,215,235,0.24)'; c.lineWidth = 1.1;
        for (let i = 0; i < 88; i++) {
          const rx = (((i * 157 + t * 3.2 + localLeft) % (W + 80) + W + 80) % (W + 80)) - 40;
          const ry = (i * 83 + t * 11.5) % 641;
          c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 18); c.stroke();
        }
      } else if (area === 1) {
        // Iron Cellblock D: flickering sickly fluorescent lamp pulse + dripping condensation
        if ((t % 97) < 4 || (t % 143) < 2) {
          c.fillStyle = 'rgba(180,220,120,0.06)'; c.fillRect(0, 0, W, 641);
        }
        c.fillStyle = 'rgba(150,200,210,0.28)';
        for (let i = 0; i < 16; i++) {
          const dx = ((i * 211 + 80 + localLeft) % W + W) % W, dy = ((t * 5.5 + i * 57) % 340) + 120;
          c.fillRect(dx, dy, 1.5, 9);
        }
      } else if (area === 2) {
        // Mess Hall Riot: rotating red riot alarm strobes + venting kitchen steam!
        const pulse = 0.08 + 0.09 * Math.max(0, Math.sin(t * 0.14));
        c.fillStyle = 'rgba(255,36,24,' + pulse + ')'; c.fillRect(0, 0, W, 641);
        if (!props) for (let i = 0; i < 8; i++) {
          const age = (t + i * 24) % 160;
          const sx = localLeft + (0.16 + (i % 4) * 0.22) * roomWidth + Math.sin(age * 0.04 + i) * 24;
          const sy = 360 - age * 0.85;
          c.fillStyle = 'rgba(210,225,235,' + (0.07 * Math.sin(age / 160 * Math.PI)) + ')';
          c.beginPath(); c.arc(sx, sy, 22 + age * 0.22, 0, Math.PI * 2); c.fill();
        }
      } else if (area === 3) {
        // Maximum Solitary (Mid-Boss Arena): crimson dungeon floor mist & ominous twin aura static
        const g = c.createLinearGradient(0, 440, 0, 641);
        g.addColorStop(0, 'rgba(255,35,60,0)'); g.addColorStop(1, 'rgba(190,20,55,' + (0.14 + 0.05 * Math.sin(t * 0.09)) + ')');
        c.fillStyle = g; c.fillRect(0, 440, W, 201);
      } else if (area === 5) {
        // Automaton Foundry: overhead robot welding spark showers + scanning crimson laser
        c.fillStyle = 'rgba(255,215,110,0.75)';
        if (!props) for (let i = 0; i < 24; i++) {
          const age = (t * 2 + i * 17) % 70;
          const bx = localLeft + roomWidth * (i % 2 === 0 ? 0.23 : 0.76);
          const sx = bx + Math.sin(i * 3.1) * age * 1.4;
          const sy = 180 + age * age * 0.07;
          c.globalAlpha = Math.max(0, 1 - age / 70);
          c.fillRect(sx, sy, 2.5, 2.5);
        }
        c.globalAlpha = 1;
      } else if (area === 6) {
        // Warden's Sanctum: ocean storm lightning flashes + Phase-2 scarlet lockdown overload!
        if ((t % 179) < 3 || (p2 > 0.3 && (t % 71) < 3)) {
          c.fillStyle = p2 > 0.3 ? 'rgba(255,95,120,0.22)' : 'rgba(185,220,255,0.18)';
          c.fillRect(0, 0, W, 641);
        }
        if (p2 > 0.05) {
          c.save(); c.globalCompositeOperation = 'lighter';
          const siren = (0.10 + 0.08 * Math.sin(t * 0.19)) * p2;
          c.fillStyle = 'rgba(255,30,45,' + siren + ')'; c.fillRect(0, 0, W, 641);
          for (let i = 0; i < 55; i++) {
            const ex = ((i * 181 + t * 1.6 + Math.sin(t * 0.05 + i) * 28) % W + W) % W;
            const ey = 640 - ((i * 79 + t * (2.1 + (i % 3) * 0.6)) % 640);
            c.fillStyle = i % 2 ? 'rgba(255,210,105,' + (0.65 * p2) + ')' : 'rgba(255,65,45,' + (0.58 * p2) + ')';
            c.beginPath(); c.arc(ex, ey, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2); c.fill();
          }
          c.restore();
        }
      }
      c.restore();
    }
    c.restore();
    return true;
  },

  // v3.41.1 [STAGE6-323] Colour variants are painted once and kept, instead of filtering every frame. Only the parts
  // named by `pick` change: the heavy robot's plating turns blue while the cyan discharge of its hit cell stays cyan
  // (the whole-cell hue-rotate used to turn it peach), and the three inmates get different jumpsuits.
  prisonVariants: new Map(),
  prisonVariantSpec: {
    heavybot:   { filter: 'hue-rotate(190deg) saturate(1.12)', pick: (r, g, b) => !(g > r + 36 && b > r + 36) },
    gunbot:     { filter: 'hue-rotate(-14deg) saturate(1.18)', pick: (r, g, b) => !(g > r + 36 && b > r + 36) },
    shanker:    { filter: 'saturate(0.2) brightness(1.1)', pick: (r, g, b) => r > 120 && g > 40 && g < r * 0.72 && b < g * 0.7 },
    chainbrute: { filter: 'hue-rotate(-24deg) saturate(1.05) brightness(0.74)', pick: (r, g, b) => r > 120 && g > 40 && g < r * 0.72 && b < g * 0.7 }
  },
  prisonVariant(kind, sheet, tag = '') {
    const spec = this.prisonVariantSpec[kind];
    if (!spec || !sheet) return sheet;
    const slot = kind + tag; // v3.42.0 one painted copy per kind and per sheet (base, down, walk, melee)
    if (this.prisonVariants.has(slot)) return this.prisonVariants.get(slot) || sheet;
    let out = null;
    try {
      const w = sheet.width, h = sheet.height;
      const base = document.createElement('canvas'); base.width = w; base.height = h;
      const bc = base.getContext('2d', { willReadFrequently: true }); bc.drawImage(sheet, 0, 0);
      const tint = document.createElement('canvas'); tint.width = w; tint.height = h;
      const tc = tint.getContext('2d', { willReadFrequently: true }); tc.filter = spec.filter; tc.drawImage(sheet, 0, 0); tc.filter = 'none';
      const a = bc.getImageData(0, 0, w, h), b = tc.getImageData(0, 0, w, h), A = a.data, B = b.data;
      for (let i = 0; i < A.length; i += 4) {
        if (A[i + 3] && spec.pick(A[i], A[i + 1], A[i + 2])) { A[i] = B[i]; A[i + 1] = B[i + 1]; A[i + 2] = B[i + 2]; }
      }
      bc.putImageData(a, 0, 0);
      out = base;
    } catch (err) { out = null; }
    this.prisonVariants.set(slot, out);
    return out || sheet;
  },

  // v3.41.0 Dedicated high-detail 3x2 painted sprite renderer for Stage 6 BLACKGATE PENITENTIARY cast!
  // Distance from the pivot to the back of the figure in the recoil cell (cell 5), per sheet. Only used when the
  // painted knockdown sheet of v3.42.0 is missing.
  prisonLie: { guard: 86, inmate: 84, robot: 84, warden: 96, luka: 78, misha: 84 },
  // v3.42.0 [STAGE6-333] Length of one step in a walk sheet, in cell pixels (distance between the two feet in the
  // contact cells 0 and 3, measured on the delivered art). One cell of the six lasts a third of it on the floor.
  prisonStride: { guard: 181, inmate: 190, robot: 137, warden: 176, luka: 170, misha: 175, shanker: 189, chainbrute: 169, enforcer: 186, gunbot: 142, heavybot: 150 },
  // The warden of melee-warden.png is painted at about five sixths of his size in the other sheets.
  prisonMeleeScale: { warden: 1 }, // v3.45.0 [STAGE6-350] the sheet of prison-v3440 is at standing scale (was 1.2)
  // v3.44.0 [STAGE6-341] The knockdown sheets were painted smaller than the standing sheets, each by a different
  // amount (the inmate shrank by a fifth in the air). Draw-time factor per body, set by comparing head and torso
  // against the idle cell.
  // v3.45.0 [STAGE6-350] The six sheets redrawn in prison-v3440 are at standing scale, so every factor is 1 again.
  prisonDownScale: { guard: 1, inmate: 1, robot: 1, warden: 1, luka: 1, misha: 1, shanker: 1, chainbrute: 1 },
  // A lying body is drawn this many screen pixels below the sole line: seen from above it rests across its shadow,
  // not on the far edge of it.
  prisonLieDrop: 9,
  prisonSheetKey(role) {
    return role === 'blackgate_luka' ? 'luka' : role === 'blackgate_misha' ? 'misha' : role;
  },
  // v3.42.0 [STAGE6-332] The shanker and the chain brute have sheets of their own; without them they are recoloured
  // inmates as in v3.41.1.
  // v3.47.0 [STAGE6-375] So do the enforcer, the gunbot and the heavy robot (prison-v3470); without their sheets they
  // are the guard and the recoloured robot as before.
  prisonOwnBody: ['shanker', 'chainbrute', 'enforcer', 'gunbot', 'heavybot'],
  prisonBodyKey(a) {
    return this.prisonOwnBody.includes(a.kind) && this.prisonSheets.has(a.kind) ? a.kind : this.prisonSheetKey(a.prisonRole);
  },
  prisonScale(a, key) {
    if (a.twin && (key === 'luka' || key === 'misha')) return this.twinScale(a, 310);
    // Standardize screen height cleanly against heroes (~185-195 px standing) while keeping bruisers & Warden imposing!
    let scale = key === 'warden' ? 0.56 : 0.62;
    if (a.kind === 'enforcer' || a.kind === 'chainbrute' || a.kind === 'heavybot') scale *= 1.15;
    else if (a.kind === 'shanker') scale *= 0.94;
    if (a.midboss) scale = 0.56;
    return scale;
  },
  // Which sheet and which cell a Stage 6 actor shows. Returned for the renderer and for the tests.
  //  base  (3x2): 0 idle, 1-2 old stride, 3 windup / aim, 4 strike / fire, 5 hit recoil
  //  down  (3x1): 0 knocked into the air, 1 lying (head behind), 2 getting up          [STAGE6-331]
  //  melee (3x1): 0 windup, 1 hit, 2 recovery (robot punch, warden slam)              [STAGE6-331]
  //  walk  (3x2): six-cell cycle, contact - down - passing for each foot              [STAGE6-333]
  // v3.45.0 sheets of prison-v3440, all optional (without one the older picture is used):
  //  shoot-robot (3x1): 0 aim, 1 fire, 2 recover                                      [STAGE6-349]
  //  fire-warden (4x1): 0 fire A, 1 recoil, 2 fire B, 3 recoil                        [STAGE6-349]
  //  burn-*      (3x1): 0 blown away, 1 scorched on the floor, 2 burnt out            [STAGE6-351]
  //  wreck-robot (4x1): 0 hit, 1 knees, 2 falls, 3 dark wreck (played once)           [STAGE6-352]
  //  defeat-warden (4x1): 0 staggers, 1 knees, 2 falls, 3 lies (played once)          [BOSS-353]
  //  warden-p2 (3x2) and walk-warden-p2 (3x2): same cells as the base and the walk    [BOSS-354]
  //  idle-*      (3x1): 0 rest, 1 breathe in, 2 breathe out                           [STAGE6-357]
  // v3.46.0 sheets of prison-v3450 and prison-v3460, all optional:
  //  fire-/melee-/down-/idle-/defeat-/hit-/getup-/aim-/summon-warden-p2: the Phase 2 look of the same cells   [BOSS-360..363]
  //  aim-warden (3x1): 0 levelled, 1 barrels start to turn, 2 spinning                [BOSS-364]
  //  summon-warden (4x1): 0 hand comes up, 1 raised, 2 points forward, 3 lowers       [BOSS-365]
  //  enrage-warden (3x1): 0 recoils, 1 roars at the sky, 2 faces forward (once)       [BOSS-366]
  //  attack-*    (5x1): 0 windup, 1 swing, 2 hit, 3 follow-through, 4 recovery        [STAGE6-367]
  //  hit-*       (4x1): 0 struck on the head, 1 struck in the body, 2 staggers, 3 held by the collar [STAGE6-368]
  //  getup-*     (4x1): 0 bounce of the landing, 1 on an elbow, 2 on a knee, 3 about to stand        [STAGE6-369]
  // v3.47.0 sheets of prison-v3470: the enforcer, the gunbot and the heavy robot have every sheet above under their
  //  own name (melee-/shoot-/wreck-gunbot, melee-/wreck-heavybot, attack-enforcer ...)                [STAGE6-375]
  prisonIdleSeq: [0, 1, 0, 2],
  // The warden once enraged (Phase 2) shows the sheets with the glowing barrels.
  prisonP2(a) { return !!a.warden && !!a.enraged && this.prisonSheets.has('warden-p2'); },
  // True while the breathing cells are shown: the actor's render() then leaves out its own breathing stretch.
  prisonBreathes(a) {
    // v3.46.0 [BOSS-362] Phase 2 breathes too once it has cells of its own.
    return !!a.prisonRole && a.state === 'IDLE' && !a.dead && (!this.prisonP2(a) || this.prisonSheets.has('idle-warden-p2')) && this.prisonSheets.has('idle-' + this.prisonBodyKey(a));
  },
  // v3.46.0 [STAGE6-368] A held enemy is drawn this many screen pixels further from the hero, so the collar of the
  // painted cell (232, 143) is in the hero's hands and the body is not hidden behind him.
  prisonGrabBack: 34,
  // v3.46.0 [STAGE6-367] Which attack cell a twin shows: the hit cell on the frames her blows or rings leave.
  prisonTwinCell(a) {
    const f = a.f || 0, mode = a.twinMode;
    const marks = mode === 'tonfa' ? [12, 26] : mode === 'rings' ? [8, 22, 36] : mode === 'parasol' ? [16, 30] : [16, 32];
    if (f >= marks[marks.length - 1] + 14) return 4;
    if (f >= marks[marks.length - 1] + 5) return 3;
    for (const m of marks) { if (f >= m - 1 && f < m + 5) return 2; if (f >= m + 5 && f < m + 10) return 3; }
    return 1;
  },
  prisonCell(a) {
    const role = this.prisonSheetKey(a.prisonRole), key = this.prisonBodyKey(a);
    const has = name => this.prisonSheets.has(name);
    const t = a.animTick | 0, st = a.state, f = a.f || 0;
    const p2 = this.prisonP2(a), base = p2 ? 'warden-p2' : key;
    const out = { sheet: base, idx: 0, key, role, bobY: 0, rot: 0, lie: 0, squash: 1, lunge: 0, scale: 1, lying: false, burnt: false, p2, pivot: key === 'warden' ? 166 : 182 };
    // v3.46.0 The warden's Phase 2 copy of a sheet when there is one, the sheet of the body otherwise.
    const sk = name => (p2 && has(name + '-warden-p2')) ? name + '-warden-p2' : name + '-' + key;
    const melee = (st === 'ATK_H' && a.robot && a.plan !== 'robot_shot') || (st === 'SLAM' && role === 'warden' && a.plan !== 'summon_robots');
    const down = this.prisonDownScale[key] || 1;
    const onFire = a.burnTicks > 0 || a.blueBurnTicks > 0;
    // v3.44.0 [STAGE6-344] The windup shows what is coming: a robot about to punch and the warden about to slam raise
    // the fist / the gun (melee cell 0). They used to show the gun-charging cell before a punch.
    const meleeWindup = st === 'WINDUP' && has('melee-' + key) && ((a.robot && a.plan !== 'robot_shot') || (role === 'warden' && a.plan === 'slam'));
    // v3.47.0 [STAGE6-375] A robot with a body of its own breaks down and shoots in its own cells.
    const wreck = has('wreck-' + key) ? 'wreck-' + key : 'wreck-robot', shoot = has('shoot-' + key) ? 'shoot-' + key : 'shoot-robot';
    if (a.dead && a.robot && has(wreck)) {
      // v3.45.0 [STAGE6-352] A destroyed robot does not lie down like a man: it falls apart into a dark wreck.
      // Struck down where it stood it plays the four cells once; landing from a throw or a launch it is the wreck.
      out.sheet = wreck; out.pivot = 182;
      out.idx = a.wreckSeq ? (f < 5 ? 0 : f < 11 ? 1 : f < 17 ? 2 : 3) : 3;
      out.lying = out.idx === 3; if (out.lying) out.bobY = this.prisonLieDrop;
    } else if (a.dead && a.defeatSeq && has('defeat-warden')) {
      // v3.45.0 [BOSS-353] The last boss goes down in four cells (the finale runs the world at quarter speed).
      out.sheet = sk('defeat'); out.pivot = 166; // v3.46.0 [BOSS-363] Phase 2: the barrels cool down as he falls
      out.idx = f < 6 ? 0 : f < 13 ? 1 : f < 19 ? 2 : 3;
      out.lying = out.idx === 3; if (out.lying) out.bobY = this.prisonLieDrop;
    } else if (a.dead || st === 'DEAD' || st === 'KNOCKDOWN') {
      out.lying = true;
      // v3.46.0 [STAGE6-369] the first six frames on the floor: the bounce of the landing
      if (st === 'KNOCKDOWN' && !a.dead && !onFire && f < 6 && has('getup-' + key)) { out.sheet = sk('getup'); out.idx = 0; out.pivot = 182; out.bobY = this.prisonLieDrop; }
      else if (onFire && has('burn-' + key)) { out.sheet = 'burn-' + key; out.idx = a.dead && f > 20 ? 2 : 1; out.pivot = 182; out.scale = down; out.bobY = this.prisonLieDrop; out.burnt = true; }
      else if (has('down-' + key)) { out.sheet = sk('down'); out.idx = 1; out.pivot = 182; out.scale = down; out.bobY = this.prisonLieDrop; }
      else { out.idx = 5; out.lie = this.prisonLie[key] || 84; }
    } else if (st === 'HIT_AIR' || (st === 'HIT_STAND' && a.z > 0) ||
               (st === 'GRABBED' && a.throwFrame >= 62 && a.z > 0)) {
      if (onFire && st === 'HIT_AIR' && has('burn-' + key)) { out.sheet = 'burn-' + key; out.idx = 0; out.scale = down; out.burnt = true; }
      else if (has('down-' + key)) { out.sheet = sk('down'); out.idx = 0; out.scale = down; }
      else { out.idx = 5; out.rot = -Math.PI * 0.2; }
    } else if (st === 'WAKEUP') {
      // v3.46.0 [STAGE6-369] on an elbow, on a knee, about to stand (WAKEUP lasts 14 frames)
      if (has('getup-' + key)) { out.sheet = sk('getup'); out.idx = f < 5 ? 1 : f < 10 ? 2 : 3; out.pivot = key === 'warden' && out.idx === 3 ? 166 : 182; } // the warden's last cell stands on his idle feet (pivot 166)
      else if (has('down-' + key)) { out.sheet = sk('down'); out.idx = 2; out.scale = down; }
      else { out.idx = 0; out.squash = 0.58 + 0.42 * Math.min(1, f / 16); }
    } else if (meleeWindup) {
      out.sheet = sk('melee'); out.scale = this.prisonMeleeScale[role] || 1; out.idx = 0;
    } else if (a.robot && a.plan === 'robot_shot' && (st === 'WINDUP' || st === 'ATK_H') && has(shoot)) {
      // v3.45.0 [STAGE6-349] Aim while charging, fire for nine frames, bring the gun back, stand.
      if (st === 'WINDUP') { out.sheet = shoot; out.idx = 0; }
      else if (f < 24) { out.sheet = shoot; out.idx = f < 9 ? 1 : 2; }
    } else if (st === 'ATK_H' && a.robot && a.plan === 'robot_shot') {
      // v3.44.0 [STAGE6-343] A shot: the muzzle flash flickers for a third of a second, then the gun comes down.
      out.idx = f < 12 ? (f % 4 < 2 ? 4 : 3) : f < 24 ? 3 : 0;
    } else if (melee && has('melee-' + key)) {
      out.sheet = sk('melee'); out.scale = this.prisonMeleeScale[role] || 1;
      out.idx = st === 'SLAM' ? (f < 20 ? 0 : f < 36 ? 1 : 2) : (f < 6 ? 0 : f < 18 ? 1 : 2);
    } else if (melee) {
      out.idx = 3; const hitAt = st === 'SLAM' ? 18 : 4;
      out.lunge = f < hitAt ? -6 * Math.min(1, f / hitAt) : 22 * Math.max(0, 1 - (f - hitAt) / 14);
      if (f >= hitAt) out.rot = 0.1 * Math.max(0, 1 - (f - hitAt) / 14);
    } else if ((st === 'HIT_STAND' || st === 'GRABBED') && has('hit-' + key)) {
      // v3.46.0 [STAGE6-368] Two hit cells alternate from blow to blow, then a stagger; a held enemy hangs by the collar.
      out.sheet = sk('hit'); out.idx = st === 'GRABBED' ? 3 : f < 12 ? (a.hitVariant ? 1 : 0) : 2;
      // v3.47.0 [STAGE6-379] ... and by the hero's own amount (STREET.prisonGrabHero): Celine holds closer, Titan further.
      if (st === 'GRABBED') out.lunge = -(this.prisonGrabBack + (STREET.prisonGrabHero[a.grabBy] || 0)) / this.prisonScale(a, key);
    } else if (st === 'HIT_STAND' || st === 'GRABBED') {
      out.idx = 5;
    } else if (st === 'GATLING_FIRE' || st === 'GATLING_SWEEP') {
      // v3.45.0 [STAGE6-349] The picture follows the rounds: a round leaves on frame 1 of every `interval` frames
      // (engine.js enemyAI), the fire cell shows for two frames, the recoil cell until the next round.
      const interval = a.plan === 'super_warden' ? 4 : 5, n = Math.max(0, f - 1), flash = n % interval < 2, odd = Math.floor(n / interval) % 2;
      // v3.46.0 [BOSS-360] Phase 2 has the same four cells with the glowing barrels.
      if (has('fire-warden') && (!p2 || has('fire-warden-p2'))) { out.sheet = sk('fire'); out.idx = flash ? (odd ? 2 : 0) : (odd ? 3 : 1); }
      else out.idx = flash ? 4 : 3; // without them Phase 2 keeps the glowing barrels of its own sheet
      out.bobY = flash ? -2 : 0;
    } else if (st === 'ENRAGE' && has('enrage-warden')) {
      // v3.46.0 [BOSS-366] Entering Phase 2: recoils, roars, faces forward. Played once, 36 frames.
      out.sheet = 'enrage-warden'; out.idx = f < 8 ? 0 : f < 28 ? 1 : 2;
    } else if (st === 'GATLING_AIM' && has('aim-warden')) {
      // v3.46.0 [BOSS-364] The barrels spin up while the sight line is out.
      const aim = a.gatlingAim || 34;
      out.sheet = sk('aim'); out.idx = f < aim * 0.3 ? 0 : f < aim * 0.62 ? 1 : 2;
    } else if (role === 'warden' && a.plan === 'summon_robots' && (st === 'WINDUP' || st === 'SLAM') && has('summon-warden')) {
      // v3.46.0 [BOSS-365] The hand comes up during the windup and points forward on the frame the pods are sent.
      out.sheet = sk('summon'); out.idx = st === 'WINDUP' ? (f < (a.windup || 38) - 12 ? 0 : 1) : f < 26 ? 2 : 3;
    } else if ((st === 'WINDUP' || st === 'ATK_H') && !a.robot && role !== 'warden' && has('attack-' + key)) {
      // v3.46.0 [STAGE6-367] Five cells: the blow lands on frame 6 of ATK_H (cell 2 from frame 3).
      out.sheet = 'attack-' + key; out.idx = st === 'WINDUP' ? 0 : f < 3 ? 1 : f < 12 ? 2 : f < 20 ? 3 : 4;
    } else if (st === 'TWIN_WINDUP' && a.twinMoving && f < a.windup - 12 && has('walk-' + key)) {
      // Pincer movement can cover a full lane before the actual wind-up.
      const hold = this.prisonStride[key] * this.prisonScale(a, key) / 3;
      const step = Math.floor((a.twinApproach || 0) / hold) % 6;
      out.sheet = 'walk-' + key; out.idx = a.twinRetreating ? (6 - step) % 6 : step;
    } else if ((st === 'TWIN_WINDUP' || st === 'TWIN_ATTACK') && has('attack-' + key)) {
      out.sheet = 'attack-' + key; out.idx = st === 'TWIN_WINDUP' ? 0 : this.prisonTwinCell(a);
    } else if (st === 'GATLING_AIM' || st === 'WINDUP' || st === 'TWIN_WINDUP') {
      out.idx = 3;
    } else if (st === 'ATK_H' || st === 'TWIN_ATTACK') {
      out.idx = f < 4 ? 3 : 4;
    } else if (st === 'SLAM') {
      // Warden raises commanding hand (Cell 2) when summoning robots, or slams forward (Cell 4)
      out.idx = (role === 'warden' && a.plan === 'summon_robots') ? 2 : (f < 18 ? 3 : 4);
    } else if ((st === 'CHARGE' || st === 'WALK_F') && has('walk-' + key)) {
      // The cell follows the distance walked (gait x speed), so a planted foot stays where it is on the floor.
      out.sheet = p2 && has('walk-warden-p2') ? 'walk-warden-p2' : 'walk-' + key;
      const hold = (this.prisonStride[key] || 175) * this.prisonScale(a, key) / 3;
      // Use real travel for a charge too, so a wall stops the feet.
      const travel = st === 'CHARGE' ? (a.chargeTravel ?? t * hold / 4) : (a.gait || 0) * (a.speed || 2.4);
      const step = Math.floor(travel / hold) % 6;
      out.idx = a.walkBack && st === 'WALK_F' ? (6 - step) % 6 : step;
    } else if (st === 'CHARGE' || st === 'WALK_F') {
      const seq = [1, 0, 2, 0];
      const step = Math.floor((a.gait || t * 0.6) / (st === 'CHARGE' ? 4 : 7)) % 4;
      out.idx = seq[step];
      out.bobY = step % 2 === 1 ? -4 : 0;
    } else if (this.prisonBreathes(a)) {
      // v3.45.0 [STAGE6-357] Painted breathing; the feet are the same pixels in the three cells.
      out.sheet = sk('idle'); out.idx = this.prisonIdleSeq[Math.floor(t / 14) % 4];
    }
    return out;
  },
  drawPrisonSheet(a, c) {
    const cell = this.prisonCell(a);
    const raw = cell.key && this.prisonSheets.get(cell.sheet);
    if (!raw) return false;
    const sheet = this.prisonVariant(a.kind === cell.key ? '' : a.kind, raw, ':' + cell.sheet);
    const CELL = 384, SOLE = 358, PIVOT = cell.pivot;
    const stride = a.twin && cell.sheet.startsWith('walk-');
    const baseScale = (stride ? this.twinScale(a,306) : this.prisonScale(a, cell.key)) * cell.scale;
    const cols = Math.max(1, Math.round(raw.width / CELL));
    const sx = (cell.idx % cols) * CELL, sy = Math.floor(cell.idx / cols) * CELL;
    c.save();
    c.translate(0, cell.bobY - (stride ? baseScale : 0));
    c.scale(a.facing * baseScale, baseScale * cell.squash);
    if (cell.lunge) c.translate(cell.lunge, 0);
    // v3.44.0 [STAGE6-340] Burning: the same cell, scorched (orange) or lit cold (blue). The flames are drawn by the
    // actor's render().
    const burning = (a.burnTicks > 0 || a.blueBurnTicks > 0) && (cell.lying || a.state === 'HIT_AIR' || a.dead);
    if (cell.lie) {
      // A quarter turn puts the head behind the fighter and the back at the bottom; `lie` is how far the back is
      // from the pivot in the cell, so lifting by it sets the back on the floor line.
      c.translate(150, -cell.lie);
      c.rotate(-Math.PI / 2);
    } else if (cell.rot) {
      c.translate(0, -150);
      c.rotate(cell.rot);
      c.translate(0, 150);
    }
    // v3.46.0 [STAGE6-370] The burn sheets of prison-v3460 are painted scorched (embers, then ash): no tint is laid
    // over them. Under blue flames only the orange of the embers is taken down. Cells without a burn sheet keep the
    // tint of v3.44.0.
    if (a.flashTimer > 0) c.filter = 'brightness(2.1) contrast(1.15)';
    else if (burning && a.blueBurnTicks > 0) c.filter = cell.burnt ? 'saturate(0.45)' : 'brightness(0.86) saturate(0.3) contrast(1.12)'; // the blue comes from the flames drawn over it
    else if (burning) c.filter = cell.burnt ? 'none' : 'brightness(0.62) sepia(0.55) saturate(2.1)';
    else if (a.kind === 'enforcer' && cell.key !== 'enforcer') c.filter = 'contrast(1.08) brightness(0.92)'; // only the guard standing in for him
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(sheet, sx, sy, CELL, CELL, -PIVOT, -SOLE, CELL, CELL);
    c.filter = 'none';
    // v3.47.0 [STAGE6-376] The enforcer's cells have no trail painted behind the baton (the guard's have): the slash
    // of fx-hit.png (cells 4-7) is laid over the swing and the blow.
    const trail = cell.sheet === 'attack-enforcer' && a.state === 'ATK_H' && (a.f || 0) < 12 && this.prisonSheets.get('fx-hit');
    if (trail) {
      const f = a.f || 0, n = f < 2 ? 4 : f < 5 ? 5 : f < 9 ? 6 : 7, at = this.prisonTrailAt;
      const half = 192 * at[2];
      c.drawImage(trail, (n % 4) * CELL, Math.floor(n / 4) * CELL, CELL, CELL, at[0] - half - PIVOT, at[1] - half - SOLE, half * 2, half * 2);
    }
    c.restore();
    return true;
  },
  prisonTrailAt: [326, 180, 0.66], // centre and size of the slash in the enforcer's attack cells (the tip is at (366, 189))

  // v3.47.0 [STAGE6-377] Animated props of ambient.png (4x4, 384 px cells) set into the paintings, per area:
  // [row, x, y, scale, phase] with x, y the centre of the cell in the 2672 x 641 painting. Rows: 0 rotating warning
  // lamp, 1 fluorescent lamp, 2 steam from a pipe, 3 falling sparks. `p2` props show in the warden's Phase 2 only.
  prisonAmbient: {
    1: [[1, 905, 52, 0.8, 0], [1, 1705, 52, 0.8, 31], [2, 2335, 250, 0.8, 0]],
    2: [[0, 700, 70, 0.7, 0], [0, 2010, 70, 0.7, 2], [2, 1560, 250, 1, 0], [2, 1985, 235, 1, 17]],
    3: [[0, 1010, 66, 0.7, 0], [0, 1650, 66, 0.7, 2], [2, 2085, 215, 0.8, 9]],
    5: [[3, 666, 170, 1.1, 0], [3, 1981, 170, 1.1, 23], [2, 2215, 290, 0.9, 5]],
    6: [[3, 800, 110, 1.1, 0, 'p2'], [3, 1830, 110, 1.1, 19, 'p2'], [3, 1300, 60, 1, 37, 'p2']]
  },
  prisonAmbientCell(row, t, phase) {
    if (row === 0) return Math.floor((t + phase * 6) / 6) % 4;
    if (row === 1) { const k = (t + phase) % 97; return k < 3 ? 1 : k < 6 ? 2 : k < 9 ? 3 : 0; } // lit, with a short flicker
    if (row === 2) return Math.floor((t + phase) / 9) % 4;
    const k = (t + phase) % 52; return k < 20 ? Math.floor(k / 5) : -1; // sparks fall in bursts
  },
  drawPrisonAmbient(c, area, origin, cam, t, p2) {
    const sheet = this.prisonSheets.get('ambient'), list = this.prisonAmbient[area];
    if (!sheet || !list) return false;
    for (const [row, bx, by, scale, phase, when] of list) {
      if (when === 'p2' && !(p2 > 0.3)) continue;
      const x = origin + bx - cam, half = 192 * scale;
      if (x < -half || x > W + half) continue;
      const n = this.prisonAmbientCell(row, t, phase);
      if (n < 0) continue;
      c.drawImage(sheet, n * 384, row * 384, 384, 384, Math.round(x - half), Math.round(by - half), half * 2, half * 2);
    }
    return true;
  },
  // v3.50.0 Columns of fore-0..6 measured on the original 2672px sheets, including their 96px bleed.
  // Only soften a post where it hides a fighter. Never fade a whole row of scenery or dim the fighter.
  prisonPosts: [
    [[653,478],[1312,523],[2004,443]], [[578,204],[1274,15],[2022,260]],
    [[625,487],[1307,522],[2025,472]], [[635,56],[1330,194],[1978,8]],
    [[654,319],[1302,229],[2000,364]], [[619,47],[1290,175],[1967,71]],
    [[612,280],[1294,203],[1994,313]]
  ],
  prisonPostLayer: null,
  // v3.47.0 [STAGE6-377] The painted foreground of an area (fore-0..6.png: posts, bollards, debris), drawn over the
  // fighters. Same world interval as the painting behind; called with the canvas already moved by the camera.
  drawPrisonFore(street, c) {
    if (street.stageIndex !== 5 || street.lift || street.bonus) return false;
    const areas = street.stage.areas, cam = Math.round(street.camera);
    let drew = false;
    for (let area = 0; area < areas.length; area++) {
      const fore = this.prisonSheets.get('fore-' + area);
      if (!fore) continue;
      const room = areas[area], bleed = (fore.width - (room.right - room.left)) / 2, origin = room.left - bleed;
      const x0 = Math.max(cam, area === 0 ? origin : room.left), x1 = Math.min(cam + W, area === areas.length - 1 ? room.right + bleed : room.right);
      if (x1 <= x0) continue;
      const covered = [street.player,...street.enemies].filter(a => {
        if (!a || a.dead || a.x < x0 - 110 || a.x > x1 + 110) return false;
        return this.prisonPosts[area].some(([px,py]) =>
          Math.abs(a.x - origin - px) < 42 + 145 * a.scale && a.y - a.z + 70 > py);
      });
      let g = c;
      if (covered.length) {
        if (!this.prisonPostLayer) {
          const mask = document.createElement('canvas');
          mask.width = W; mask.height = this.floorBottom;
          this.prisonPostLayer = mask.getContext('2d');
        }
        g = this.prisonPostLayer;
        g.clearRect(0, 0, W, this.floorBottom);
        g.save(); g.translate(-cam, 0);
      }
      g.drawImage(fore, x0 - origin, 0, x1 - x0, fore.height, x0, 0, x1 - x0, this.floorBottom);
      const p2 = area === areas.length - 1 ? STREET.clamp(street.bossPhaseBlend || 0, 0, 1) : 0, hot = p2 && this.prisonSheets.get('fore-6-p2');
      if (hot) { g.save(); g.globalAlpha = p2; g.drawImage(hot, x0 - origin, 0, x1 - x0, hot.height, x0, 0, x1 - x0, this.floorBottom); g.restore(); }
      if (covered.length) {
        g.globalCompositeOperation = 'destination-out';
        for (const a of covered) {
          const down = a.state === 'KNOCKDOWN' || a.state === 'WAKEUP';
          g.save();
          g.translate(a.x, a.y - a.z - (down ? 34 : 98) * a.scale);
          g.scale((down ? 145 : 118) * a.scale, (down ? 105 : 167) * a.scale);
          const fade = g.createRadialGradient(0,0,0, 0,0,1);
          fade.addColorStop(0,'rgba(0,0,0,.82)');
          fade.addColorStop(.54,'rgba(0,0,0,.74)');
          fade.addColorStop(1,'rgba(0,0,0,0)');
          g.fillStyle = fade; g.fillRect(-1,-1,2,2);
          g.restore();
        }
        g.restore();
        c.drawImage(g.canvas, cam, 0);
      }
      drew = true;
    }
    return drew;
  },

  // v3.41.0 Character gear & weapon overlays for Stage 6 (fallback only when bespoke painted sheet is absent!)
  drawPrisonOverlay(a, c) {
    if (a.dead || a.state === 'KNOCKDOWN' || a.state === 'DEAD') return;
    if (this.prisonSheets.has(this.prisonBodyKey(a))) return;
    const role = a.prisonRole, dir = a.facing, t = a.animTick | 0;
    c.save();
    if (role === 'warden') {
      // Peaked Syndicate Officer Cap + Glowing Crimson Cyber-Visor Eye (aligned to Voss boss head y≈-192!)
      c.save(); c.scale(dir, 1);
      c.fillStyle = '#14171f'; c.strokeStyle = '#d4a644'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-22, -200); c.lineTo(24, -204); c.lineTo(17, -217); c.lineTo(-18, -213); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#0d1016'; c.fillRect(-14, -201, 40, 4.5);
      c.fillStyle = '#e52b3c'; c.fillRect(2, -212, 7, 5);
      // Glowing scarlet cyber-visor eye
      c.fillStyle = '#ff2a3c'; c.shadowColor = '#ff1a2c'; c.shadowBlur = 10;
      c.fillRect(4, -193, 12, 5);
      c.shadowBlur = 0;

      // MASSIVE 6-BARREL ROTARY GATLING MACHINE GUN (held at hip/waist y≈-106!)
      const firing = a.state === 'GATLING_FIRE' || a.state === 'GATLING_SWEEP';
      const aiming = a.state === 'GATLING_AIM';
      const recoil = firing ? (t % 4 < 2 ? -6 : 0) : 0;
      const gx = 16 + recoil, gy = aiming || firing ? -108 : -100;
      // Drum ammo feed & receiver body
      c.fillStyle = '#252a34'; c.strokeStyle = '#0f1218'; c.lineWidth = 2;
      c.fillRect(gx - 22, gy - 11, 32, 22); c.strokeRect(gx - 22, gy - 11, 32, 22);
      c.fillStyle = '#b88c34'; c.fillRect(gx - 18, gy + 9, 18, 11); // brass ammo drum
      // 6 spinning rotary barrels
      const spinOff = (firing ? (t * 2.5) : aiming ? (t * 1.1) : 0) % 6;
      for (let b = 0; b < 4; b++) {
        const by = gy - 7 + ((b * 5 + spinOff) % 16);
        c.fillStyle = b % 2 ? '#788494' : '#4a5360';
        c.fillRect(gx + 10, by, 54, 3.4);
      }
      // Barrel clamp rings
      c.fillStyle = '#d4a644';
      c.fillRect(gx + 26, gy - 9, 5, 18);
      c.fillRect(gx + 52, gy - 9, 5, 18);
      // Blazing golden-orange muzzle flash when firing!
      if (firing && (t % 3 !== 0)) {
        c.globalCompositeOperation = 'lighter';
        const mf = c.createRadialGradient(gx + 74, gy, 3, gx + 74, gy, 38);
        mf.addColorStop(0, 'rgba(255,255,230,0.95)'); mf.addColorStop(0.45, 'rgba(255,165,42,0.75)'); mf.addColorStop(1, 'rgba(255,60,15,0)');
        c.fillStyle = mf; c.beginPath(); c.arc(gx + 74, gy, 38, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fff9d6';
        c.beginPath(); c.moveTo(gx + 64, gy - 12); c.lineTo(gx + 112, gy); c.lineTo(gx + 64, gy + 12); c.closePath(); c.fill();
      }
      c.restore();
    } else if (role === 'robot') {
      // Subtle crimson Syndicate targeting optic aura (replaced cleanly once bespoke robot sheet arrives)
      c.save(); c.globalCompositeOperation = 'lighter';
      const rg = c.createRadialGradient(dir * 8, -112, 2, dir * 8, -112, 26);
      rg.addColorStop(0, 'rgba(255,48,64,0.42)'); rg.addColorStop(1, 'rgba(255,20,40,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(dir * 8, -112, 26, 0, Math.PI * 2); c.fill();
      c.restore();
    } else if (role === 'guard') {
      // Subtle electric stun-baton arc pulse
      if (t % 10 < 4) {
        c.save(); c.scale(dir, 1);
        c.strokeStyle = '#7ff4ff'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(28, -92); c.lineTo(38, -106); c.lineTo(48, -98); c.stroke();
        c.restore();
      }
    } else if (role === 'inmate') {
      // Dangling broken iron prison chains on wrists
      c.save(); c.scale(dir, 1);
      c.strokeStyle = '#9aa6b2'; c.lineWidth = 2.4;
      const sway = Math.sin(t * 0.16) * 5;
      c.beginPath(); c.moveTo(18, -82); c.quadraticCurveTo(28 + sway, -64, 24 + sway * 1.4, -48); c.stroke();
      c.restore();
    } else if (role === 'blackgate_luka' || role === 'blackgate_misha') {
      // Glowing crimson / electric-violet Syndicate energy weapon aura!
      c.save(); c.globalCompositeOperation = 'lighter';
      const col = role === 'blackgate_luka' ? 'rgba(255,48,88,0.28)' : 'rgba(176,72,255,0.30)';
      const g = c.createRadialGradient(dir * 16, -86, 6, dir * 16, -86, 62);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(dir * 16, -86, 62, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.restore();
  },

  // Vertical centre of the band cut from a Stage 6 cut-in painting (share of its height): the faces.
  prisonCutInFocus: { 5: 0.44, 6: 0.42 },
  // v3.37.0 Full-width Capcom/Persona-style anime boss cut-in banner (slide-in, hold, flash, slide-out)
  drawBossCutIn(c, stageIndex, kicker, title, sub, accent, progress) {
    if (StreetCinema.caption(c, StreetCinema.rivals[stageIndex], kicker, title, sub, accent, progress)) return true;
    // v3.45.0 [STAGE6-348] Stage 6 has bands painted for this strip (1600 x 320, the faces in the right 60 %).
    const wideImg = stageIndex === 5 ? this.images.get('v3440-cutin-warden') : stageIndex === 6 ? this.images.get('v3440-cutin-twins') : null;
    const customImg = wideImg || (stageIndex === 5 ? this.images.get('v3410-cutin-warden') : stageIndex === 6 ? this.images.get('v3410-cutin-twins') : null);
    const img = customImg || this.images.get('v3370-boss-cutins');
    if (!img) return false;
    const st = Math.max(0, Math.min(4, stageIndex | 0));
    const stripH = customImg ? img.height : Math.floor(img.height / 5);
    const srcY = customImg ? 0 : st * stripH;
    // Ease in (0..0.16), hold (0.16..0.82), ease out (0.82..1.0)
    const easeIn = progress < 0.16 ? 1 - Math.pow(1 - progress / 0.16, 3) : 1;
    const easeOut = progress > 0.82 ? Math.pow((progress - 0.82) / 0.18, 2) : 0;
    const slideX = Math.round((1 - easeIn) * 520 - easeOut * 620);
    const alpha = Math.min(1, progress < 0.08 ? progress / 0.08 : 1 - easeOut);
    const bandY = 178, bandH = 200;

    c.save();
    // Dark cinema letterbox vignette behind cut-in
    c.fillStyle = 'rgba(4,6,14,' + (0.58 * alpha) + ')';
    c.fillRect(0, 0, W, 641);

    // Subtle diagonal parallelogram clip for razor-sharp anime cut-in impact!
    c.save();
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(0, bandY + 12);
    c.lineTo(W, bandY - 12);
    c.lineTo(W, bandY + bandH - 12);
    c.lineTo(0, bandY + bandH + 12);
    c.closePath();
    c.clip();
    if (wideImg) {
      // The whole band at its own proportions (5:1), flush right; the dark left 40 % of the painting lies under the title.
      const dh = bandH + 28, dw = Math.round(dh * img.width / img.height), dx = W + 40 - dw + slideX;
      c.fillStyle = '#06080f'; c.fillRect(0, bandY - 14, W, dh);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(img, 0, 0, img.width, img.height, dx, bandY - 14, dw, dh);
    } else if (customImg) {
      // v3.44.0 [STAGE6-342] The Stage 6 cut-ins are 16:9 paintings, not 6:1 strips: they were squeezed to a third of
      // their height (3.4 times too wide). Now a band of the painting is shown at its own proportions, one image pixel
      // to one screen pixel, on the right; the left, where the title stands, fades into the dark scrim.
      const focus = this.prisonCutInFocus[stageIndex] || 0.5, dh = bandH + 28;
      const sy = Math.round(STREET.clamp(img.height * focus - dh / 2, 0, img.height - dh)), dx = W - img.width + slideX;
      c.fillStyle = '#06080f'; c.fillRect(0, bandY - 14, W, dh);
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(img, 0, sy, img.width, dh, dx, bandY - 14, img.width, dh);
      const edge = c.createLinearGradient(dx, 0, dx + 300, 0);
      edge.addColorStop(0, 'rgba(6,8,15,1)'); edge.addColorStop(1, 'rgba(6,8,15,0)');
      c.fillStyle = edge; c.fillRect(dx - 2, bandY - 14, 304, dh);
    } else
    c.drawImage(img, 0, srcY, img.width, stripH, slideX - 40, bandY - 14, W + 80, bandH + 28);
    // Left-side dark gradient scrim so bold Japanese/English callouts pop with 100% legibility
    const scrim = c.createLinearGradient(0, 0, 740, 0);
    scrim.addColorStop(0, 'rgba(6,8,16,0.88)');
    scrim.addColorStop(0.68, 'rgba(6,8,16,0.52)');
    scrim.addColorStop(1, 'rgba(6,8,16,0)');
    c.fillStyle = scrim;
    c.fillRect(0, bandY - 16, 760, bandH + 32);
    // Impact white flash on arrival
    if (progress < 0.14) {
      c.fillStyle = 'rgba(255,255,255,' + ((1 - progress / 0.14) * 0.65) + ')';
      c.fillRect(0, bandY - 16, W, bandH + 32);
    }
    c.restore();

    // Glowing diagonal slash borders
    c.globalAlpha = alpha;
    c.strokeStyle = accent || '#ff7b52'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, bandY + 12); c.lineTo(W, bandY - 12); c.stroke();
    c.beginPath(); c.moveTo(0, bandY + bandH + 12); c.lineTo(W, bandY + bandH - 12); c.stroke();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, bandY + 16); c.lineTo(W, bandY - 8); c.stroke();
    c.beginPath(); c.moveTo(0, bandY + bandH + 8); c.lineTo(W, bandY + bandH - 16); c.stroke();

    // High-impact anime typography on the left side
    const tx = 64 - Math.round((1 - easeIn) * 160 + easeOut * 180);
    STREET.text(c, kicker, tx, bandY + 54, 17, accent || '#ffd080', 'left', '900', true);
    STREET.text(c, title, tx, bandY + 118, 48, '#ffffff', 'left', '900', true);
    if (sub) STREET.text(c, sub, tx + 2, bandY + 160, 21, '#ffe4b5', 'left', '800', true);
    c.restore();
    return true;
  },

  object(c, frame, x, y, maxW, maxH) {
    const image = this.images.get('props'), box = this.props[frame];
    if (!image || !box) return false;
    const scale = Math.min(maxW / box.w, maxH / box.h), w = Math.round(box.w * scale), h = Math.round(box.h * scale);
    c.imageSmoothingEnabled = false;
    c.drawImage(image, box.x, box.y, box.w, box.h, Math.round(x - w / 2), Math.round(y - h), w, h);
    return true;
  },

  drawProp(c, p) {
    const dmg = p.hp < (p.maxHp || 48) * 0.55;
    // v3.28.0 Hand-painted high-detail containers matching props.png: oil_drum, locker, vending, safe!
    const cIdx = this.containerOrder3280.indexOf(p.type);
    if (cIdx >= 0) {
      const img = this.images.get('v3280-containers');
      const box = this.containers3280[cIdx + (dmg ? 4 : 0)];
      if (img && box) {
        const dims = [
          [94, 118], // oil_drum
          [92, 128], // locker
          [102, 134], // vending
          [106, 110] // safe
        ][cIdx];
        const sc = Math.min(dims[0] / box.w, dims[1] / box.h);
        const dw = Math.round(box.w * sc), dh = Math.round(box.h * sc);
        c.save();
        c.fillStyle = 'rgba(0,0,0,.48)';
        c.beginPath(); c.ellipse(Math.round(p.x), Math.round(p.y), Math.round(dw * 0.52), 12, 0, 0, Math.PI * 2); c.fill();
        c.imageSmoothingEnabled = true;
        c.imageSmoothingQuality = 'high';
        c.drawImage(img, box.x, box.y, box.w, box.h, Math.round(p.x - dw / 2), Math.round(p.y - dh + 3), dw, dh);
        c.restore();
        return true;
      }
    }
    if(p.resort&&this.beachDecor.length){
      c.save();c.fillStyle='rgba(13,56,67,.28)';c.beginPath();c.ellipse(p.x,p.y,52,13,0,0,Math.PI*2);c.fill();
      this.drawBeachDecor(c,p.type==='crate'?6:7,p.x-53,p.y-88,106,88);
      if(dmg){c.strokeStyle='#35606a';c.lineWidth=2.5;c.beginPath();c.moveTo(p.x-20,p.y-78);c.lineTo(p.x+8,p.y-48);c.lineTo(p.x-10,p.y-14);c.stroke();}c.restore();return true;
    }
    if (this.props.length !== 8) return false;
    c.save(); c.fillStyle = 'rgba(0,0,0,.48)'; c.beginPath(); c.ellipse(p.x, p.y, 46, 12, 0, 0, Math.PI * 2); c.fill();
    const frame = (p.type === 'barrel' ? 2 : 0) + (dmg ? 1 : 0);
    // Larger, punchier arcade boxes & barrels (~1.35x)
    this.object(c, frame, p.x, p.y, p.type === 'barrel' ? 78 : 102, p.type === 'barrel' ? 106 : 92);
    c.restore(); return true;
  },

  drawItem(street, c, item) {
    const y = item.y - 6 - Math.sin((item.age + street.tick) / 11) * 4;
    const isClassic = ['food', 'cash', 'pipe'].includes(item.type) && this.props.length === 8;
    if (isClassic) {
      c.save();
      const frame = item.type === 'food' ? 4 : item.type === 'cash' ? 5 : 6;
      c.fillStyle = item.type === 'food' ? 'rgba(110,235,165,.22)' : item.type === 'pipe' ? 'rgba(130,210,245,.24)' : 'rgba(255,215,110,.22)';
      c.beginPath(); c.ellipse(item.x, item.y, 34, 9, 0, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 10; c.shadowColor = item.type === 'food' ? '#8ed8a2' : item.type === 'pipe' ? '#95d9f5' : '#f0c77f';
      this.object(c, frame, item.x, y, frame === 6 ? 98 : frame === 4 ? 68 : 54, frame === 6 ? 24 : 42);
      c.shadowBlur = 0;
      STREET.text(c, frame === 4 ? 'CHICKEN' : frame === 5 ? '$1200' : 'PIPE', item.x, item.y + 19, 11, frame === 4 ? '#b4f4cc' : frame === 5 ? '#ffe394' : '#cdeeff', 'center', '800', true);
      c.restore(); return true;
    }
    // v3.28.0 Hand-painted high-detail items & weapons from v3280-items.png!
    const idx = this.itemOrder3280.indexOf(item.type);
    const img = this.images.get('v3280-items'), box = this.items3280[idx];
    const glow = {
      ramen: '#ffad5c', steak: '#ff7066', drink: '#4cf4ff', gold: '#ffe45c', overdrive: '#ffde4d',
      bat: '#f2b872', knife: '#ff6478', katana: '#52f0ff', crowbar: '#ff7852'
    }[item.type] || '#e8edf6';
    const label = {
      ramen: 'RAMEN', steak: 'FULL STEAK', drink: 'ENERGY', gold: 'GOLD +3500', overdrive: 'OVERDRIVE!',
      bat: 'SPIKED BAT', knife: 'KNIFE (BLADE)', katana: 'NEON KATANA', crowbar: 'CROWBAR'
    }[item.type] || item.type.toUpperCase();
    if (idx >= 0 && img && box) {
      const dims = {
        ramen: [66, 56], steak: [70, 50], drink: [34, 52], gold: [64, 48], overdrive: [56, 56],
        bat: [104, 34], knife: [84, 30], katana: [112, 26], crowbar: [102, 30]
      }[item.type] || [64, 48];
      const sc = Math.min(dims[0] / box.w, dims[1] / box.h);
      const dw = Math.round(box.w * sc), dh = Math.round(box.h * sc);
      c.save();
      c.fillStyle = 'rgba(0,0,0,.40)';
      c.beginPath(); c.ellipse(Math.round(item.x), Math.round(item.y), Math.max(28, Math.round(dw * 0.44)), 9, 0, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 12; c.shadowColor = glow;
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(img, box.x, box.y, box.w, box.h, Math.round(item.x - dw / 2), Math.round(y - dh + 4), dw, dh);
      c.shadowBlur = 0;
      STREET.text(c, label, item.x, item.y + 19, 11, glow, 'center', '900', true);
      c.restore(); return true;
    }
    return false;
  },

  drawPipe(c) {
    if (this.props.length !== 8) return false;
    c.save(); this.object(c, 7, 0, 18, 13, 85); c.restore(); return true;
  },

  bossFrame(actor, state, f) {
    // Burning deaths reach us before StreetActor maps DEAD to KNOCKDOWN.
    if (state === 'DEAD' || actor.dead) state = 'KNOCKDOWN';
    const thrown = ThrowMotion.sprite(actor, state, f);
    if (thrown !== null) return thrown;
    // Keep the boss's silhouette stable too; idle atlases differ in size and stance.
    if (state === 'IDLE') return 0;
    if (actor.state === 'WINDUP') {
      // The shared renderer's f is locked at 4 here. Use real anticipation
      // time, and keep the travelling streaks of pose 39 off the wind-up.
      const phase = actor.f / (actor.windup || 50);
      if (actor.plan === 'charge' || actor.plan === 'super_voss') return phase < .32 ? 11 : phase < .72 ? 36 : 47;
      return phase < .28 ? 41 : phase < .62 ? 45 : 44;
    }
    if (actor.state === 'CHARGE') {
      const stride = Math.floor((actor.chargeTravel ?? f*14) / 42);
      return [39,16,40,16][stride%4];
    }
    // Match the existing damage / sound event at SLAM frame 20 exactly.
    if (actor.state === 'SLAM') {
      if (actor.plan === 'mortar' && f < 9) return 46;
      return f < 20 ? 44 : f < 33 ? 14 : f < 43 ? 47 : 11;
    }
    if (state === 'WALK_F' && this.bossWalk) return 72 + this.enemyWalkCell('voss', actor.gait ?? f, actor.walkBack); // v3.21.0 [ANIM-219] IRON VOSS: eight-cell walk sheet
    if (state === 'WALK_F') return this.walkCell(actor.gait ?? f, actor.walkBack, this.walkHold + 1); // IRON VOSS: same four matching cells, a heavier pace
    return FighterSprites.frame('titan', state, f, actor.animTick, actor.blockstun > 0, actor.vy);
  },

  monsterPose(a) {
    const f=a.f, seq=(start,count,step)=>start+Math.min(count-1,Math.floor(f/step));
    if(a.dead||a.state==='DEAD'||a.state==='KNOCKDOWN') return ['maw-hurt',f<5?18:19];
    if(a.state==='WAKEUP') return ['maw-hurt',20+Math.min(3,Math.floor(f/3))];
    if(a.state==='GRABBED') return ['maw-hurt',a.monsterHit==='rising'?6:a.throwFrame>=62?Math.min(17,a.throwFrame-48):a.throwFrame===61?13:12];
    if(a.state==='THROWING') return ['maw-hurt',seq(14,4,5)];
    // Throw samples 62..64 already played 14..16 during the lift.
    if(a.state==='HIT_AIR') return ['maw-hurt',a.throwFlight?(f<5?16:17):6+Math.min(5,Math.floor(f/4))];
    if(a.state==='HIT_STAND'&&a.z>0)return ['maw-hurt',9];
    if(a.state==='HIT_STAND') return ['maw-hurt',a.monsterHitHeavy?3+Math.min(2,Math.floor(f/4)):Math.min(2,Math.floor(f/4))];
    if(a.state==='WINDUP') {
      const phase=f/(a.windup||50);
      if(a.plan==='breath'||a.plan==='super_maw') return ['maw-breath',Math.min(5,Math.floor(phase*6))];
      if(a.plan==='charge') return ['maw-motion',phase<.35?6:phase<.7?18:12];
      if(a.plan==='meteors') return ['maw',phase<.4?0:phase<.72?1:2];
      if(a.plan==='geyser') return ['maw-motion',18+Math.min(2,Math.floor(phase*3))];
      return ['maw-motion',6+Math.min(2,Math.floor(phase*3))];
    }
    if(a.state==='BREATH') return ['maw-breath',f<18?6+Math.floor(f/3):f<66?12+Math.floor((f-18)/4)%6:18+Math.min(5,Math.floor((f-66)/3))];
    if(a.state==='SLAM'){
      if(a.plan==='geyser'&&f<9)return ['maw-motion',f<5?21:22];
      return ['maw-motion',f<9?8:f<20?9:f<28?10:f<38?11:f<46?6:0];
    }
    if(a.state==='CHARGE') return ['maw-motion',12+Math.floor((a.chargeTravel??f*14)/42)%6];
    if(a.state==='ATK_H') return ['maw-motion',f<3?19:f<6?20:f<14?21:f<22?22:23];
    if(a.state==='WALK_F'&&this.monsterAtlases.has('maw-walk')) return ['maw-walk',this.enemyWalkCell('maw',a.gait??a.animTick,a.walkBack)]; // v3.21.0 [ANIM-219]
    if(a.state==='WALK_F'){const step=Math.floor((a.gait??a.animTick)/5)%6;return ['maw-motion',a.walkBack?(6-step)%6:step];}
    return ['maw',0];
  },
  monsterFrame(a) { return this.monsterPose(a)[1]; },
  monsterFoot(actor) {
    const [id,frame]=this.monsterPose(actor);
    // In the three flight cells of the charge the feet clear the ground.
    // Use the grounded contact as a common origin through the whole stride.
    if(id==='maw-motion'&&frame>=12&&frame<=17)return this.monsterContacts.get(id)[12];
    return actor.z>0?FighterSprites.pivotY:id==='maw'?this.monsterCells[frame].bottom+1:this.monsterContacts.get(id)[frame];
  },
  drawMonster(actor, c) {
    const [id,frame]=this.monsterPose(actor), image=id==='maw'?this.monsterSheet:this.monsterAtlases.get(id);
    if(!image) return false;
    const cell=FighterSprites.cell,scale=FighterSprites.scaleFor('titan');
    // Align the actual contact point to the floor, without changing body scale.
    const foot=this.monsterFoot(actor);
    c.save(); c.scale(actor.facing,1);
    if(actor.invuln>0&&Math.floor(actor.animTick/3)%2)c.globalAlpha*=.72;
    if(actor.blueBurnTicks>0){c.filter='hue-rotate(175deg) saturate(2.8) brightness(1.15)';c.shadowColor='#29d8ff';c.shadowBlur=18;}
    else if(actor.burnTicks>0){c.filter='sepia(.7) saturate(3)';c.shadowColor='#ff6a14';c.shadowBlur=16;}
    else if(actor.flashTimer>0&&actor.flashTimer%4<2){c.filter='brightness(1.45)';}
    c.imageSmoothingEnabled=true;
    // v3.21.0 [ANIM-219] The walk sheet is centred on the hips; the standing pose sits a few px to the left of the pivot.
    // Shift the walk by the difference of the two silhouettes' centres so the body does not jump when a step starts.
    let shift=0;
    if(id==='maw-walk'&&this.monsterSheet){
      const stand=this.cellAnchors('maw',this.monsterSheet,FighterSprites.pivotX)[0],walk=this.cellAnchors('maw-walk',image,FighterSprites.pivotX)[0];
      if(stand&&walk) shift=Math.max(-20,Math.min(20,stand.centre-walk.centre));
    }
    c.drawImage(image,frame%6*cell,Math.floor(frame/6)*cell,cell,cell,(shift-FighterSprites.pivotX)*scale,-foot*scale,cell*scale,cell*scale);
    c.restore(); return true;
  },
  drawMonsterBreath(actor,c) {
    if(!this.breathFx || actor.state!=='BREATH' || actor.f<6 || actor.f>=78) return;
    const f=actor.f,frame=f<18?Math.floor((f-6)/4):f<66?3+Math.floor((f-18)/3)%6:9+Math.min(2,Math.floor((f-66)/4));
    // Actor-local coordinates: draw after the monster body, locked to the open jaw.
    const scale=FighterSprites.scaleFor('titan');
    c.save(); c.scale(actor.facing,1);c.translate(92*scale,(-114+FighterSprites.pivotY-this.monsterFoot(actor))*scale);c.rotate(.28);
    c.imageSmoothingEnabled=true;
    c.drawImage(this.breathFx,frame%3*512,Math.floor(frame/3)*256,512,256,-8,-82,350,175);
    c.restore();
  },
  drawBoss(actor, c, state, f) {
    if (actor.monster) return this.drawMonster(actor,c);
    if (this.bossCells.size !== 3) return false;
    const pose = this.bossFrame(actor, state, f), walk = pose >= 72;
    const id = pose >= 48 ? 'voss-throw' : pose >= 24 ? 'voss-motion' : 'voss-base';
    const frame = pose % 24, image = walk ? this.bossWalk.atlas : this.bossSheets.get(id), box = walk ? null : this.bossCells.get(id)[frame];
    const scale = FighterSprites.scaleFor('titan'), cell = FighterSprites.cell, foot = actor.z > 0 ? FighterSprites.pivotY : walk ? this.bossWalk.foot : box.bottom + 1;
    let shift = 0;
    if (walk && this.bossSheets.has('voss-base')) {
      const stand = this.cellAnchors('voss-base', this.bossSheets.get('voss-base'), FighterSprites.pivotX)[0];
      const wCell = this.cellAnchors('voss-walk', image, FighterSprites.pivotX)[0];
      if (stand && wCell) shift = Math.max(-20, Math.min(20, stand.centre - wCell.centre));
    }
    c.save(); c.scale(actor.facing, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (actor.invuln > 0 && Math.floor(actor.animTick / 3) % 2) c.globalAlpha *= .72;
    if (actor.blueBurnTicks > 0) { c.filter = 'hue-rotate(175deg) saturate(2.8) brightness(1.15)'; c.shadowColor = '#29d8ff'; c.shadowBlur = 18; }
    else if (actor.burnTicks > 0) { c.filter = 'sepia(.75) saturate(3)'; c.shadowColor = '#ff6a14'; c.shadowBlur = 16; }
    else if (actor.flashTimer > 0 && actor.flashTimer % 4 < 2) { c.filter = 'brightness(1.45)'; }
    c.drawImage(image, frame % 6 * cell, Math.floor(frame / 6) * cell, cell, cell, (shift - FighterSprites.pivotX) * scale, -foot * scale, cell * scale, cell * scale);
    c.restore(); return true;
  }
};
BeltArt.load(BELT_ART_SOURCES);
