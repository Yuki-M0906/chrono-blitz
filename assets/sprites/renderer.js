// v3.0 cel-animation renderer (v3.3 redesigned atlases). Run: node tools/build-sprites.mjs
// Full-resolution 256px art in 384px cells / 64px gutters; visual scale only (+15%).
const FighterSprites = {
  cell: 384,
  gutter: 64,
  pivotX: 192,
  pivotY: 308,
  visualScale: 1.15,
  scaleFor(id) { return (id === 'titan' ? 1.48 : 1.36) * .5 * this.visualScale; },
  sheets: new Map(),
  // Shared transition sheets use one column per hero. Four rows per action.
  landing: null, clinch: null,
  columns: ['kagura','volt','freya','titan','ayame','celine'],
  marks: new Map(),
  // Cells 0-23 base, 24-47 in-betweens, 48-71 throws, 72-95 walk / run (v3.21.0, optional per character).
  suffixOf(frame) { return frame >= 72 ? '-locomotion' : frame >= 48 ? '-throw' : frame >= 24 ? '-motion' : ''; },
  errors: [],
  ready: null,

  load(sources) {
    this.ready = Promise.all(Object.entries(sources).map(([id, src]) => new Promise(resolve => {
      const characterId = id.replace(/-(motion|throw|locomotion)$/,'');
      const image = new Image();
      image.onload = () => {
        try {
          if (id === 'landing' || id === 'clinch') {
            if (image.width !== 1920 || image.height !== 1024) throw Error('Expected 6 x 4 cells of 320 x 256');
            this[id] = image;
            resolve();
            return;
          }
          const atlas = this.prepareAtlas(image, id);
          // v3.33.0 The one-colour silhouette (afterimages) is made the first time it is drawn. Made up front for all
          // 24 sheets it held 324 MB that most sessions never show.
          const color = { kagura: '#ff4466', volt: '#00efff', freya: '#a4e8ff', titan: '#ff9b32', ayame: '#d9a2ff', celine: '#70ffc5' }[characterId];
          let made = null;
          this.sheets.set(id, { atlas, get ghost() {
            if (made) return made;
            made = document.createElement('canvas');
            made.width = atlas.width; made.height = atlas.height;
            const g = made.getContext('2d');
            g.drawImage(atlas, 0, 0);
            g.globalCompositeOperation = 'source-in';
            g.fillStyle = color;
            g.fillRect(0, 0, made.width, made.height);
            return made;
          }, get ghostMade() { return !!made; } });
        } catch (error) { this.errors.push(id + ': ' + error.message); }
        resolve();
      };
      image.onerror = () => { this.errors.push(id + ': image decode failed'); resolve(); };
      image.src = src;
    })));
    return this.ready;
  },

  // v3.33.0 One recoloured cell of a hue-shifted enemy: the costume takes the hue, skin and neutral colours (hair
  // highlights, metal) keep the original. Made the first time the cell is drawn and kept (least recently used out
  // beyond metroCellLimit; 0.56 MB each). This replaces the 24 full-atlas masks (324 MB) and the per-frame filter.
  metroCells: new Map(),
  metroCellLimit: 320,
  metroCell(sheetId, frame, hue, saturation) {
    const key = sheetId + ':' + frame + ':' + hue + ':' + saturation;
    let made = this.metroCells.get(key);
    if (made) { this.metroCells.delete(key); this.metroCells.set(key, made); return made; }
    const sheet = this.sheets.get(sheetId);
    if (!sheet) return null;
    const size = this.cell, sx = frame % 6 * size, sy = Math.floor(frame / 6) * size;
    made = document.createElement('canvas'); made.width = made.height = size;
    const c = made.getContext('2d');
    c.filter = 'hue-rotate(' + hue + 'deg) saturate(' + saturation + ')';
    c.drawImage(sheet.atlas, sx, sy, size, size, 0, 0, size, size);
    c.filter = 'none';
    if (!this.metroScratch) { this.metroScratch = document.createElement('canvas'); this.metroScratch.width = this.metroScratch.height = size; }
    const m = this.metroScratch.getContext('2d', { willReadFrequently: true });
    m.clearRect(0, 0, size, size);
    m.drawImage(sheet.atlas, sx, sy, size, size, 0, 0, size, size);
    const d = m.getImageData(0, 0, size, size), a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      const r = a[i], v = a[i + 1], b = a[i + 2], neutral = Math.max(r, v, b) - Math.min(r, v, b) < 35, skin = r > 55 && r >= v * .96 && v > b * 1.02 && r - v < 80;
      if (!neutral && !skin) a[i + 3] = 0;
    }
    m.putImageData(d, 0, 0);
    c.drawImage(this.metroScratch, 0, 0);
    this.metroCells.set(key, made);
    if (this.metroCells.size > this.metroCellLimit) this.metroCells.delete(this.metroCells.keys().next().value);
    return made;
  },

  prepareAtlas(image, key) {
    if (image.width !== 1536 || image.height !== 1024) throw Error('Expected 1536x1024 anime atlas');
    const atlas = document.createElement('canvas'), cell = this.cell;
    atlas.width = cell * 6; atlas.height = cell * 4;
    const c = atlas.getContext('2d', { willReadFrequently: true });
    const motion = key.endsWith('-motion'), throwing = key.endsWith('-throw'), dash = key.startsWith('dash-');
    const register = key.startsWith('mook-') || this.columns.includes(key.split('-')[0]);
    const marks = [];
    for (let frame = 0; frame < 24; frame++) {
      const col = frame % 6, row = Math.floor(frame / 6);
      // Full 64px bleed preserves long blades, capes and horizontal defeats. Components
      // of neighboring poses are removed below; never crop at the nominal 256px cell edge.
      const sourceFrame = frame;
      if (key === 'fx-fire' || key === 'maw' || key.endsWith('-locomotion')) {
        // VFX cells contain complete figures. Bleeding the previous row imports a second burning body,
        // especially above the low, lying-down poses. Keep exactly one 256px source cell.
        // The walk / run sheets are authored inside their cells with a 6px margin, so they take the same path.
        c.drawImage(image, col * 256, row * 256, 256, 256,
          col * cell + this.gutter, row * cell + this.gutter, 256, 256);
      } else {
        c.drawImage(image, sourceFrame % 6 * 256 - this.gutter, Math.floor(sourceFrame / 6) * 256 - this.gutter, cell, cell,
          col * cell, row * cell, cell, cell);
      }
      const effects = key.startsWith('rise-') || key.startsWith('fx-') ? true : dash ? frame >= 12 && frame <= 17 : motion ? [18,20,21,22].includes(frame) : !throwing && [12,14,15,16,17].includes(frame);
      // Titan uppercut15 otherwise captures detached rock chips from the neighboring rush16.
      const pixels = this.cleanCell(c, col * cell, row * cell, effects && !(key === 'titan' && frame === 15));
      // Measure once on the cleaned pixels already in memory. No canvas readback on a first hit or first step.
      if (register) marks.push(this.measureCell(pixels, this.pivotX));
    }
    if (register) this.marks.set(key, marks);
    return atlas;
  },

  cleanCell(ctx, x, y, keepEffects, effectRight = this.cell - this.gutter) {
    const size = this.cell, image = ctx.getImageData(x, y, size, size), pixels = image.data;
    const labels = new Int32Array(size * size), sizes = [0], centers = [null], queue = new Int32Array(labels.length);
    // Label opaque silhouettes, then preserve their original antialiased one-pixel fringe.
    // Generated alpha sometimes contains faint background haze; it must not connect every pose.
    for (let seed = 0; seed < labels.length; seed++) {
      if (labels[seed] || pixels[seed * 4 + 3] < 24) continue;
      const label = sizes.length;
      let read = 0, write = 1, sumX = 0, sumY = 0, edge = false; queue[0] = seed; labels[seed] = label;
      while (read < write) {
        const p = queue[read++], px = p % size, py = Math.floor(p / size);
        sumX += px; sumY += py;
        if (px === 0 || py === 0 || px === size - 1 || py === size - 1) edge = true;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (px + dx < 0 || px + dx >= size || py + dy < 0 || py + dy >= size) continue;
          const n = p + dy * size + dx;
          if (!labels[n] && pixels[n * 4 + 3] >= 24) { labels[n] = label; queue[write++] = n; }
        }
      }
      sizes.push(write);
      centers.push({ x: sumX / write, y: sumY / write, edge });
    }
    let largest = 0;
    for (let i = 1; i < sizes.length; i++) if (sizes[i] > sizes[largest]) largest = i;
    const keep = label => {
      if (!label) return false;
      if (label === largest) return true;
      const q = centers[label], g = this.gutter;
      return keepEffects && sizes[label] >= 32 && !q.edge && q.x >= g && q.x < effectRight && q.y >= g && q.y < size - g;
    };
    for (let p = 0; p < labels.length; p++) {
      if (keep(labels[p])) continue;
      let fringe = false;
      if (!labels[p] && pixels[p * 4 + 3]) {
        const px = p % size, py = Math.floor(p / size);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++)
          if (px + dx >= 0 && px + dx < size && py + dy >= 0 && py + dy < size && keep(labels[p + dy * size + dx])) fringe = true;
      }
      if (!fringe) pixels[p * 4 + 3] = 0;
    }
    ctx.putImageData(image, x, y);
    return pixels;
  },

  measureCell(data, pivotX) {
    const size = this.cell;
    let left = size, right = -1, top = size, bottom = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[(y * size + x) * 4 + 3] > 170) {
      if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; bottom = y;
    }
    if (bottom < 0) return null;
    const h = bottom - top, columns = new Uint16Array(size);
    let count = 0, seen = 0, hip = (left + right) / 2;
    for (let y = Math.round(top + h * .48); y <= Math.round(top + h * .66); y++)
      for (let x = left; x <= right; x++) if (data[(y * size + x) * 4 + 3] > 170) { columns[x]++; count++; }
    for (let x = left; x <= right && count; x++) { seen += columns[x]; if (seen * 2 >= count) { hip = x; break; } }
    return { hip: hip - pivotX, centre: (left + right) / 2 - pivotX, bottom: bottom - this.pivotY, h };
  },

  // Register a sole, not a bounding box. A runner in flight retains its authored lift, and a tumbling
  // body rotates around its centre. Equipment and attack effects are allowed to extend past the body.
  nudge(body, frame) {
    const sheet = this.marks.get(body + this.suffixOf(frame)), pose = sheet?.[frame % 24], ref = this.marks.get(body)?.[0];
    if (!pose || !ref) return null;
    const floor = 6, mook = body.startsWith('mook-');
    const limit = (v, max) => Math.max(-max, Math.min(max, v));
    if (frame >= 72) return { x: mook ? 0 : limit(ref.hip - pose.hip, 70), y: floor - sheet[0].bottom };
    if (frame === 19 || (frame >= 62 && frame <= 67)) {
      const centre = frame === 67 ? -96 : -118;
      return { x: limit(-pose.centre, 60), y: centre - (pose.bottom - pose.h / 2) };
    }
    if (frame === 20 || frame === 68 || frame === 69)
      return { x: -pose.centre, y: floor - pose.bottom };
    const air = frame === 7 || frame === 13 || frame === 38;
    const plant = frame === 6 || frame === 18 || frame === 21 || frame === 37 || frame === 41 ||
      frame === 42 || frame === 43 || frame === 47 || frame >= 70;
    // Do not move the waist of an intentional lunge all the way back to idle.
    const x = mook ? 0 : limit(ref.hip - pose.hip, plant || air ? 52 : 30);
    return { x, y: air ? 0 : floor - pose.bottom };
  },

  // Simulation owns the last few frames of altitude and the input-neutral settling timer.
  landingRow(actor, state, f) {
    if (!this.landing || actor.blockstun > 0 || actor.team === 1 || actor.weapon > 0) return -1;
    if (actor.landingTicks > 0 && (state === 'IDLE' || state === 'DASH_B'))
      return actor.landingTicks >= 4 ? 1 : actor.landingTicks >= 2 ? 2 : 3;
    if (state === 'WAKEUP' && f >= 11) return 3;
    const height = actor.z ?? (GROUND_Y - actor.y);
    if (!(height > 0) || actor.vy <= 0 || height > Math.max(18, actor.vy * 2.6)) return -1;
    if (state === 'JUMP' || state === 'DASH_B' || (state === 'ATK_J_L' && f > 10) ||
        (state === 'ATK_J_H' && f > 14) || (state === 'SP_2' && f > 20) || (state === 'SP_3' && f > 19)) return 0;
    return -1;
  },
  drawTransition(ctx, id, row, image = this.landing) {
    const col = this.columns.indexOf(id), scale = this.scaleFor(id);
    if (!image || row < 0 || col < 0) return false;
    ctx.drawImage(image, col * 320, row * 256, 320, 256,
      -Math.round(160 * scale), -Math.round(244 * scale), Math.round(320 * scale), Math.round(256 * scale));
    return true;
  },

  // The jump drawings have tucked feet already 30–55 screen pixels above the
  // standing pivot. Near the ground, adding that entire offset to the physics
  // step caused a second, abrupt jump at take-off and before the landing cel.
  // Ease into the authored tuck as altitude increases. Preserve the apex, the
  // original proportions, and the combat coordinates. A ghost uses its own y.
  liftCorrection(id, frame, motion, state, f) {
    const height = motion.z ?? (GROUND_Y - motion.y);
    if (!(height > 0)) return 0;
    if ((state === 'JUMP' || state === 'DASH_B') && (frame === 37 || frame === 41))
      return Math.round(Math.min(height, f === 0 ? 10 : 3));
    if (frame !== 7 && frame !== 38 && frame !== 13) return 0;
    const pose = this.marks.get(id + this.suffixOf(frame))?.[frame % 24];
    if (!pose) return 0;
    const gap = Math.max(0, (6 - pose.bottom) * this.scaleFor(id));
    const t = Math.max(0, Math.min(1, (126 - height) / 88));
    return Math.round(Math.min(frame === 13 ? 15 : 36, .82 * gap) * t * t * (3 - 2 * t));
  },

  frame(id, state, f, tick, blocking, vy = 0) {
    if (blocking && !state.startsWith('HIT')) return state === 'CROUCH' ? 6 : (tick < 3 ? 42 : 21);
    // VOLT 11 is a raised knee. TITAN 41 is a ground smash, not a normal crouch.
    const recover = id === 'volt' ? 0 : 11, low = id === 'titan' ? 37 : 41;
    // CELINE's 34 is a fully extended thrust and 35 is a neutral guard.
    const load = id === 'celine' ? 32 : 34;
    const phase = (windup, end, active, follow = 35) => f < Math.ceil(windup / 2) ? load : f < windup ? 8 :
      f <= end ? (f < windup + 4 ? active : follow) : f < end + 5 ? 36 : recover;
    switch (state) {
      // Independently painted idle cells vary in anatomy; cycling them makes the whole body pulse.
      case 'IDLE': return 0;
      case 'WALK_F': return [2, 28, 3, 29, 4, 30, 5, 31][Math.floor(f/3)%8];
      case 'WALK_B': return [31, 5, 30, 4, 29, 3, 28, 2][Math.floor(f/3)%8];
      case 'DASH_F': return [2, 3, 4, 5][Math.floor(f/4)%4];
      case 'DASH_B':
      case 'JUMP': return f < 2 && vy < 0 ? (id === 'celine' ? 41 : 37) : vy > 2 ? 38 : 7;
      case 'CROUCH': return f < 3 ? low : 6;
      case 'ATK_L': return f < 1 ? 32 : f < 3 ? 8 : f < 6 ? 9 : f <= 7 ? 33 : f < 11 ? 36 : recover;
      case 'ATK_H':
      case 'ATK_F_H': {
        const start = state === 'ATK_H' ? 6 : 8, end = start + 7;
        // VOLT chambers the kicking leg on both sides of contact, never as an idle.
        if (id === 'volt') return f < start - 3 ? 32 : f < start ? 11 : f <= end ? 10 :
          f < end + 4 ? 11 : f < end + 7 ? 36 : 0;
        return phase(start, end, 10, id === 'celine' ? 34 : 35);
      }
      case 'ATK_C_L': return f < 3 ? 6 : f <= 7 ? 12 : f < 11 ? low : 6;
      case 'ATK_C_H': return f < 4 ? low : f < 7 ? 6 : f <= 14 ? 12 : f < 20 ? low : 6;
      case 'ATK_J_L': return f < 3 ? 7 : f <= 10 ? 13 : vy > 2 ? 38 : 7;
      case 'ATK_J_H': return f < 5 ? 7 : f <= 14 ? 13 : vy > 2 ? 38 : 7;
      case 'THROW': return phase(5, 13, 22, 22);
      // 14 includes a painted flash/projectile. Release it promptly once the
      // simulation's projectile has left the hand instead of leaving a second one.
      case 'SP_1': return f < 5 ? 8 : f < 11 ? 44 : f < 14 ? 14 : f < 22 ? 36 : recover;
      case 'SP_2':
        if (id === 'kagura' || id === 'ayame') return f > 20 ? (vy > 2 ? 38 : 7) : phase(5, 20, 15, 15);
        // Advance the rush from its own start. VOLT's three contacts are on 5, 9 and 15.
        if (f >= 5 && f <= 20) return id === 'volt'
          ? (f < 9 ? 39 : f < 15 ? 40 : 16) : (f < 9 ? 39 : f < 13 ? 16 : 40);
        return phase(5, 20, 16);
      case 'SP_3':
        if (id === 'volt' && f > 19) return vy > 2 ? 38 : 7;
        return phase(id === 'titan' ? 7 : 6, 19,
        { kagura: 16, volt: 15, freya: 17, titan: 22, ayame: 16, celine: 17 }[id],
        { kagura: 40, volt: 15, freya: 46, titan: 22, ayame: 40, celine: 46 }[id]);
      case 'SUPER': return f < 3 ? 45 : f < 5 ? 8 : f < 12 ? 17 : f < 18 ? (id === 'celine' ? 9 : 35) :
        f < 24 ? 10 : f <= 30 ? 46 : f < 37 ? 36 : recover;
      case 'BURST': return f < 3 ? low : f < 6 ? 45 : f < 14 ? 17 : f < 20 ? 46 : 21;
      case 'HIT_STAND': return f < 6 ? 18 : 43;
      case 'HIT_AIR': return 19;
      case 'KNOCKDOWN': return 20;
      case 'WAKEUP': return f < 2 ? 20 : f < 6 ? 70 : f < 11 ? 47 : recover;
      case 'VICTORY': return 23;
      default: return 0;
    }
  },

  pose(fighter, state, f, silhouette, motion = fighter) {
    const id = fighter.data.id;
    const throwFrame = !silhouette ? ThrowMotion.sprite(fighter,state,f) : null;
    if (throwFrame != null) return throwFrame;
    const blocking = !silhouette && fighter.blockstun > 0;
    const walking = state === 'WALK_F' || state === 'WALK_B';
    if (!blocking && walking && fighter.walkCell) return fighter.walkCell(state === 'WALK_B');
    if (!blocking && !fighter.walkCell && (walking || state === 'DASH_F') && this.sheets.has(id + '-locomotion')) {
      const step = Math.floor((motion.gait ?? f) / 3) % 8;
      return (walking ? 72 : 84) + (state === 'WALK_B' ? (8 - step) % 8 : step);
    }
    // A street punk using VOLT's stats has a painted punch follow-through of its own.
    const body = fighter.mook ? 'mook' : id;
    return this.frame(body, state, walking ? motion.gait ?? f : f, motion.animTick - (fighter.guardTick ?? -10), blocking, motion.vy);
  },

  draw(fighter, ctx, x, y, facing, state, f, silhouette, motion = fighter) {
    const id = fighter.data.id;
    let frame = this.pose(fighter, state, f, silhouette, motion);
    const suffix = this.suffixOf(frame);
    let sheet = this.sheets.get(id + suffix);
    if(!sheet && frame>=48){frame=state==='HIT_AIR'?19:state==='KNOCKDOWN'?20:state==='WAKEUP'?47:22;sheet=this.sheets.get(id+(frame>=24?'-motion':''));}
    if (!sheet && frame >= 24) {
      frame = [0,1,1,0,2,3,4,5,8,9,8,10,11,7,7,16,16,6,21,18,14,8,17,6][frame - 24];
      sheet = this.sheets.get(id);
    }
    if (!sheet) return false; // The previous procedural renderer remains a decode-failure fallback.
    // Optional clothing palette supplied by the side-scrolling mode; shared source atlases stay intact.
    // v3.35.0 A street enemy with a body of its own (palette.remap): cells it does not have are replaced first, and
    // its silhouette comes from its own sheet too.
    if (fighter.streetPalette && fighter.streetPalette.remap) frame = fighter.streetPalette.remap(frame);
    if (fighter.streetPalette && (!silhouette || fighter.streetPalette.remap)) sheet = fighter.streetPalette.get(this.suffixOf(frame)) || sheet;
    const metroId = !silhouette && fighter.metroHue !== undefined ? id + this.suffixOf(frame) : null;
    const body = fighter.streetPalette?.mook || id;
    const nudge = this.nudge(body, frame);
    const lift = this.liftCorrection(body, frame, motion, state, f);
    // These two shoulder-lift drawings were authored with the head on the
    // opposite side. Correct only this cel, not the character's actual facing.
    const reverseLift = frame === 63 && (body === 'freya' || body === 'celine');
    frame %= 24;
    const tick = fighter.animTick;
    const cell = this.cell;
    const scale = this.scaleFor(id);
    // Full-resolution source anchor. Shared across frames: no bounding-box recentering/jitter.
    const { pivotX, pivotY } = this;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(reverseLift ? -facing : facing, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // In a clinch both silhouettes overlap. Fading the foreground fighter made the
    // opponent's limbs show through their body during the catch and the first knee.
    if (!silhouette && fighter.invuln > 0 && state !== 'DROP' && state !== 'THROWING' && Math.floor(tick / 3) % 2) ctx.globalAlpha *= 0.72;
    const hitFlash = !silhouette && fighter.flashTimer > 0 && fighter.flashTimer % 4 < 2;
    const blueBurn = !silhouette && fighter.blueBurnTicks > 0;
    const extraFilter = blueBurn ? 'hue-rotate(175deg) saturate(2.4) brightness(1.15)' : hitFlash ? 'brightness(1.48)' : '';
    if (blueBurn) { ctx.shadowColor = '#29d8ff'; ctx.shadowBlur = 16; }
    // v3.33.0 Hue-shifted enemies of stages 4-5: the recoloured cell comes from a cache (metroCell). Until v3.32.0 every
    // such enemy was drawn through a canvas filter on every frame (38 ms per frame on the stage 4 platform).
    const metroCell = metroId ? this.metroCell(metroId, frame, fighter.metroHue, fighter.metroSaturation || 1) : null;
    if (extraFilter) ctx.filter = extraFilter;
    const holding = fighter.team === 0 && fighter.state === 'HOLD' && state === 'THROWING';
    if (!silhouette && (holding ? this.drawTransition(ctx, id, fighter.clinchRow ?? 1, this.clinch) :
        this.drawTransition(ctx, id, this.landingRow(fighter, state, f)))) {
      ctx.restore();
      return true;
    }
    if (nudge) ctx.translate(Math.round(nudge.x * scale), Math.round(nudge.y * scale) + lift);
    if (metroCell) ctx.drawImage(metroCell, 0, 0, cell, cell,
      -Math.round(pivotX * scale), -Math.round(pivotY * scale), Math.round(cell * scale), Math.round(cell * scale));
    else ctx.drawImage(silhouette ? sheet.ghost : sheet.atlas,
      (frame % 6) * cell, Math.floor(frame / 6) * cell, cell, cell,
      -Math.round(pivotX * scale), -Math.round(pivotY * scale), Math.round(cell * scale), Math.round(cell * scale));
    ctx.restore();
    return true;
  }
};
FighterSprites.load(SPRITE_SOURCES);
