// ambience.js — living air for the vault: drifting dust in the lamplight,
// rain stippling the flood sheen, a tide gauge that creeps as minutes pass,
// rare lightning through the window, and chart scraps breathing on the desk.
// Pure canvas, deterministic seeds, no assets and no network. Everything here
// is decoration layered over the room; it never touches puzzle state.

const TAU = Math.PI * 2;

// Small deterministic pseudo-random generator so particles keep their places
// between frames instead of teleporting every repaint.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---- dust motes -----------------------------------------------------------
// Ninety motes wander the lamp cone and the window shaft. Each has a home
// anchor, a slow orbit radius and a phase; brightness follows how close the
// mote currently sits to the hanging lamp at (640, 128).
const motes = (() => {
  const rnd = seeded(20261221);
  const list = [];
  for (let i = 0; i < 90; i++) {
    const inShaft = i < 34;
    list.push({
      hx: inShaft ? 110 + rnd() * 260 : 300 + rnd() * 680,
      hy: inShaft ? 120 + rnd() * 330 : 110 + rnd() * 420,
      orbit: 6 + rnd() * 26,
      speed: 0.00012 + rnd() * 0.00035,
      phase: rnd() * TAU,
      size: 0.8 + rnd() * 1.9,
      drift: (rnd() - 0.5) * 0.006,
    });
  }
  return list;
})();

