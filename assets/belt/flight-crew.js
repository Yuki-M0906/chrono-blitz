// v3.49.0 MIDNIGHT EXPRESS | 6 original bodies, 16 full-body drawings apiece.
// Source: assets/belt/art/flight-v3490/crew-*.png. Four columns of 320 x 256.
// Grounded cells share the (160,244) sole pivot. 11 and 12 have an airborne centre.
// StreetActor.render supplies translation, elevation, actor scale, shadow, flames and fade.
// Here direction is applied exactly once. No costume or art choice changes a hitbox.
const FlightCrew = {
  // Primary/secondary forward movement at contact, in px. The uppercut travels farther
  // than the extended punch. The two heavyweights sink into their overhead swings.
  cast: {
    flightOfficer:   { sheet:'officer',   step:33, reach:[ 5,40], fabric:'blue',  dyes:[281,345,162] },
    flightAgent:     { sheet:'agent',     step:32, reach:[12, 5], fabric:'blue',  dyes:[327,168,265] },
    flightRiot:      { sheet:'riot',      step:31, reach:[23,27], fabric:'gold',  dyes:[ 13,174,292], heavy:true },
    flightAttendant: { sheet:'attendant', step:30, reach:[10, 6], fabric:'red',   dyes:[185,268,142] },
    flightRunner:    { sheet:'runner',    step:30, reach:[12, 8], fabric:'plum',  dyes:[ 10,201,156] },
    flightBruiser:   { sheet:'bruiser',   step:31, reach:[32,24], fabric:'red',   dyes:[ 42,222,171], heavy:true }
  },
  // 0 guard | 1-4 stride | 5 load | 6-7 attacks | 8-9 hit | 10 held | 11-12 flight
  // 13 down | 14 get up | 15 lunge. The engine clocks contact at ATK_H frame 6.
  cell(a, role = this.cast[a.crew]) {
    const f = a.f || 0;
    switch (a.state) {
      case 'WALK_F':
      case 'WALK_B': {
        const stride = (a.gait || 0) * a.speed;
        const phase = Math.floor(stride / role.step) % 4;
        const back = a.walkBack || a.state === 'WALK_B';
        const step = back ? (4 - phase) % 4 : phase;
        // The cabin attendant has three contacts and one passing pose. Never show
        // consecutive contacts. Use her third contact when walking backwards.
        if (role.sheet === 'attendant') return [back ? 3 : 1, 2, 4, 2][step];
        if (a.rush && !back && step === 0) return 15;
        return 1 + step;
      }
      case 'CHARGE': return 15;
      case 'WINDUP':
        if (f < 4) return 0;
        // Plant the low stance first. The shoulder run only starts just before contact.
        if (a.strikeCursor === 1 && role.heavy) return f + 3 < a.windup ? 14 : 15;
        if (a.strikeCursor === 1 && role.sheet === 'agent') return 14;
        return 5;
      case 'ATK_H': {
        const alternate = a.strike === 1;
        if (f < 4) {
          if (alternate && role.sheet === 'agent') return 14;
          return (role.heavy && alternate) || (a.strike === 2 && f >= 2) ? 15 : 5;
        }
        if (f < (role.heavy ? 14 : 11)) return alternate ? 7 : 6;
        if (f < (role.heavy ? 20 : 15)) return role.heavy || (alternate && role.sheet === 'agent') ? 14 : 5;
        return 0;
      }
      case 'GRABBED':
        // Continue the inverted pose through release. Only unfold on the descent.
        if (a.throwFrame === 63 || a.throwFrame === 64) return 12;
        return a.throwFrame === 61 || a.throwFrame === 62 ? 9 : 10;
      case 'HIT_STAND':
        if (a.z > 0) return 11;
        return f < 6 ? 8 : f < 16 ? 9 : 0;
      case 'HIT_AIR':
        if (a.throwFlight && a.z > 68 && a.vz > -1) return 12;
        return !a.throwFlight && f < 3 && a.z < 54 ? 8 : 11;
      case 'DEAD':
      case 'KNOCKDOWN': return a.z > 0 ? 11 : 13;
      case 'WAKEUP': return f < 2 ? 13 : f < 11 ? 14 : 0;
      case 'DROP': return a.z > 35 ? 15 : 14;
      default: return 0;
    }
  },
  // Only recolour the uniform, vest, reflective strips or tracksuit. Preserve the
  // source ink, alpha, lightness, fabric shading, skin and hair. Build one small
  // tile on demand instead of filtering the entire cast on every animation frame.
  cache: new Map(),
  dyed(sheet, role, cell, hue) {
    const index = hue === 70 ? 0 : hue === 150 ? 1 : hue === 250 ? 2 : -1;
    if (index < 0) return null;
    const key = role.sheet + ':' + cell + ':' + index;
    const hit = this.cache.get(key);
    if (hit) { this.cache.delete(key); this.cache.set(key, hit); return hit; }
    const canvas = document.createElement('canvas');
    canvas.width = 320; canvas.height = 256;
    const c = canvas.getContext('2d', {willReadFrequently:true});
    c.drawImage(sheet, cell % 4 * 320, (cell >> 2) * 256, 320, 256, 0, 0, 320, 256);
    const rgba = c.getImageData(0, 0, 320, 256), p = rgba.data;
    const h = role.dyes[index] / 60;
    const channel = k => Math.max(0, Math.min(1, Math.abs((h + k) % 6 - 3) - 1));
    const cr = channel(0), cg = channel(4), cb = channel(2);
    for (let i = 0; i < p.length; i += 4) {
      if (p[i+3] === 0) continue;
      const r = p[i], g = p[i+1], b = p[i+2];
      const dark = Math.min(r,g,b), light = Math.max(r,g,b), chroma = light - dark;
      if (light < 31 || chroma < 10) continue;
      const match = role.fabric === 'blue' ? b > r + 6 && b > g + 5 :
        role.fabric === 'red' ? r > b + 7 && r > g + 8 && g - b < chroma * .125 :
        role.fabric === 'plum' ? b > g + 8 && r > g + 6 :
        g > b + 20 && r > b + 20 && g > r * .81;
      if (!match) continue;
      p[i] = dark + cr * chroma;
      p[i+1] = dark + cg * chroma;
      p[i+2] = dark + cb * chroma;
    }
    c.putImageData(rgba, 0, 0);
    if (this.cache.size >= 72) this.cache.delete(this.cache.keys().next().value);
    this.cache.set(key, canvas);
    return canvas;
  },
  draw(a, c) {
    const role = this.cast[a.crew];
    if (!role) return false;
    const sheet = BeltArt.images.get('flight-crew-' + role.sheet);
    if (!sheet) return false;
    const cell = this.cell(a, role);
    const tile = this.dyed(sheet, role, cell, a.crewHue);
    const f = a.f || 0;
    let dx = 0, dy = 0;
    if (a.state === 'ATK_H') {
      const u = Math.max(0, Math.min(1, (f - 2) / 4, ((role.heavy ? 21 : 16) - f) / (role.heavy ? 11 : 8)));
      dx = Math.round(role.reach[a.strike === 1 ? 1 : 0] * u * u * (3 - 2 * u));
      // Short airborne follow-through of the rising punch. Foot returns on recovery.
      if (role.sheet === 'officer' && cell === 7) dy = -Math.round(12 * (1 - ((f - 7) / 4) ** 2));
    }
    c.save();
    c.scale(a.facing, 1);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (a.invuln > 0 && a.state !== 'DROP' && Math.floor(a.animTick / 3) % 2) c.globalAlpha *= .72;
    if (a.flashTimer > 0 && a.flashTimer % 4 < 2) c.filter = 'brightness(1.52)';
    if (tile) c.drawImage(tile, dx - 160, dy - 244);
    else c.drawImage(sheet, cell % 4 * 320, (cell >> 2) * 256, 320, 256, dx - 160, dy - 244, 320, 256);
    c.restore();
    return true;
  }
};
