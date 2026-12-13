// MIDNIGHT EXPRESS • original crew portraits and animation, flight-v3490/boss-*.png.
// Each sheet is 5 x 6, 448 x 320 px per cel. Stance axis (190,297).
// 0 salute, 1-3 guard/brace, 4-7 walk, 8-11 sprint, 12-20 individual attacks,
// 21-23 reactions, 24-25 flight, 26 down, 27-29 recovery. All face right.
// StreetActor already applies facing-independent scale, world x/y and height.
const FlightBosses = {
  ids: ['luka', 'misha', 'drake'],
  ink: { luka: '#ff524a', misha: '#45dcff', drake: '#ffc260' },
  image(id) { return BeltArt.images.get('flight-boss-' + id); },
  bodyHeight(id) { return id === 'drake' ? 202 : 176; },
  gait(a, distance, back, sprint) {
    const hold = sprint ? 40 : a.flightBoss === 'drake' ? 51 : 39;
    const step = Math.floor(distance / hold) % 4;
    return (sprint ? 8 : 4) + (back ? (4 - step) % 4 : step);
  },
  twinFrame(a, f) {
    // twinMode is the shared AI pattern name. In uniform Luka uses punches,
    // lunges and an aerial heel strike, Misha uses palm casts and kicks.
    const mode = a.twinMode;
    if (a.state === 'TWIN_WINDUP') {
      if (a.twinMoving && f < a.windup - 12)
        return this.gait(a, a.twinApproach || 0, a.twinRetreating, !a.twinRetreating);
      if (f < (a.windup || 44) - 17) return 2;
      return mode === 'rings' || mode === 'tonfa' ? 12 : 18;
    }
    if (mode === 'rings') {
      // Three throws at 8, 22 and 36. Do not start a fourth wind-up.
      if (f >= 42) return f < 49 ? 12 : 1;
      const beat = f % 14;
      return beat < 3 ? 12 : beat < 8 ? 13 : 14;
    }
    if (mode === 'tonfa') {
      if (f < 9) return this.gait(a, f * 9, false, true);
      return f < 12 ? 12 : f < 18 ? 13 : f < 22 ? 2 : f < 26 ? 12 : f < 34 ? 14 : f < 43 ? 20 : f < 51 ? 2 : 1;
    }
    if (mode === 'spear') {
      if (f < 11) return this.gait(a, f * 6, false, true);
      if (f < 22) return a.twinPattern === 2 ? (f < 16 ? 15 : 16) : (f < 16 ? 18 : 19);
      return f < 27 ? 2 : f < 32 ? 15 : f < 39 ? 17 : f < 43 ? 15 : f < 49 ? 3 : f < 54 ? 2 : 1;
    }
    // Parasol timing: kick at 16, follow-up at 30. The alternate pattern
    // sweeps low before the second contact.
    if (a.twinPattern === 2)
      return f < 9 ? 18 : f < 16 ? 2 : f < 23 ? 20 : f < 27 ? 3 : f < 30 ? 18 : f < 38 ? 19 : f < 48 ? 12 : 1;
    return f < 8 ? 18 : f < 16 ? 15 : f < 22 ? 16 : f < 30 ? 15 : f < 38 ? 17 : f < 43 ? 15 : f < 50 ? 2 : 1;
  },
  captainFrame(a, f) {
    if (a.state === 'WINDUP') {
      if (f < (a.windup || 50) * .32) return 2;
      switch (a.plan) {
        case 'crosswind': return 18;
        case 'slam': return f < a.windup * .75 ? 12 : 15;
        case 'charge': case 'super_drake': return f < a.windup * .72 ? 3 : 8;
        default: return 12;
      }
    }
    if (a.state === 'SLAM') {
      // The ground impact and the crosswind fan both leave on tick 20.
      if (a.plan === 'crosswind') return f < 20 ? 18 : f < 32 ? 19 : f < 41 ? 14 : f < 48 ? 2 : 1;
      return f < 15 ? 15 : f < 20 ? 16 : f < 32 ? 17 : f < 39 ? 28 : f < 46 ? 3 : f < 50 ? 2 : 1;
    }
    if (a.state === 'CHARGE') {
      const step = Math.floor((a.chargeTravel ?? f * 14) / 52) % 6;
      return [8, 9, 20, 10, 11, 20][step];
    }
    return f < 6 ? 12 : f < 13 ? 13 : f < 18 ? 14 : f < 25 ? 2 : 1;
  },
  frame(a) {
    const f = a.f | 0, id = a.flightBoss;
    if (a.dead || a.state === 'DEAD' || a.state === 'KNOCKDOWN') return 26;
    switch (a.state) {
      case 'WAKEUP': return f < 2 ? 26 : f < 6 ? 27 : f < 10 ? 28 : 29;
      case 'HIT_STAND': return a.z > 0 ? 24 : f < 10 ? (a.hitVariant ? 22 : 21) : 29;
      case 'GRABBED': return a.throwFrame >= 62 ? 24 : a.throwFrame === 61 ? 22 : 23;
      case 'HIT_AIR': return a.throwFlight ? (f < 5 ? 24 : 25) : f < 4 ? 21 : f < 11 ? 24 : 25;
      case 'WALK_F': return this.gait(a, (a.gait || 0) * (a.speed || 2.4), a.walkBack, a.rush && !a.walkBack);
      case 'TWIN_WINDUP': case 'TWIN_ATTACK': return this.twinFrame(a, f);
      case 'WINDUP': case 'SLAM': case 'CHARGE': case 'ATK_H': return this.captainFrame(a, f);
      case 'IDLE': {
        // The salute belongs to the entrance. Never signal an attack in idle.
        const tick = a.animTick | 0;
        if (tick < 27) return 0;
        // The twins have a dedicated idle cycle. Their low guard belongs to windup.
        return id === 'drake' && tick % 142 < 19 ? 2 : 1;
      }
      default: return 1;
    }
  },
  drawPose(c, id, pose, x, y, height, facing = 1) {
    const img = this.image(id);
    if (!img || !Number.isInteger(pose) || pose < 0 || pose >= 30) return false;
    const k = (height || this.bodyHeight(id)) / (id === 'drake' ? 249 : 251);
    c.save(); c.translate(x, y); c.scale(facing * k, k);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, pose % 5 * 448, Math.floor(pose / 5) * 320, 448, 320, -190, -297, 448, 320);
    c.restore();
    return true;
  },
  // The hip and the heel trail share the same anchor. The jump arc stays in world pixels.
  twinKickHeight(f, cel) {
    if (cel === 2) return (42 - f) * 10;
    const t = (f - 27) / 16;
    return (cel === 1 ? 89 : 99) * BeltArt.twinDetailScale + 41 * 4 * t * (1 - t) - Math.max(0, f - 37) * 3;
  },
  // v3.51.1 [TWINS-412] Painted inbetweens. Coordinates here are game
  // pixels before the actor's facing flip. Physical z is already applied.
  drawTwin(a, c, pose, dy, held) {
    const id = a.flightBoss, f = a.f | 0, side = id === 'misha' ? 1 : 0;
    if (pose !== 0 && BeltArt.twinRest(a,c)) return;
    const risingKick = id === 'luka' && a.state === 'TWIN_ATTACK' && a.twinMode === 'spear';
    if (risingKick && f >= 29 && f <= 42) {
      // Keep the pelvis on a continuous arc as both boots leave the floor.
      const cel = f < 32 ? 0 : f < 38 ? 1 : f < 40 ? 0 : 2;
      // The extended pose has a higher hair arc than the tuck. The toe
      // touches on 42, before the planted crouch absorbs the impact on 43.
      const height = this.twinKickHeight(f, cel);
      if (BeltArt.twinCel(a,c,'cabin',cel,cel === 1 ? 6 : 0,-height)) return;
      if (pose === 17) dy -= 60/a.scale;
    }
    if (pose === 25) {
      // The horizontal cel has its back at the sole pivot. Transfer that
      // origin only as she touches down, preserving the airborne centre.
      const lift = Math.min(48, Math.max(0, a.z || 0) * 1.1);
      const age = f - (a.throwFlight ? 5 : 11);
      if (age < 4 && BeltArt.twinCel(a,c,'cabin',3+side,0,-lift)) return;
      dy -= lift / a.scale;
    }
    if (pose === 27) dy += 5 / a.scale;
    const ref = pose === 0 ? 258 : pose >= 4 && pose <= 7 ? 252 : 251;
    const height = 251 * BeltArt.twinScale(a,ref);
    this.drawPose(c, id, pose, held ? -17 : 0, dy, height);
  },
  draw(a, c) {
    const id = a.flightBoss;
    if (!this.image(id)) return false;
    const pose = this.frame(a), f = a.f | 0;
    let dy = pose === 26 ? 7 : 0;
    if (id === 'luka' && a.state === 'TWIN_ATTACK' && a.twinMode === 'spear' && f > 27 && f < 43)
      dy = -42 * Math.sin(Math.PI * (f - 27) / 16);
    if (pose === 9 || pose === 11) dy -= 6;
    const held = a.state === 'GRABBED' && a.throwFrame < 62;
    c.save(); c.scale(a.facing, 1);
    c.save();
    if (a.invuln > 0 && Math.floor(a.animTick / 3) % 2) c.globalAlpha *= .72;
    if (a.flashTimer > 0) c.filter = 'brightness(1.8) contrast(1.1)';
    else if (a.blueBurnTicks > 0) c.filter = 'brightness(.8) saturate(.4) hue-rotate(170deg)';
    else if (a.burnTicks > 0) c.filter = 'brightness(.62) sepia(.6) saturate(2.7)';
    if (a.twin) this.drawTwin(a,c,pose,dy,held);
    else this.drawPose(c, id, pose, held ? -17 : 0, dy, this.bodyHeight(id));
    c.restore();
    // Short coloured air wakes make the reach of the twins' long attacks
    // visible. The cast projectiles and contact effects belong to engine.js.
    if (a.state === 'TWIN_ATTACK' && a.twinMode !== 'rings') {
      const spear = a.twinMode === 'spear', jab = a.twinMode === 'tonfa';
      const first = jab ? 12 : 16, second = jab ? 26 : spear ? 32 : 30;
      const beat = f < second ? f - first : f - second;
      if (beat >= 0 && beat < 6) {
        // Leave the face and the attacking limb clear. Match the arc to the
        // new heel, including the last active frame at f36.
        const airKick = spear && pose === 17 && id === 'luka';
        const x = (spear ? 205 : jab ? 110 : 145) / a.scale;
        const size = BeltArt.twinDetailScale;
        const y = airKick ? -(this.twinKickHeight(f, 1) + 23 * size) / a.scale :
          dy - size * (pose === 20 ? 70 : pose === 17 ? 148 : pose === 16 && id === 'luka' ? 145 : pose === 14 ? 92 : 115);
        c.translate(0, y); c.globalAlpha *= 1 - beat / 6;
        if (pose === 14 && id === 'luka') {
          c.translate(99 * size,0); c.scale(.45,.55);
        } else if (airKick) {
          const start = 64 * size;
          c.translate(start,0); c.scale((x-start)/x,.74);
        }
        c.fillStyle = this.ink[id];
        c.beginPath(); c.moveTo(42, -32); c.quadraticCurveTo(x - 9, -34, x, -2);
        c.quadraticCurveTo(x - 14, 28, 58, 26); c.quadraticCurveTo(x - 61, 18, x - 15, -2);
        c.quadraticCurveTo(x - 46, -25, 42, -32); c.fill();
        c.strokeStyle = '#fff6d8'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(70, -20); c.quadraticCurveTo(x - 8, -10, x, -2); c.stroke();
      }
    }
    c.restore();
    return true;
  },
  portrait(c, id, x, y, w, h, facing = 1) {
    const img = this.image('portraits'), i = this.ids.indexOf(id);
    if (!img || i < 0) return false;
    const k = Math.max(w / 584, h / 568);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.translate(x + w / 2, y + h / 2); c.scale(facing, 1);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, i * 584, 0, 584, 568, -292 * k, -284 * k, 584 * k, 568 * k);
    c.restore(); return true;
  },
  cutIn(c, id, kicker, title, sub, accent, u) {
    if (!this.image('portraits')) return false;
    const twins = id === 'twins', color = accent || (twins ? '#ff8eaf' : '#ffc260');
    const enter = Math.pow(Math.max(0, 1 - u / .16), 3), leave = Math.pow(Math.max(0, (u - .82) / .18), 2);
    const sweep = 420 * enter - 520 * leave;
    c.save(); c.globalAlpha *= Math.max(0, Math.min(1, u / .07, 1 - leave));
    c.fillStyle = 'rgba(3,6,16,.62)'; c.fillRect(0, 0, 1280, 641);
    c.save(); c.beginPath(); c.moveTo(0, 193); c.lineTo(1280, 147); c.lineTo(1280, 386); c.lineTo(0, 432); c.closePath(); c.clip();
    const bg = c.createLinearGradient(0, 0, 1280, 0);
    bg.addColorStop(0, '#050d1c'); bg.addColorStop(.4, '#0d1a34'); bg.addColorStop(.78, twins ? '#224a82' : '#865235'); bg.addColorStop(1, '#0a1020');
    c.fillStyle = bg; c.fillRect(0, 140, 1280, 300);
    c.save(); c.globalAlpha *= .26;
    for (let i = 0; i < 32; i++) {
      const y = 156 + (i * 47) % 271, x = 468 + (i * 213 + u * 710) % 660;
      c.strokeStyle = i % 3 ? '#a9def8' : color; c.lineWidth = 1 + i % 4;
      c.beginPath(); c.moveTo(x - 130, y + 13); c.lineTo(x + 370, y - 11); c.stroke();
    }
    c.restore();
    if (twins) {
      this.portrait(c, 'luka', 584 + sweep + u * 18, 88, 381, 370, 1);
      this.portrait(c, 'misha', 946 + sweep - u * 18, 84, 388, 377, -1);
    } else this.portrait(c, 'drake', 705 + sweep - u * 27, 27, 602, 585, -1);
    // Fade the cut edge of the trailing scarf behind the caption.
    const scrim = c.createLinearGradient(415, 0, 755, 0);
    scrim.addColorStop(0, 'rgba(13,26,52,0)'); scrim.addColorStop(.5, '#0d1a34'); scrim.addColorStop(1, 'rgba(13,26,52,0)');
    c.fillStyle = scrim; c.fillRect(415, 140, 340, 300);
    const tx = 61 - enter * 150 - leave * 190;
    STREET.text(c, kicker, tx, 233, 18, color, 'left', '900', true);
    STREET.text(c, title, tx, 303, title.length > 18 ? 38 : 51, '#ffffff', 'left', '900', true);
    STREET.text(c, sub || '', tx + 1, 353, 20, '#f6e9c9', 'left', '800', true);
    c.restore();
    for (const y of [193, 432]) {
      c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); c.moveTo(0, y); c.lineTo(1280, y - 46); c.stroke();
      c.strokeStyle = '#fff6df'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, y + 3); c.lineTo(1280, y - 43); c.stroke();
    }
    c.restore(); return true;
  }
};