function drawDust(ctx, now) {
  ctx.save();
  for (const m of motes) {
    const t = now * m.speed + m.phase;
    const x = m.hx + Math.cos(t) * m.orbit + Math.sin(now * 0.00007 + m.phase) * 14;
    const y = m.hy + Math.sin(t * 0.83) * m.orbit * 0.62 + ((now * m.drift + m.phase * 40) % 30);
    const lampDist = Math.hypot(x - 640, y - 140);
    const glow = Math.max(0, 1 - lampDist / 520);
    const twinkle = 0.55 + 0.45 * Math.sin(now * 0.0016 + m.phase * 7);
    const alpha = (0.05 + glow * 0.34) * twinkle;
    if (alpha < 0.02) continue;
    ctx.fillStyle = `rgba(255,226,170,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, m.size, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// ---- rain stipple on the flood sheen --------------------------------------
// Rings bloom where drips land in the shallow water on the floorboards.
// Each ring is born, expands and fades on its own clock; the pool of rings
// is fixed so the effect costs the same every frame.
const ripples = (() => {
  const rnd = seeded(417);
  const list = [];
  for (let i = 0; i < 42; i++) {
    list.push({
      x: 90 + rnd() * 1100,
      y: 548 + rnd() * 82,
      period: 1400 + rnd() * 2600,
      offset: rnd() * 4000,
      maxR: 7 + rnd() * 15,
    });
  }
  return list;
})();

function drawRipples(ctx, now, intensity) {
  ctx.save();
  ctx.lineWidth = 1.3;
  for (const r of ripples) {
    const life = ((now + r.offset) % r.period) / r.period;
    if (life > intensity) continue;
    const radius = 2 + life * r.maxR;
    const alpha = (1 - life) * 0.4;
    ctx.strokeStyle = `rgba(170,220,228,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, radius, radius * 0.32, 0, 0, TAU);
    ctx.stroke();
    if (life < 0.18) {
      ctx.fillStyle = `rgba(200,238,244,${(0.5 - life * 2).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, 1.8, 0.8, 0, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---- the rising tide -------------------------------------------------------
// Water under the door and window sill climbs with elapsed time, capped so
// it menaces without ever covering the rug clue. The gauge on the left wall
// turns that menace into a readable instrument: brass tube, glass, a float.
export function tideLevel(state, now) {
  if (!state.startedAt) return 0.12;
  const minutes = Math.max(0, (now - state.startedAt) / 60000);
  return Math.min(0.92, 0.12 + minutes * 0.055);
}

function drawTideWater(ctx, state, now) {
  const level = tideLevel(state, now);
  const baseY = 640;
  const depth = 6 + level * 26;
  ctx.save();
  const grad = ctx.createLinearGradient(0, baseY - depth, 0, baseY);
  grad.addColorStop(0, 'rgba(96,178,192,0.30)');
  grad.addColorStop(1, 'rgba(38,96,112,0.42)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= 1280; x += 32) {
    const wave = Math.sin(x / 90 + now / 620) * 2.4 + Math.sin(x / 37 - now / 410) * 1.2;
    ctx.lineTo(x, baseY - depth + wave);
  }
  ctx.lineTo(1280, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,232,238,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 32) {
    const wave = Math.sin(x / 90 + now / 620) * 2.4 + Math.sin(x / 37 - now / 410) * 1.2;
    const y = baseY - depth + wave;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
  return level;
}

function drawTideGauge(ctx, state, now, level) {
  const x = 34;
  const top = 150;
  const height = 330;
  const bottom = top + height;
  ctx.save();
  // brass backplate and caps
  ctx.fillStyle = '#5d451d';
  ctx.beginPath();
  ctx.roundRect(x - 13, top - 26, 26, height + 52, 9);
  ctx.fill();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath();
  ctx.roundRect(x - 13, top - 26, 26, 18, 8);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x - 13, bottom + 8, 26, 18, 8);
  ctx.fill();
  // glass tube
  ctx.fillStyle = 'rgba(16,34,40,0.92)';
  ctx.beginPath();
  ctx.roundRect(x - 7, top, 14, height, 7);
  ctx.fill();
  // water column with a meniscus that bobs
  const bob = Math.sin(now / 540) * 2;
  const waterH = Math.max(8, level * height + bob);
  const wgrad = ctx.createLinearGradient(0, bottom - waterH, 0, bottom);
  wgrad.addColorStop(0, '#7fd4de');
  wgrad.addColorStop(1, '#1f6f7a');
  ctx.fillStyle = wgrad;
  ctx.beginPath();
  ctx.roundRect(x - 5, bottom - waterH, 10, waterH, 5);
  ctx.fill();
  // float bead riding the surface
  ctx.fillStyle = '#e8c476';
  ctx.beginPath();
  ctx.arc(x, bottom - waterH, 6.5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath();
  ctx.arc(x, bottom - waterH, 2.6, 0, TAU);
  ctx.fill();
  // tick marks and labels
  ctx.fillStyle = 'rgba(240,214,150,0.9)';
  ctx.font = '700 11px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const marks = [[0, 'LOW'], [0.33, '1m'], [0.66, '2m'], [1, 'HIGH']];
  for (const [frac, label] of marks) {
    const y = bottom - frac * height;
    ctx.fillRect(x + 10, y - 1, frac === 0 || frac === 1 ? 14 : 9, 2);
    ctx.fillText(label, x + 28, y);
  }
  // title, vertical feel via stacked letters is noisy; a small plate instead
  ctx.fillStyle = '#e9dfc8';
  ctx.font = 'italic 700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE', x, top - 38);
  // warning tint once the water passes two thirds
  if (level > 0.66) {
    const pulse = 0.35 + 0.3 * Math.sin(now / 260);
    ctx.strokeStyle = `rgba(255,120,90,${pulse.toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x - 15, top - 28, 30, height + 56, 10);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- lightning -------------------------------------------------------------
// A double-flash every 17-29 seconds, seen mostly through the window and as
// a cold wash over the whole room. The schedule is derived from the clock so
// no state has to be kept between frames.
function lightningStrength(now) {
  const cycle = 23000;
  const t = now % cycle;
  const seedBeat = Math.floor(now / cycle);
  if (seedBeat % 3 === 2) return 0; // some cycles stay dark
  if (t < 90) return 0.85 * (1 - t / 90);
  if (t > 210 && t < 340) return 0.55 * (1 - (t - 210) / 130);
  if (t > 520 && t < 600) return 0.3 * (1 - (t - 520) / 80);
  return 0;
}

function drawLightning(ctx, now) {
  const s = lightningStrength(now);
  if (s <= 0.01) return;
  ctx.save();
  // cold wash
  ctx.fillStyle = `rgba(190,214,255,${(s * 0.16).toFixed(3)})`;
  ctx.fillRect(0, 56, 1280, 584);
  // window blaze
  const blaze = ctx.createRadialGradient(180, 210, 10, 180, 210, 260);
  blaze.addColorStop(0, `rgba(225,238,255,${(s * 0.75).toFixed(3)})`);
  blaze.addColorStop(1, 'rgba(225,238,255,0)');
  ctx.fillStyle = blaze;
  ctx.fillRect(0, 56, 520, 520);
  // a jagged bolt silhouette inside the window glass
  ctx.strokeStyle = `rgba(240,248,255,${Math.min(1, s + 0.25).toFixed(3)})`;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const bx = 196;
  const by = 118;
  ctx.moveTo(bx, by);
  ctx.lineTo(bx - 16, by + 52);
  ctx.lineTo(bx + 4, by + 58);
  ctx.lineTo(bx - 24, by + 122);
  ctx.lineTo(bx - 2, by + 118);
  ctx.lineTo(bx - 34, by + 182);
  ctx.stroke();
  ctx.restore();
}

// ---- breathing chart scraps -------------------------------------------------
// Loose charts on the desk and floor lift a corner whenever a draught finds
// them, hinting the room is sealed but not still.
const scraps = [
  { x: 968, y: 414, w: 74, h: 30, rot: -0.06, phase: 0.4 },
  { x: 452, y: 560, w: 64, h: 26, rot: 0.12, phase: 2.1 },
  { x: 1086, y: 566, w: 58, h: 24, rot: -0.18, phase: 4.0 },
  { x: 238, y: 576, w: 52, h: 22, rot: 0.3, phase: 5.3 },
];

function drawScraps(ctx, now) {
  ctx.save();
  for (const sc of scraps) {
    const lift = Math.max(0, Math.sin(now / 1500 + sc.phase)) ** 3;
    ctx.save();
    ctx.translate(sc.x, sc.y);
    ctx.rotate(sc.rot);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-sc.w / 2 + 3, -sc.h / 2 + 4 + lift * 3, sc.w, sc.h);
    ctx.fillStyle = '#e9dfc8';
    ctx.beginPath();
    ctx.moveTo(-sc.w / 2, -sc.h / 2);
    ctx.lineTo(sc.w / 2, -sc.h / 2 - lift * 9);
    ctx.lineTo(sc.w / 2, sc.h / 2);
    ctx.lineTo(-sc.w / 2, sc.h / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(122,154,168,0.8)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-sc.w / 2 + 6, 2);
    ctx.bezierCurveTo(-sc.w / 6, -sc.h / 3, sc.w / 6, sc.h / 4, sc.w / 2 - 7, -3 - lift * 5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(184,69,46,0.75)';
    ctx.beginPath();
    ctx.moveTo(-sc.w / 2 + 9, sc.h / 2 - 6);
    ctx.lineTo(sc.w / 2 - 12, -sc.h / 2 + 6 - lift * 6);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// ---- lamp halo breathing ----------------------------------------------------
// The hanging lamp's halo swells and settles like a held breath; when all
// three locks stand open it warms toward dawn gold.
function drawLampHalo(ctx, state, now) {
  const breathe = 0.9 + Math.sin(now / 2100) * 0.1;
  const radius = 330 * breathe;
  const open = (state.locks.padlock ? 1 : 0) + (state.locks.keypad ? 1 : 0) + (state.locks.dial ? 1 : 0);
  const warmth = open / 3;
  const r = Math.round(255);
  const g = Math.round(205 + warmth * 24);
  const b = Math.round(120 + warmth * 60);
  const halo = ctx.createRadialGradient(640, 132, 8, 640, 132, radius);
  halo.addColorStop(0, `rgba(${r},${g},${b},0.20)`);
  halo.addColorStop(0.55, `rgba(${r},${g},${b},0.07)`);
  halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
  ctx.save();
  ctx.fillStyle = halo;
  ctx.fillRect(640 - radius, 56, radius * 2, 560);
  ctx.restore();
}

// ---- public entry -----------------------------------------------------------
// Called once per frame after the room is painted and before any close-up
// panel, so panels stay crisp above the weather.
export function drawAmbience(ctx, state, now) {
  if (state.screen === 'title') {
    drawLampHalo(ctx, state, now);
    drawDust(ctx, now);
    return;
  }
  const level = drawTideWater(ctx, state, now);
  drawRipples(ctx, now, 0.35 + level * 0.6);
  drawScraps(ctx, now);
  drawLampHalo(ctx, state, now);
  drawDust(ctx, now);
  drawLightning(ctx, now);
  if (!state.zoom && state.screen === 'room') drawTideGauge(ctx, state, now, level);
}

export function ambienceSummary(state, now) {
  const level = tideLevel(state, now);
  if (level < 0.3) return 'The tide mutters under the sill.';
  if (level < 0.55) return 'Water is feeling its way across the boards.';
  if (level < 0.8) return 'The archive floor is a shallow sea now.';
  return 'The tide wants this room back. Hurry.';
}

// ---- cobwebs in the high corners -------------------------------------------
// Nobody has dusted this archive in years. Webs sag in the top corners and
// tremble when lightning rolls, each strand a quadratic curve to a hub.
const webs = [
  { x: 66, y: 96, r: 92, flip: 1 },
  { x: 1214, y: 96, r: 104, flip: -1 },
  { x: 540, y: 92, r: 58, flip: 1 },
];

function drawCobwebs(ctx, now) {
  const tremble = lightningStrength(now) * 2.2;
  ctx.save();
  ctx.strokeStyle = 'rgba(220,232,235,0.34)';
  ctx.lineWidth = 1.1;
  for (const web of webs) {
    const spokes = 7;
    const ends = [];
    for (let i = 0; i < spokes; i++) {
      const ang = (i / (spokes - 1)) * Math.PI * 0.52;
      const ex = web.x + web.flip * Math.cos(ang) * web.r;
      const ey = web.y + Math.sin(ang) * web.r;
      ends.push([ex, ey]);
      ctx.beginPath();
      ctx.moveTo(web.x, web.y);
      ctx.quadraticCurveTo(
        web.x + web.flip * Math.cos(ang) * web.r * 0.55,
        web.y + Math.sin(ang) * web.r * 0.55 + 5 + tremble,
        ex,
        ey,
      );
      ctx.stroke();
    }
    for (const ring of [0.34, 0.55, 0.76, 0.95]) {
      ctx.beginPath();
      ends.forEach(([ex, ey], i) => {
        const px = web.x + (ex - web.x) * ring;
        const py = web.y + (ey - web.y) * ring + Math.sin(ring * 9 + i) * 2;
        if (i === 0) ctx.moveTo(px, py);
        else {
          const [qx, qy] = ends[i - 1];
          const mx = web.x + (qx - web.x) * ring;
          const my = web.y + (qy - web.y) * ring;
          ctx.quadraticCurveTo((mx + px) / 2, (my + py) / 2 + 6 * ring, px, py);
        }
      });
      ctx.stroke();
    }
    // one patient spider, descending and climbing on silk
    const drop = 26 + Math.sin(now / 2600 + web.r) * 16;
    const sx = web.x + web.flip * web.r * 0.42;
    ctx.strokeStyle = 'rgba(220,232,235,0.5)';
    ctx.beginPath();
    ctx.moveTo(sx, web.y + web.r * 0.3);
    ctx.lineTo(sx, web.y + web.r * 0.3 + drop);
    ctx.stroke();
    ctx.fillStyle = '#1c262c';
    ctx.beginPath();
    ctx.ellipse(sx, web.y + web.r * 0.3 + drop + 5, 4.6, 6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#1c262c';
    ctx.lineWidth = 1.3;
    for (const side of [-1, 1]) {
      for (let leg = 0; leg < 4; leg++) {
        const ly = web.y + web.r * 0.3 + drop + 1 + leg * 2.6;
        ctx.beginPath();
        ctx.moveTo(sx + side * 3, ly);
        ctx.lineTo(sx + side * (9 + leg), ly - 3 + leg * 2.4);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(220,232,235,0.34)';
    ctx.lineWidth = 1.1;
  }
  ctx.restore();
}

// ---- a candle stub on the windowsill ---------------------------------------
// Someone left a candle burning against the dark. Its flame leans with the
// draught under the door and gutters whenever lightning cracks.
function drawCandle(ctx, now) {
  const x = 150;
  const y = 372;
  const gutter = lightningStrength(now) * 0.7;
  const lean = Math.sin(now / 700) * 2.4 + gutter * 7;
  const flameH = 17 + Math.sin(now / 130) * 2.6 - gutter * 8;
  ctx.save();
  const glow = ctx.createRadialGradient(x, y - 26, 4, x, y - 26, 96);
  glow.addColorStop(0, 'rgba(255,190,100,0.42)');
  glow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 96, y - 122, 192, 192);
  // brass saucer and wax body with drips
  ctx.fillStyle = '#8a6420';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, 26, 7, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e9dfc8';
  ctx.beginPath();
  ctx.roundRect(x - 11, y - 34, 22, 38, 5);
  ctx.fill();
  ctx.fillStyle = '#d9c9a4';
  for (const [dx, len] of [[-8, 15], [3, 22], [9, 11]]) {
    ctx.beginPath();
    ctx.roundRect(x + dx - 2.4, y - 34, 4.8, len, 2.4);
    ctx.fill();
  }
  // wick and teardrop flame, outer then core
  ctx.strokeStyle = '#2c2113';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x + lean * 0.4, y - 40);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,160,60,0.92)';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 38);
  ctx.quadraticCurveTo(x - 7, y - 38 - flameH * 0.6, x + lean, y - 40 - flameH);
  ctx.quadraticCurveTo(x + 7, y - 38 - flameH * 0.6, x + 6, y - 38);
  ctx.quadraticCurveTo(x, y - 33, x - 6, y - 38);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,236,180,0.95)';
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 38);
  ctx.quadraticCurveTo(x - 3.4, y - 38 - flameH * 0.4, x + lean * 0.8, y - 40 - flameH * 0.62);
  ctx.quadraticCurveTo(x + 3.4, y - 38 - flameH * 0.4, x + 3, y - 38);
  ctx.quadraticCurveTo(x, y - 35, x - 3, y - 38);
  ctx.fill();
  ctx.restore();
}

// ---- harbour sounds made visible --------------------------------------------
// Every so often a gull crosses the window, a pale chevron against the rain,
// and the buoy bell outside sends one slow ring of light across the glass.
function drawHarbour(ctx, now) {
  ctx.save();
  const gullCycle = 19000;
  const gt = (now % gullCycle) / gullCycle;
  if (gt < 0.22) {
    const gx = 92 + (gt / 0.22) * 190;
    const gy = 168 + Math.sin(gt * 40) * 9 - gt * 60;
    const flap = Math.sin(now / 120) * 7;
    ctx.strokeStyle = 'rgba(232,238,240,0.85)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx - 17, gy + flap);
    ctx.quadraticCurveTo(gx - 6, gy - 6, gx, gy);
    ctx.quadraticCurveTo(gx + 6, gy - 6, gx + 17, gy + flap);
    ctx.stroke();
  }
  const bellCycle = 11000;
  const bt = (now % bellCycle) / bellCycle;
  if (bt < 0.3) {
    const r = 12 + bt * 210;
    ctx.strokeStyle = `rgba(170,220,228,${(0.34 * (1 - bt / 0.3)).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(120, 330, r, -0.5, 1.15);
    ctx.stroke();
  }
  ctx.restore();
}

// Second ambience layer, called with the first: webs, candle, harbour.
export function drawAmbienceExtra(ctx, state, now) {
  if (state.zoom) return;
  drawCobwebs(ctx, now);
  drawHarbour(ctx, now);
  if (state.screen === 'room') drawCandle(ctx, now);
}

// ---- dawn rays through the keyhole side ------------------------------------
// As each lock opens, a warmer shaft of dawn leans further into the room
// from the door side, so progress is visible in the light itself before
// the escape card ever appears. Rays sway almost imperceptibly.
export function drawDawnRays(ctx, state, now) {
  const open = (state.locks.padlock ? 1 : 0)
    + (state.locks.keypad ? 1 : 0)
    + (state.locks.dial ? 1 : 0);
  if (open === 0 || state.zoom) return;
  const strength = open / 3;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const originX = 778;
  const originY = 300;
  const rays = [
    { angle: 2.62, length: 620, width: 54 },
    { angle: 2.86, length: 700, width: 72 },
    { angle: 3.08, length: 640, width: 46 },
    { angle: 3.32, length: 560, width: 60 },
  ];
  rays.forEach((ray, i) => {
    const sway = Math.sin(now / 2800 + i * 1.7) * 0.018;
    const ang = ray.angle + sway;
    const endX = originX + Math.cos(ang) * ray.length;
    const endY = originY + Math.sin(ang) * ray.length * 0.62;
    const grad = ctx.createLinearGradient(originX, originY, endX, endY);
    const alpha = 0.05 + strength * 0.11;
    grad.addColorStop(0, `rgba(255,214,140,${alpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(originX, originY - ray.width * 0.18);
    ctx.lineTo(endX, endY - ray.width);
    ctx.lineTo(endX, endY + ray.width);
    ctx.lineTo(originX, originY + ray.width * 0.18);
    ctx.closePath();
    ctx.fill();
  });
  // warm pool where the light lands on the rug
  const pool = ctx.createRadialGradient(430, 596, 8, 430, 596, 300);
  pool.addColorStop(0, `rgba(255,206,120,${(strength * 0.16).toFixed(3)})`);
  pool.addColorStop(1, 'rgba(255,206,120,0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(430, 596, 300, 44, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---- salt crystals on the skirting ------------------------------------------
// Where tide water dried on earlier nights it left lace of salt along the
// skirting boards, glittering whenever the lamp halo breathes over it.
const saltCrystals = (() => {
  const rnd = seeded(90210);
  const list = [];
  for (let i = 0; i < 64; i++) {
    list.push({
      x: 76 + rnd() * 1128,
      y: 528 + rnd() * 16,
      size: 1 + rnd() * 2.6,
      phase: rnd() * TAU,
    });
  }
  return list;
})();

export function drawSaltLace(ctx, state, now) {
  if (state.zoom) return;
  ctx.save();
  for (const crystal of saltCrystals) {
    const glint = 0.25 + 0.75 * Math.max(0, Math.sin(now / 900 + crystal.phase));
    ctx.fillStyle = `rgba(238,246,244,${(glint * 0.75).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(crystal.x, crystal.y - crystal.size);
    ctx.lineTo(crystal.x + crystal.size, crystal.y);
    ctx.lineTo(crystal.x, crystal.y + crystal.size);
    ctx.lineTo(crystal.x - crystal.size, crystal.y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
