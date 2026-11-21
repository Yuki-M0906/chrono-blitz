// v3.0 anime characters / v2.5 scenery. Visual layer only. No combat state, RNG, input, AI, audio or hitboxes are changed here.
const BeltArt = {
  images: new Map(),
  boards: new Map(),
  factoryBoards: new Map(),
  metroBoards:new Map(), resortBoards:new Map(), resortWater:new Map(), beachSheets:new Map(), beachPalettes:new Map(), beachDecor:[],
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
          if (id.startsWith('district-')) this.prepareBoard(Number(id.slice(-1)), img, entry.horizon);
          else if (id.startsWith('metro-')) this.prepareMetroBoard(Number(id.slice(-1)),img,entry.horizon);
          else if (id.startsWith('resort-')) { const n=Number(id.slice(-1));this.prepareBoard(n,img,entry.horizon,this.resortBoards);this.prepareResortWater(n); }
          else if(id==='subway-train'){
            const cc=document.createElement('canvas');cc.width=img.width;cc.height=img.height;const g=cc.getContext('2d');g.drawImage(img,0,0);
            const top=this.bounds(g,0,0,img.width,img.height/2);
            this.trainFrames=[top,this.bounds(g,0,img.height/2,img.width,img.height/2)];this.trainBounds=top;
          }
          else if(id==='beach-decor')this.prepareBeachDecor(img);
          else if(id.startsWith('beach-')&&id.endsWith('-walk'))this.beachSheets.set(id.slice(6),this.prepareWalkAtlas(img,96));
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
          else if (id.startsWith('v3280-wp-')) this.weaponSheets.set(id.slice(9), img);
          else if (id.startsWith('v3290-hold-')) this.weaponHoldSheets.set(id.slice(11), img);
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

  prepareDash(id, image) {
    this.dashSheets.set(id, FighterSprites.prepareAtlas(image, 'dash-' + id));
  },

  dashFrame(actor) {
    if (actor.state === 'STREET_DASH') return Math.floor(actor.f / 3) % 8;
    if (actor.state !== 'DASH_ATTACK') return null;
    const d = STREET.dash;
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
    if (run) { f = this.runCell(actor.f); image = run.atlas; nudge = this.heroNudge(actor.data.id, '-locomotion', f, 'DASH_F'); }
    c.save(); c.scale(actor.facing, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    if (actor.invuln > 0 && Math.floor(actor.animTick / 3) % 2) c.globalAlpha *= .72;
    if (actor.flashTimer > 0 && actor.flashTimer % 4 < 2) c.filter = 'brightness(1.48)';
    if (nudge) c.translate(Math.round(nudge.x * scale), Math.round(nudge.y * scale));
    const draw = offset => c.drawImage(image, f % 6 * cell, Math.floor(f / 6) * cell, cell, cell,
      -Math.round(FighterSprites.pivotX * scale) + offset, -Math.round(FighterSprites.pivotY * scale), Math.round(cell * scale), Math.round(cell * scale));
    const alpha = c.globalAlpha;
    if (actor.state === 'STREET_DASH' || actor.f <= STREET.dash.until) {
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
  prepareWalkAtlas(image, left) {
    const c=document.createElement('canvas'),cell=FighterSprites.cell; c.width=cell*6; c.height=cell*4;
    const g=c.getContext('2d',{willReadFrequently:true});
    for(let f=0;f<24;f++) g.drawImage(image,f%6*256,Math.floor(f/6)*256,256,256,f%6*cell+left,Math.floor(f/6)*cell+64,256,256);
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
    const keys=[[0,0],[2,41],[4,6],[5,34],[6,15],[9,37],[10,8],[12,15],
      [15,37],[16,8],[18,15],[27,7],[31,38],[35,41],[39,11],[42,0]];
    let frame=0; for(const [at,pose] of keys) { if(t<at)break;frame=pose; } return frame;
  },
  drawRisingBody(actor, c) {
    const frame=this.risingBodyFrame(actor.f), sheet=FighterSprites.sheets.get(actor.data.id+(frame>=24?'-motion':''));
    if(!sheet) return false;
    const cell=FighterSprites.cell,scale=FighterSprites.scaleFor(actor.data.id),f=frame%24;
    c.save(); c.scale(actor.facing,1); c.imageSmoothingEnabled=true;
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
    if (actor.state !== 'DASH_ATTACK' || actor.f > STREET.dash.until + 5) return;
    const alpha = actor.f < STREET.dash.active ? .45 : actor.f > STREET.dash.until ? .55 : .9;
    this.drawAction('fx-fire', 18 + Math.floor(actor.f / 2) % 6, actor, c, 24, -12, alpha);
  },

  prepareMetroBoard(index,image,horizon){
    const board=document.createElement('canvas');board.width=1920;board.height=641;
    const c=board.getContext('2d'),split=Math.round(image.height*horizon);
    c.drawImage(image,0,0,image.width,split,0,0,1920,440);
    c.drawImage(image,0,split,image.width,image.height-split,0,440,1920,201);
    this.metroBoards.set(index,board);
  },
  prepareBoard(index, image, horizon = .685, boards = this.boards) {
    const board = document.createElement('canvas');
    board.width = this.boardWidth; board.height = this.floorBottom;
    const c = board.getContext('2d'), split = Math.round(image.height * horizon);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    // Pin the painted curb to the existing depth plane. Buildings never change the playable bounds.
    c.drawImage(image, 0, 0, image.width, split, 0, 0, board.width, this.curbY);
    c.drawImage(image, 0, split, image.width, image.height - split, 0, this.curbY, board.width, board.height - this.curbY);
    if (index > 0 && boards!==this.resortBoards && boards!==this.metroBoards) {
      c.globalCompositeOperation = 'destination-in';
      const blend = c.createLinearGradient(0, 0, 192, 0);
      blend.addColorStop(0, 'rgba(0,0,0,0)'); blend.addColorStop(1, 'rgba(0,0,0,1)');
      c.fillStyle = blend; c.fillRect(0, 0, board.width, board.height);
    }
    boards.set(index, board);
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
    c.drawImage(
      sheet,
      col * cell, row * cell, cell, cell,
      -Math.round(FighterSprites.pivotX * scale),
      -Math.round(FighterSprites.pivotY * scale),
      Math.round(cell * scale),
      Math.round(cell * scale)
    );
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

  prepareResortWater(index) {
    const source=this.resortBoards.get(index),water=document.createElement('canvas');water.width=source.width;water.height=source.height;
    const c=water.getContext('2d',{willReadFrequently:true});c.drawImage(source,0,0);const d=c.getImageData(0,0,water.width,water.height);
    for(let y=0;y<water.height;y++)for(let x=0;x<water.width;x++){
      const i=(y*water.width+x)*4,r=d.data[i],g=d.data[i+1],b=d.data[i+2];
      const ocean=y>215&&y<420&&x>(index===3?700:390)&&g>105&&b>120&&r<g*.83;
      if(!ocean)d.data[i+3]=0;
    }c.putImageData(d,0,0);this.resortWater.set(index,water);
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
    const t=s.tick;c.save();c.fillStyle='#a8e8ff';c.fillRect(0,0,W,H);c.translate(-Math.round(s.camera),0);
    for(const i of [s.area]){
      const x=s.stage.areas[i].left; // Same world origin as actors, props and collision bounds.
      c.save();c.beginPath();c.rect(s.camera,0,W,641);c.clip();
      c.drawImage(this.resortBoards.get(i),x,0);
      const water=this.resortWater.get(i);
      // Move only the water pixels: boats, rails and architecture remain anchored.
      for(let y=216;y<420;y+=4){const shift=Math.sin(t*.045+y*.09+i)*2.8;c.drawImage(water,0,y,1432,4,x+shift,y,1432,4);}
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.22+.12*Math.sin(t*.04+i);
      for(let n=0;n<14;n++){const wx=x+550+n*51,wy=280+(n*31)%115;const blink=Math.max(0,Math.sin(t*.06+n));c.fillStyle='rgba(230,255,255,'+blink+')';c.fillRect(wx+Math.sin(t*.02+n)*7,wy,8+blink*12,1);}
      c.restore();
      c.save();c.translate(x+30,-18);c.rotate(Math.sin(t*.025+i)*.045);this.drawBeachDecor(c,0,0,0,200,220);c.restore();
      c.save();c.translate(x+1260,-22);c.rotate(-Math.sin(t*.027+i)*.05);this.drawBeachDecor(c,1,-170,0,200,220);c.restore();
      if(i===4){for(let j=0;j<2;j++){c.save();c.translate(x+350+j*320,90);c.transform(1,0,Math.sin(t*.04+j)*.045,1,0,0);this.drawBeachDecor(c,4+j,0,0,65,160);c.restore();}}
      c.restore();
    }
    c.restore();c.save();
    for(let j=0;j<3;j++){const x=(t*(.8+j*.18)+j*440)%(W+140)-70,y=150+j*35+Math.sin(t*.02+j)*12;this.drawBeachDecor(c,Math.floor(t/12+j)%2?2:3,x,y,46,30);}
    c.restore();return true;
  },
  lifeBeat(tick, spans) {
    let total=0;
    for(const span of spans) total+=span[1];
    let t=(tick|0)%Math.max(1,total);
    for(const [frame,len] of spans){ if(t<len) return frame; t-=len; }
    return spans[0][0];
  },
  twinMotionFrame(a) {
    // Each motion row is one weapon attack. Hold the extended pose across that
    // mode's hit frames, and visit every local frame of the row around them.
    const mode=a.twinMode, pattern=a.twinPattern|0, f=a.f|0;
    const row=mode==='spear'?(pattern===2?3:1):mode==='parasol'?(pattern===2?3:1):mode==='tonfa'?2:(pattern===2?2:0);
    const base=row*6;
    if(a.state==='TWIN_WINDUP'){
      const coil=((a.windup|0)-f)<=12;
      return base+(coil?1:0);
    }
    if(mode==='tonfa') return base+(f<8?2:f<32?3:f<46?4:5);
    if(mode==='spear'&&pattern===2) return base+(f<8?2:f<24?3:f<42?4:5);
    if(mode==='spear') return base+(f<10?2:f<24?3:f<42?4:5);
    if(mode==='rings'){
      const volley=(f>=4&&f<14)||(f>=18&&f<28)||(f>=32&&f<42);
      if(volley) return base+2;
      if(f>=50) return base+5;
      if((f>=14&&f<18)||(f>=42&&f<50)) return base+4;
      return base+3;
    }
    if(pattern===2){
      if(f<10) return base+2;
      if(f<24) return base+3;
      if(f<40) return base+4;
      return base+5;
    }
    return base+(f<10?2:f<26?3:f<42?4:5);
  },
  resortPose(a) {
    if(a.twin&&['TWIN_WINDUP','TWIN_ATTACK'].includes(a.state)) return [a.resort+'-motion',this.twinMotionFrame(a)];
    if(a.armored&&['CHARGE','SLAM'].includes(a.state))return ['warlord',a.state==='CHARGE'?9+Math.floor(a.f/5)%3:a.f<20?12:a.f<32?15:11];
    // Every life-sheet cell belongs to a state the actor actually enters.
    // Walk phase is a.gait, which restarts when a step begins. Strikes rotate
    // across attacks. Hit timing and damage stay on the caller.
    const life=a.resort+'-life';
    if(this.beachSheets.has(life)){
      const tick=a.animTick|0, af=a.f|0;
      if(a.dead||a.state==='DEAD') return [life, af<8?22:23];
      if(a.state==='KNOCKDOWN') return [life, af<12?22:23];
      // Knee rise is only on the base sheet. Stumble (life 21) leads into it.
      if(a.state==='WAKEUP') return af<4?[life,23]:af<7?[life,21]:af<11?[a.resort,21]:[life,0];
      if(a.state==='GRABBED'){
        if((a.throwFrame|0)>=62||a.z>24) return [life,22];
        if((a.throwFrame|0)===61) return [life,18];
        if(af<6) return [life,18];
        if(af<12) return [life,19];
        return [a.resort,18];
      }
      if(a.state==='HIT_AIR') return [life, af<6?20:af<12?21:22];
      if(a.state==='HIT_STAND') return [life, af<7?18:af<13?19:20];
      if(a.state==='WINDUP') return [life, af<Math.floor((a.windup||24)*.55)?12:13];
      if(a.state==='ATK_H'){
        const strike=[14,15,16][(a.strike|0)%3];
        return [life, af<4?13:af<16?strike:af<24?17:0];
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
          const spans=a.enraged
            ?[[2,40],[3,12],[2,28],[12,18],[13,16],[14,20],[15,20],[16,20],[17,18],[5,24]]
            :[[0,32],[1,36],[3,12],[4,36],[5,40],[2,18],[12,18],[13,16],[14,20],[15,20],[16,20],[17,18]];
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
    if (this.anchorCache.has(key)) return this.anchorCache.get(key);
    const cell = FighterSprites.cell, c = canvas.getContext('2d', { willReadFrequently: true }), cells = [];
    for (let f = 0; f < 24; f++) {
      const d = c.getImageData(f % 6 * cell, Math.floor(f / 6) * cell, cell, cell).data;
      let left = cell, right = -1, top = cell, bottom = -1;
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) if (d[(y * cell + x) * 4 + 3] > 170) {
        if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y;
      }
      if (bottom < 0) { cells.push(null); continue; }
      const h = bottom - top, columns = new Uint16Array(cell); let count = 0;
      for (let y = Math.round(top + h * .48); y <= Math.round(top + h * .66); y++)
        for (let x = 0; x < cell; x++) if (d[(y * cell + x) * 4 + 3] > 170) { columns[x]++; count++; }
      let hip = (left + right) / 2, seen = 0;
      for (let x = 0; x < cell && count; x++) { seen += columns[x]; if (seen * 2 >= count) { hip = x; break; } }
      cells.push({ hip: hip - pivotX, centre: (left + right) / 2 - pivotX, bottom: bottom - FighterSprites.pivotY, h });
    }
    this.anchorCache.set(key, cells);
    return cells;
  },
  // Shift (in source pixels) that puts this cell's body over the idle pose's body. Upright poses align hips.
  // Walk sheets have one sole line of their own: put cell 0's soles where the idle pose stands (source px).
  resortWalkDrop(id) {
    if (!id.endsWith('-walk')) return 0;
    const name = id.slice(0, -5), sheet = this.beachSheets.get(id), px = FighterSprites.pivotX + 32;
    const life = this.beachSheets.get(name + '-life'), base = this.beachSheets.get(name);
    const ref = (life ? this.cellAnchors('beach-' + name + '-life', life, px)[0] : null) || (base ? this.cellAnchors('beach-' + name, base, px)[0] : null);
    const own = sheet ? this.cellAnchors('beach-' + id, sheet, px)[0] : null;
    return ref && own ? ref.bottom - own.bottom : 0;
  },
  resortNudge(id, f) {
    const sheet = this.beachSheets.get(id), base = this.beachSheets.get(id.replace(/-(life|motion|walk)$/, ''));
    if (!sheet || !base) return 0;
    const px = FighterSprites.pivotX + 32, cellInfo = this.cellAnchors('beach-' + id, sheet, px)[f];
    const life = this.beachSheets.get(id.replace(/-(life|motion|walk)$/, '') + '-life');
    const ref = (life ? this.cellAnchors('beach-' + id.replace(/-(life|motion|walk)$/, '') + '-life', life, px)[0] : null) ||
      this.cellAnchors('beach-' + id.replace(/-(life|motion|walk)$/, ''), base, px)[0];
    if (!cellInfo || !ref) return 0;
    const upright = cellInfo.h > ref.h * .75;
    return Math.max(-90, Math.min(90, ref.hip - (upright ? cellInfo.hip : cellInfo.centre)));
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
    const sheet = FighterSprites.sheets.get(id + suffix), idle = FighterSprites.sheets.get(id);
    if (!sheet || !idle) return null;
    const cellInfo = this.cellAnchors('hero-' + id + suffix, sheet.atlas, FighterSprites.pivotX)[f];
    const cells = this.cellAnchors('hero-' + id, idle.atlas, FighterSprites.pivotX), ref = cells[0];
    if (!cellInfo || !ref) return null;
    // One sole line for every character (source px below the pivot). Attack cells already sit within a few px of it;
    // TITAN's idle and walk cells were drawn up to 13 px low, so he sank and rose whenever he started or stopped.
    const floor = 6;
    // The walk / run sheet has one sole line of its own; cells that are higher are the flight phase of the run.
    if (suffix === '-locomotion') return { x: Math.max(-70, Math.min(70, ref.hip - cellInfo.hip)), y: floor - (this.cellAnchors('hero-' + id + suffix, sheet.atlas, FighterSprites.pivotX)[0]?.bottom ?? floor) };
    return { x: Math.max(-70, Math.min(70, ref.hip - cellInfo.hip)), y: Math.max(-14, Math.min(14, floor - cellInfo.bottom)) };
  },
  drawResortActor(a,c) {
    const [id,f]=this.resortPose(a),image=this.beachPalette(id,a.resortHue||0);if(!image)return false;
    const cell=FighterSprites.cell,k=FighterSprites.scaleFor(a.data.id);c.save();c.scale(a.facing,1);c.imageSmoothingEnabled=true;
    if(id.endsWith('-walk')) c.translate(0, Math.round(this.resortWalkDrop(id)*k));
    else if(a.state==='WALK_F'){
      const who=a.resort;
      const passing=(who==='coral'&&f===7)||(who==='azure'&&(f===7||f===9))||(who==='misha'&&f===9);
      const bob=f===11?-2:(passing?1:0);
      if(bob) c.translate(0, bob);
    }
    if(a.invuln>0&&Math.floor(a.animTick/3)%2)c.globalAlpha*=.72;
    if(a.blueBurnTicks>0){c.filter='hue-rotate(175deg) saturate(2.6) brightness(1.15)';c.shadowColor='#29d8ff';c.shadowBlur=18;}
    else if(a.burnTicks>0){c.filter='sepia(.8) saturate(3)';c.shadowColor='#ff671c';c.shadowBlur=16;}
    else if(a.flashTimer>0&&a.flashTimer%4<2){c.filter='brightness(1.48)';}
    c.drawImage(image,f%6*cell,Math.floor(f/6)*cell,cell,cell,Math.round((this.resortNudge(id,f)-(FighterSprites.pivotX+32))*k),-FighterSprites.pivotY*k,cell*k,cell*k);c.restore();return true;
  },
  drawMetroWindowScenery(s, c, x, i) {
    // High-speed underground subway tunnel scenery scrolling through every carriage window pane,
    // plus a 3D-perspective rushing front tunnel in the driver cab windshield!
    const travel = s.metroTravel(), brake = s.metroBrakeSpeed();
    const speedRatio = s.metroEvent?.kind === 'stop' ? brake : 1;
    const scroll = travel * 22;
    const sideWindows = i === 1
      ? [[0, 206, 92, 96], [168, 214, 44, 90], [250, 214, 44, 90], [398, 205, 220, 99], [688, 214, 42, 90], [772, 214, 42, 90], [916, 205, 216, 99], [1202, 214, 42, 90], [1286, 214, 42, 90], [1430, 205, 174, 99]]
      : [[54, 194, 366, 118], [585, 208, 60, 106], [689, 208, 60, 106], [882, 194, 298, 118], [1794, 204, 68, 100]];
    const frontWindow = i === 1 ? [1788, 212, 104, 80] : [1426, 192, 206, 90];

    c.save();
    // Clip to all side window panes in one compound path
    c.beginPath();
    for (const [wx, wy, ww, wh] of sideWindows) c.rect(x + wx, wy, ww, wh);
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
      const isAmber = idx % 3 === 0, art = lampArt[isAmber ? 0 : 1];
      c.save(); c.translate(lx, 0);
      c.fillStyle = art.lg;
      c.fillRect(-streakW, isAmber ? 222 : 208, streakW * 1.5, isAmber ? 11 : 9);
      c.fillStyle = art.wash;
      c.fillRect(-90, 195, 180, 118);
      c.restore();
    }

    // Emergency brake wheel sparks flashing up outside the windows
    const ev = s.metroEvent;
    if (ev?.kind === 'stop' && !ev.swapped && ev.f >= ev.brakeAt && ev.f < ev.stopAt) {
      const v = s.metroBrakeSpeed();
      for (let n = 0; n < 7; n++) {
        const h = Math.sin((ev.f * 7 + n) * 12.9898) * 43758.5453, r = h - Math.floor(h);
        if (r < 0.55 * v + 0.12) {
          const sx = x + 30 + ((n * 397 + ev.f * 53) % 1650);
          const g = c.createLinearGradient(0, 314, 0, 200);
          g.addColorStop(0, 'rgba(255,178,76,' + (0.65 * v + 0.14) + ')');
          g.addColorStop(1, 'rgba(255,140,40,0)');
          c.fillStyle = g;
          c.fillRect(sx, 200, 48 + r * 120, 114);
        }
      }
    }

    // Subtle dirty subway glass reflection & spiderweb crack lines preserved cleanly over the rushing scenery
    for (const [wx, wy, ww, wh] of sideWindows) {
      if (x + wx + ww < seeLo || x + wx > seeHi) continue;
      const sheen = c.createLinearGradient(x + wx, wy, x + wx + ww, wy + wh);
      sheen.addColorStop(0, 'rgba(180,215,235,0.10)');
      sheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
      sheen.addColorStop(1, 'rgba(10,18,28,0.18)');
      c.fillStyle = sheen;
      c.fillRect(x + wx, wy, ww, wh);
      c.strokeStyle = 'rgba(215,235,245,0.22)';
      c.lineWidth = 1;
      c.strokeRect(x + wx + 1, wy + 1, ww - 2, wh - 2);
    }
    c.restore();

    // Front Driver Cab Windshield: 3D-perspective rushing tunnel arches & tracks!
    const [fx, fy, fw, fh] = frontWindow;
    c.save();
    c.beginPath();
    c.rect(x + fx, fy, fw, fh);
    c.clip();
    c.fillStyle = '#040810';
    c.fillRect(x + fx, fy, fw, fh);
    const vpx = x + fx + fw * 0.54, vpy = fy + fh * 0.56;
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
    // Distant crimson signal beacon inside tunnel
    const pulse = 0.65 + 0.35 * Math.sin(s.tick * 0.14);
    const sig = c.createRadialGradient(vpx + fw * 0.22, vpy - fh * 0.14, 1, vpx + fw * 0.22, vpy - fh * 0.14, 16);
    sig.addColorStop(0, 'rgba(255,90,70,' + pulse + ')');
    sig.addColorStop(1, 'rgba(255,40,30,0)');
    c.fillStyle = sig;
    c.fillRect(vpx + fw * 0.22 - 16, vpy - fh * 0.14 - 16, 32, 32);
    c.restore();
  },
  drawMetroStreet(s,c) {
    if(!this.metroBoards.size)return false;
    c.save();c.fillStyle='#080d14';c.fillRect(0,0,W,H);
    const swayY=(s.area===1||s.area===2)&&(!s.metroEvent||s.metroBrakeSpeed()>0.05)?Math.sin(s.metroTravel()*0.26)*1.1*s.metroBrakeSpeed():0;
    c.translate(-Math.round(s.camera),Math.round(swayY));
    for(const i of [s.area]){const x=s.areaData().left,board=this.metroBoards.get(i);if(!board)continue;
      c.save();c.beginPath();c.rect(s.camera,0,W,641);c.clip();c.drawImage(board,x,0);
      if(i===1||i===2) this.drawMetroWindowScenery(s, c, x, i);
      if(i===4){const image=this.images.get('arena-crowd');if(image)for(let tier=0;tier<3;tier++){
        const width=[150,180,220][tier],height=328*width/768,base=[170,270,355][tier];
        for(let j=0;j<Math.ceil(1920/width)+1;j++){const frame=Math.floor(s.tick/12+j+tier)%4;
          c.drawImage(image,frame%2*768,Math.floor(frame/2)*512+88,768,328,x+j*width-25,base-height,width,height);
        }
      }}
      c.restore();
    }c.restore();return true;
  },
  drawStreet(street, c) {
    if(street.stageIndex===3)return this.drawMetroStreet(street,c);
    if(street.stageIndex===2)return this.drawResortStreet(street,c);
    const boards = street.stageIndex === 1 ? this.factoryBoards : this.boards;
    if (boards.size !== 5) return false;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#101924'; c.fillRect(0, 0, W, H);
    c.translate(-Math.round(street.camera), 0);
    for (let i = 0; i < 5; i++) {
      const x = i * 1240 - 96;
      if (x > street.camera + W || x + this.boardWidth < street.camera) continue;
      c.drawImage(boards.get(i), x, 0);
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
      for (let i = 0; i < 48; i++) {
        const x = (i * 173 + Math.sin(t * .03 + i) * 28 + t * .25) % W;
        const y = 641 - ((i * 97 + t * (1.1 + (i % 3) * .35)) % 641);
        const r = 1.1 + (i % 3) * .55;
        c.fillStyle = i % 3 === 0 ? 'rgba(255,214,112,.52)' : 'rgba(255,126,52,.38)';
        c.beginPath(); c.arc((x + W) % W, y, r, 0, Math.PI * 2); c.fill();
      }
    } else {
      c.strokeStyle = 'rgba(176,207,223,.17)'; c.lineWidth = 1;
      for (let i = 0; i < 62; i++) {
        const x = (i * 173 + t * 2) % W, y = (i * 91 + t * 8) % 641;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 14); c.stroke();
      }
    }
    c.restore(); return true;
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
    const thrown = ThrowMotion.sprite(actor, state, f);
    if (thrown !== null) return thrown;
    // Keep the boss's silhouette stable too; idle atlases differ in size and stance.
    if (state === 'IDLE') return 0;
    if (actor.state === 'WINDUP') return actor.plan === 'slam' ? 44 : 39;
    // Match the existing damage / sound event at SLAM frame 20 exactly.
    if (actor.state === 'SLAM') return f < 20 ? 44 : f < 33 ? 14 : f < 43 ? 47 : 11;
    if (state === 'WALK_F' && this.bossWalk) return 72 + this.enemyWalkCell('voss', actor.gait ?? f, actor.walkBack); // v3.21.0 [ANIM-219] IRON VOSS: eight-cell walk sheet
    if (state === 'WALK_F') return this.walkCell(actor.gait ?? f, actor.walkBack, this.walkHold + 1); // IRON VOSS: same four matching cells, a heavier pace
    return FighterSprites.frame('titan', state, f, actor.animTick, actor.blockstun > 0, actor.vy);
  },

  monsterPose(a) {
    const f=a.f, seq=(start,count,step)=>start+Math.min(count-1,Math.floor(f/step));
    if(a.dead) return ['maw-hurt',f<5?18:19];
    if(a.state==='KNOCKDOWN') return ['maw-hurt',f<5?18:19];
    if(a.state==='WAKEUP') return ['maw-hurt',20+Math.min(3,Math.floor(f/3))];
    if(a.state==='GRABBED') return ['maw-hurt',a.monsterHit==='rising'?6:a.throwFrame>=62?Math.min(17,a.throwFrame-48):a.throwFrame===61?13:12];
    if(a.state==='THROWING') return ['maw-hurt',seq(14,4,5)];
    if(a.state==='HIT_AIR') return ['maw-hurt',a.throwFlight?14+Math.min(3,Math.floor(f/4)):6+Math.min(5,Math.floor(f/4))];
    if(a.state==='HIT_STAND') return ['maw-hurt',a.monsterHitHeavy?3+Math.min(2,Math.floor(f/4)):Math.min(2,Math.floor(f/4))];
    if(a.state==='WINDUP') {
      if(a.plan==='breath') return ['maw-breath',Math.min(5,Math.floor(f/10))];
      if(a.plan==='slam') return ['maw-motion',6+Math.min(3,Math.floor(f*4/Math.max(1,a.windup)))];
      return ['maw-motion',18+Math.min(2,Math.floor(f*3/Math.max(1,a.windup)))];
    }
    if(a.state==='BREATH') return ['maw-breath',f<18?6+Math.floor(f/3):f<66?12+Math.floor((f-18)/4)%6:18+Math.min(5,Math.floor((f-66)/3))];
    if(a.state==='SLAM') return ['maw-motion',f<20?8+Math.min(1,Math.floor(f/10)):f<30?10:11];
    if(a.state==='CHARGE') return ['maw-motion',12+Math.floor(f/3)%6];
    if(a.state==='ATK_H') return ['maw-motion',18+Math.min(5,Math.floor(f/5))];
    if(a.state==='WALK_F'&&this.monsterAtlases.has('maw-walk')) return ['maw-walk',this.enemyWalkCell('maw',a.gait??a.animTick,a.walkBack)]; // v3.21.0 [ANIM-219]
    if(a.state==='WALK_F'){const step=Math.floor((a.gait??a.animTick)/5)%6;return ['maw-motion',a.walkBack?(6-step)%6:step];}
    return ['maw',0];
  },
  monsterFrame(a) { return this.monsterPose(a)[1]; },
  monsterFoot(actor) {
    const [id,frame]=this.monsterPose(actor);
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
