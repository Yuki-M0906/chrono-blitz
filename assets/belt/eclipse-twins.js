// v4.0.0 • ECLIPSE CITADEL. The final guard of Luka and Misha.
// Both atlases face right. Each cel is 416 × 320. The planted sole is at
// (180,306), with 270 painted pixels from ponytail to sole at full height.
// 0–3 brace/recoil, 4–11 walk, 12–20 attack, 21–26 stagger/fall/recovery,
// 27–28 idle, 29 awaken. See art/eclipse/twins-prompts.json for the pivots.
const EclipseTwins = {
  image(id) { return BeltArt.images.get('eclipse-twins-' + id); },
  drawPose(c, id, pose, x, y, height = 216, facing = 1) {
    const img = this.image(id);
    if (!img || !Number.isInteger(pose) || pose < 0 || pose >= 30) return false;
    const k = height / 270;
    c.save();
    c.translate(x, y);
    c.scale(facing * k, k);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, pose % 5 * 416, Math.floor(pose / 5) * 320, 416, 320, -180, -306, 416, 320);
    c.restore();
    return true;
  },
  // The planted boot travels about 104 px per half cycle. Phase follows
  // displacement, so a wall clamp or hit stop also stops the step.
  gait(travel, back) {
    const step = Math.floor(travel / 26) % 8;
    return 4 + (back ? (8 - step) % 8 : step);
  },
  // End-exclusive tick, painted pose. The contact poses span all five live
  // ticks of each strike. Ring release is a single tick at 8, 22 and 36.
  tracks: {
    tonfa:   [[3,15],[9,18],[12,14],[17,13],[21,14],[26,16],[31,17],[35,15],[41,1],[48,0]],
    spear:   [[4,15],[11,18],[16,14],[21,13],[25,14],[29,1],[32,15],[37,19],[43,14],[49,1],[54,0]],
    cross:   [[4,15],[11,18],[16,14],[21,20],[25,14],[29,1],[32,15],[37,19],[43,14],[49,1],[54,0]],
    parasol: [[5,14],[11,15],[16,16],[21,17],[26,15],[30,14],[35,20],[41,14],[49,1],[54,0]],
    sweep:   [[7,14],[12,15],[16,18],[21,19],[25,14],[30,16],[35,17],[40,15],[46,1],[52,0]],
    rings:   [[4,12],[8,14],[13,13],[18,12],[22,14],[27,13],[32,12],[36,14],[41,13],[46,14],[51,1],[55,0]]
  },
  track(a) {
    if (a.twinMode === 'spear' && a.eclipseTurn === 2) return 'cross';
    if (a.twinMode === 'parasol' && (a.eclipseTurn === 3 || a.twinPattern === 2)) return 'sweep';
    return a.twinMode;
  },
  twinFrame(a, f) {
    if (a.state === 'TWIN_WINDUP') {
      const left = (a.windup || 44) - f;
      if (a.twinMoving && left > 12) return this.gait(a.twinApproach || 0, a.twinRetreating);
      if (left > 30) return a.enraged ? 29 : 0;
      if (left > 16) return 1;
      return a.twinMode === 'parasol' ? 14 : 12;
    }
    const track = this.tracks[this.track(a)];
    if (track) for (const [end, pose] of track) if (f < end) return pose;
    return 27;
  },
  frame(a) {
    const f = a.f | 0;
    if (a.dead || a.state === 'DEAD') return 24;
    switch (a.state) {
      case 'KNOCKDOWN': return f < 5 ? 23 : 24;
      case 'WAKEUP': return f < 2 ? 24 : f < 6 ? 25 : f < 10 ? 26 : f < 12 ? 15 : 1;
      case 'HIT_AIR':
        if (a.vz < 0 && a.z < 32) return 23;
        return !a.throwFlight && f < 3 ? 2 : 22;
      case 'HIT_STAND': return a.z > 0 ? 22 : f >= 12 ? 21 : a.hitVariant ? 3 : 2;
      case 'GRABBED': return a.throwFrame >= 62 && a.z > 0 ? 22 : a.throwFrame === 61 ? 3 : 21;
      case 'WALK_F': return this.gait((a.gait || 0) * (a.speed || 3), a.walkBack);
      case 'TWIN_WINDUP': case 'TWIN_ATTACK': return this.twinFrame(a, f);
      case 'IDLE': {
        const t = a.animTick | 0, period = a.enraged ? 42 : 68;
        if (t < 19) return 29;
        return (t + (a.twin === 'misha' ? 17 : 0)) % period < period * .55 ? 27 : 28;
      }
      default: return 27;
    }
  },
  // The trip between the drawn takeoff and landing is cosmetic. The actor's
  // physical z and launch velocity are already applied by StreetActor.
  lift(a, pose) {
    if (pose === 22) return Math.min(23, a.z * .7);
    if (pose === 23) return Math.min(14, a.z * .5);
    if (a.state !== 'TWIN_ATTACK') return 0;
    if (pose === 18) return 5;
    if (pose !== 16 && pose !== 17) return 0;
    const start = this.track(a) === 'sweep' ? 25 : a.twinMode === 'tonfa' ? 21 : 11;
    const u = (a.f - start + .5) / 10;
    return 4 * u * (1 - u) * 32;
  },
  // A broken solar corona gathers behind the shoulders as the lane locks.
  corona(c, a, pose, ink) {
    const awake = pose === 29;
    if (!awake && (a.state !== 'TWIN_WINDUP' || pose < 12)) return;
    const u = awake ? .85 : 1 - Math.min(1, (a.windup - a.f) / 17);
    c.save();
    c.translate(0, -113);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= .36 + u * .4;
    c.rotate(a.animTick * .049);
    const radius = 101 - 18 * u;
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.strokeStyle = ink;
      c.lineWidth = 2 + u * 2;
      c.beginPath(); c.arc(0, 0, radius, .11, 1.38); c.stroke();
      c.fillStyle = '#fff1c9';
      c.beginPath(); c.moveTo(radius - 5, 0); c.lineTo(radius, -4);
      c.lineTo(radius + 14, 0); c.lineTo(radius, 4); c.closePath(); c.fill();
    }
    c.restore();
  },
  // Local contact glints only. The actual returning projectiles, shadows,
  // hit sparks and fire beds are owned by the stage renderer.
  flare(c, a, pose, ink) {
    const rings = a.twinMode === 'rings', spear = a.twinMode === 'spear';
    const marks = rings ? [8,22,36] : spear ? [16,32] : a.twinMode === 'tonfa' ? [12,26] : [16,30];
    const mark = marks.find(t => a.f >= t && a.f < t + 5);
    if (mark === undefined) return;
    const u = (a.f - mark) / 5;
    const x = rings ? 98 : spear ? 204 : pose === 17 ? 120 : 149;
    const y = rings ? -159 : pose === 17 ? -32 : pose === 20 ? -152 :
      pose === 19 ? (spear ? -96 : -86) : -128;
    c.save();
    c.translate(x, y);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha *= (1 - u) * .88;
    if (rings) {
      c.strokeStyle = ink; c.lineWidth = 3 - 2*u;
      c.beginPath(); c.ellipse(0, 0, 6 + 11*u, 12 + 23*u, .2, 0, Math.PI*2); c.stroke();
    } else {
      if (pose === 17) c.rotate(.72);
      else if (pose === 20) c.rotate(-.24);
      const w = spear ? 104 : 72;
      c.fillStyle = ink;
      c.beginPath(); c.moveTo(-w, -6); c.lineTo(-w*.49, -11); c.lineTo(3, 0);
      c.lineTo(-w*.64, 11); c.lineTo(-w, 2); c.lineTo(-w*.37, 0); c.fill();
      c.fillStyle = '#ffedce';
      c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w*.5, -4); c.lineTo(3, 0);
      c.lineTo(-w*.52, 3); c.fill();
    }
    c.restore();
  },
  draw(a, c) {
    const id = a.twin;
    if (!this.image(id)) return false;
    const pose = this.frame(a), ink = id === 'luka' ? '#ff292f' : '#9949ff';
    const held = a.state === 'GRABBED' && pose !== 22;
    const x = held ? -(34 + (STREET.prisonGrabHero[a.grabBy] || 0)) : 0;
    const y = -this.lift(a, pose);
    const attacking = a.state === 'TWIN_ATTACK' && !a.dead;
    c.save();
    // Cancel only the sprite scale. Physics, shadow size and throw spacing
    // continue to use the stage's actor.scale value.
    c.scale(a.facing / a.scale, 1 / a.scale);
    this.corona(c, a, pose, ink);
    c.translate(x, y);
    if (attacking && (pose === 18 || pose === 17 || pose === 19)) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha *= .18;
      this.drawPose(c, id, pose, -24, pose === 17 ? -19 : 0);
      c.restore();
    }
    c.save();
    if (a.invuln > 0 && Math.floor(a.animTick / 3) % 2) c.globalAlpha *= .76;
    if (a.flashTimer > 0) c.filter = 'brightness(1.95) contrast(1.1)';
    else if (a.blueBurnTicks > 0) c.filter = 'brightness(.82) saturate(.32) contrast(1.12)';
    else if (a.burnTicks > 0) c.filter = 'brightness(.62) sepia(.6) saturate(2.1)';
    this.drawPose(c, id, pose, 0, 0);
    c.restore();
    if (attacking) this.flare(c, a, pose, ink);
    c.restore();
    return true;
  }
};
