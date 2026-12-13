// ECLIPSE CITADEL / OTTO KRAUSS. 30 illustrated poses. The simulation owns
// the shadow, world position, hit windows and actual flight. The local origin
// is the point between the boots, +x faces the opponent and +y is down.
const Krauss = {
  sheets: ['stance', 'impact', 'core', 'fall', 'motion'],
  // Bounding crop [left, top, right, bottom), weight-bearing pivot, uniform
  // scale, red eye and optional reactor centre, all in original atlas pixels.
  // Never scale a crouch or an overhead pose to the height of a standing cel.
  cells: [
    // 0–5  Stand, challenge, alternating contact and passing steps.
    [  60,  0, 397, 496,  227, 487, .608,  262,  37,  286,114],
    [ 508,  0, 988, 498,  755, 490, .608,  747,  35,  789,102],
    [1062,  1,1504, 499, 1277, 490, .602, 1338,  46, 1343,135],
    [  79,508, 404,1018,  251,1009, .596,  300, 550,  315,634],
    [ 518,508, 984,1018,  739,1008, .592,  790, 554,  802,643],
    [1052,510,1430,1018, 1251,1008, .595, 1317, 555, 1328,651],
    // 6–11  Draw back, punch, follow-through, lift, plunge, ground impact.
    [   3, 28, 472, 465,  230, 461, .603,  290,  67,  322,146],
    [ 497, 31,1036, 468,  692, 461, .610,  820,  73],
    [ 998, 69,1515, 469, 1218, 461, .600, 1380, 124],
    [  18,465, 473,1016,  240,1007, .620,  235, 604,  275,665],
    [ 472,572, 970,1014,  681,1004, .594,  843, 700],
    [1008,621,1491,1006, 1236, 996, .600, 1393, 735],
    // 12–17  Seal, vent, recoil, crouch and two running strides.
    [  22, 55, 430, 525,  219, 514, .575,  264, 144,  278,196],
    [ 463, 67, 991, 525,  730, 515, .580,  860, 113,  849,220],
    [1004, 20,1524, 525, 1281, 515, .600, 1304,  57, 1346,144],
    [   6,618, 410,1007,  177, 997, .583,  329, 670,  291,752],
    [ 418,596,1008,1004,  698, 994, .588,  883, 650],
    [1009,579,1526,1010, 1235,1001, .585, 1430, 643],
    // 18–23  Recoil, stagger, launch, prone, elbow support, kneel.
    [  14, 18, 478, 522,  251, 512, .600,  176,  49,  269,118],
    [ 542, 74, 950, 522,  782, 512, .597,  888, 161,  855,215],
    [1013, 55,1530, 497, 1269, 434, .596, 1091, 146, 1203,176],
    [   1,766, 514, 944,  253, 928, .620,   48, 815,  160,788],
    [ 515,632,1022, 953,  751, 939, .600,  677, 674,  728,751],
    [1046,603,1506, 953, 1294, 942, .600, 1373, 683, 1334,743],
    // 24–29  Brace, guard, closing punch and three extra hammer swing cels.
    [  48,  1, 444, 494,  254, 484, .607,  275,  42,  308,119],
    [ 509, 26, 992, 494,  735, 484, .595,  796,  73],
    [1024, 37,1507, 494, 1289, 484, .595, 1354,  87, 1344,173],
    [  20,500, 477,1016,  245,1006, .620,  224, 606,  270,668],
    [ 485,517, 986,1016,  712,1006, .600,  763, 610],
    [ 992,587,1526,1016, 1230,1007, .580, 1367, 646]
  ],
  // Contact on [0.40, 0.68]. At the displayed size the knuckles reach
  // (+204,-198), the reactor (+69,-171) and the floor strike (+84,0).
  attack(move, t) {
    if (move === 'fist') {
      if (t < .4) return t < .10 ? 24 : t < .32 ? 6 : t < .37 ? 26 : 25;
      return t <= .68 ? 7 : t < .76 ? 8 : t < .89 ? 25 : 24;
    }
    if (move === 'quake') {
      if (t < .4) return t < .07 ? 24 : t < .21 ? 9 : t < .30 ? 27 :
        t < .34 ? 28 : t < .37 ? 29 : 10;
      return t <= .68 ? 11 : t < .78 ? 23 : t < .91 ? 19 : 24;
    }
    if (move === 'core') {
      if (t < .4) return t < .10 ? 25 : 12;
      return t <= .68 ? 13 : t < .80 ? 14 : t < .92 ? 1 : 24;
    }
    if (move === 'rush') {
      if (t < .4) return t < .10 ? 25 : 15;
      if (t <= .68) return 16 + Math.min(3, Math.floor((t - .4) / .07)) % 2;
      return t < .79 ? 15 : t < .91 ? 25 : 24;
    }
    return 0;
  },
  frame(a) {
    const f = a.f | 0;
    if (a.dead || a.state === 'DEAD' || a.state === 'KNOCKDOWN') return 21;
    switch (a.state) {
      case 'INTRO': return f < 9 ? 24 : 1;
      case 'WALK_F': {
        // StreetActor.gait accumulates distance / speed, including lane travel.
        const phase = Math.floor((a.gait ?? f) * (a.speed || 2.6) / 36) % 4;
        return 2 + (a.walkBack ? (4 - phase) % 4 : phase);
      }
      case 'ECLIPSE': return this.attack(a.darkMove, a.darkTime || 0);
      case 'HIT_STAND': return f < 10 ? (a.hitVariant ? 19 : 18) : 24;
      case 'GRABBED': return a.throwFrame >= 62 ? 20 : 19;
      case 'HIT_AIR':
        if (a.vz < 0 && a.z < 38) return 21;
        return !a.throwFlight && f < 3 ? 18 : 20;
      case 'WAKEUP': return f < 2 ? 21 : f < 6 ? 22 : f < 10 ? 23 : f < 13 ? 19 : 24;
      default: return 0;
    }
  },
  glow(c, x, y, size, color, strength) {
    const g = c.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, 'rgba(255,250,205,' + strength + ')');
    g.addColorStop(.25, 'rgba(' + color + ',' + strength * .78 + ')');
    g.addColorStop(1, 'rgba(' + color + ',0)');
    c.fillStyle = g;
    c.fillRect(x - size, y - size, size * 2, size * 2);
  },
  lights(a, c, pose) {
    if (pose === 21 || a.dead) return;
    const [, , , , px, py, k, ex, ey, rx, ry] = this.cells[pose];
    const tick = a.animTick || 0, hot = !!a.enraged;
    const pulse = (1 + Math.sin(tick * (hot ? .24 : .11))) / 2;
    const t = a.darkTime || 0;
    const attack = a.state === 'ECLIPSE';
    const charge = attack ? Math.min(1, t / .4, Math.max(0, (.78 - t) / .1)) : 0;
    const flare = pose === 1 || hot || charge > .5;
    const x = (ex - px) * k, y = (ey - py) * k;
    c.globalCompositeOperation = 'lighter';
    this.glow(c,x,y,flare ? 13 : 6,'255,17,7',flare ? .72 : .32);
    if (flare) {
      c.fillStyle = 'rgba(255,51,15,.7)';
      c.beginPath(); c.moveTo(x - 17,y); c.lineTo(x,y - 1.3);
      c.lineTo(x + 20 + 12 * pulse,y); c.lineTo(x,y + 1.3); c.fill();
    }
    if (rx !== undefined) {
      const cx = (rx - px) * k, cy = (ry - py) * k;
      const power = attack && a.darkMove === 'core' ? charge : 0;
      this.glow(c,cx,cy,25 + 9*pulse + (hot ? 14 : 0) + 42*power,
        hot ? '255,36,7' : '255,110,0',.32 + .17*pulse + .41*power);
      if (power > 0 && t < .4) {
        // Fragments converge on the exposed portion of the chest, then the
        // engine takes over the actual discharge on the first active frame.
        c.strokeStyle = 'rgba(255,173,56,' + power + ')'; c.lineWidth = 1.8;
        for (let i = 0; i < 8; ++i) {
          const angle = i * Math.PI / 4 + tick * .04;
          const dx = Math.cos(angle), dy = Math.sin(angle);
          const r = 17 + (1 - (t * 4 + i * .38) % 1) * 57;
          c.beginPath(); c.moveTo(cx + dx*r, cy + dy*r);
          c.lineTo(cx + dx*(r+11), cy + dy*(r+11)); c.stroke();
        }
      }
    }
    if (attack && charge > 0 && this.fists[pose]) {
      const [fx, fy] = this.fists[pose];
      this.glow(c, (fx-px)*k, (fy-py)*k, 32 + 28*charge, '255,73,3', charge * .53);
    }
  },
  fists: {
    6:[56,181], 7:[1000,134], 8:[1461,313], 9:[171,505], 10:[919,938],
    11:[1376,966], 15:[73,800], 16:[943,722], 17:[1483,717],
    24:[174,248], 25:[846,102], 26:[1217,159], 27:[224,543],
    28:[891,564], 29:[1470,833]
  },
  draw(a, c) {
    const pose = this.frame(a);
    const image = BeltArt.images.get('eclipse-krauss-' + this.sheets[Math.floor(pose / 6)]);
    if (!image) return false;
    const [l,t,r,b,px,py,k] = this.cells[pose];
    c.save();
    c.scale(a.facing, 1);
    if (a.state === 'HIT_AIR') {
      if (pose === 20) {
        // Rotate around the hips as the heavy coat trails. The feet never
        // drag through the floor, and the prone pose has its own contact.
        const fall = Math.max(0, Math.min(1, -(a.vz || 0) / 11));
        c.translate(0, -Math.min(56, (a.z || 0) * .7));
        c.rotate(.17 - fall * .64);
      } else if (pose === 21) {
        // The back replaces the hips as the anchor. Ease out that offset
        // while the actor's own z still has a short distance left to travel.
        const air = Math.max(0, Math.min(1, a.z / 38));
        c.translate(-26 * air, -39 * air);
        c.rotate(.11 * air);
      }
    }
    c.save();
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    if (a.flashTimer > 0) c.filter = 'brightness(1.65) contrast(1.1)';
    else if (a.blueBurnTicks > 0) c.filter = 'brightness(.9) hue-rotate(170deg)';
    else if (a.burnTicks > 0) c.filter = 'brightness(.77) saturate(1.8)';
    if (a.invuln > 0 && (Math.floor(a.animTick / 3) % 2)) c.globalAlpha *= .8;
    c.scale(k,k);
    c.translate(-px,-py);
    // Only these two silhouettes share columns. The fist is above the
    // adjacent coat. Split the empty gutter without losing either contour.
    if (pose === 7 || pose === 8) {
      c.beginPath();
      if (pose === 7) {
        c.rect(l,t,r-l,198-t);
        c.rect(l,198,998-l,b-198);
      } else {
        c.rect(1036,t,r-1036,198-t);
        c.rect(l,198,r-l,b-198);
      }
      c.clip();
    }
    c.drawImage(image, l,t,r-l,b-t, l,t,r-l,b-t);
    c.restore();
    this.lights(a,c,pose);
    c.restore();
    return true;
  }
};
