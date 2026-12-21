// achievements.js — quiet honours for the way a player escapes: first key,
// clean hands, a fast tide-beating run, a patient scholar who read every
// clue. Honours are earned from state alone, announced with a small brass
// toast in the corner, and listed on the escape card's margin. They never
// gate progress; they only remember how the room was beaten.

const TAU = Math.PI * 2;

export const HONOURS = [
  {
    id: 'first-find',
    title: 'Plain Sight',
    detail: 'Found the brass key under the rug',
    test: (s) => s.inventory.includes('brassKey'),
  },
  {
    id: 'toolbox',
    title: 'Toolbox',
    detail: 'Carried the screwdriver and the crank',
    test: (s) => s.inventory.includes('screwdriver') && s.inventory.includes('crank'),
  },
  {
    id: 'first-lock',
    title: 'First Bolt',
    detail: 'Opened any one of the three locks',
    test: (s) => s.locks.padlock || s.locks.keypad || s.locks.dial,
  },
  {
    id: 'clock-reader',
    title: 'Clock Reader',
    detail: 'Cracked the keypad from the stopped clock',
    test: (s) => s.locks.keypad,
  },
  {
    id: 'tide-singer',
    title: 'Tide Singer',
    detail: 'Set the dial wave, moon, star, shell',
    test: (s) => s.locks.dial,
  },
  {
    id: 'iron-hand',
    title: 'Iron Hand',
    detail: 'Turned the heavy iron key',
    test: (s) => s.locks.padlock,
  },
  {
    id: 'clean-hands',
    title: 'Clean Hands',
    detail: 'Escaped without asking for a hint',
    test: (s) => s.screen === 'escaped' && s.hintsUsed === 0,
  },
  {
    id: 'swift-tide',
    title: 'Swift Tide',
    detail: 'Escaped in under three minutes',
    test: (s) => s.screen === 'escaped' && s.escapedAt > 0 &&
      (s.escapedAt - s.startedAt) < 180000,
  },
  {
    id: 'scholar',
    title: 'Archive Scholar',
    detail: 'Searched the room at least thirty times',
    test: (s) => s.clicks >= 30,
  },
  {
    id: 'full-pockets',
    title: 'Full Pockets',
    detail: 'Held all four found things at once',
    test: (s) => s.inventory.length >= 4,
  },
];

const earned = new Map(); // id -> timestamp first earned
const toastQueue = [];
let activeToast = null;

export function resetHonours() {
  earned.clear();
  toastQueue.length = 0;
  activeToast = null;
}

export function earnedHonours() {
  return HONOURS.filter((h) => earned.has(h.id));
}

export function honourCount() {
  return earned.size;
}

// Poll once per frame; newly satisfied honours join the toast queue.
export function pollHonours(state, now) {
  if (state.screen === 'title') return;
  for (const honour of HONOURS) {
    if (earned.has(honour.id)) continue;
    let ok = false;
    try {
      ok = honour.test(state) === true;
    } catch {
      ok = false;
    }
    if (ok) {
      earned.set(honour.id, now);
      toastQueue.push({ honour, queuedAt: now });
    }
  }
  if (!activeToast && toastQueue.length > 0) {
    activeToast = { ...toastQueue.shift(), shownAt: now };
  }
  if (activeToast && now - activeToast.shownAt > 3400) {
    activeToast = toastQueue.length > 0
      ? { ...toastQueue.shift(), shownAt: now }
      : null;
  }
}

function drawMedal(ctx, x, y, r, now) {
  const spin = Math.sin(now / 420) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  // ribbon tails
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, r * 0.4);
  ctx.lineTo(-r * 0.15, r * 0.4);
  ctx.lineTo(-r * 0.35, r * 1.5);
  ctx.lineTo(-r * 0.72, r * 1.28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#31456e';
  ctx.beginPath();
  ctx.moveTo(r * 0.15, r * 0.4);
  ctx.lineTo(r * 0.55, r * 0.4);
  ctx.lineTo(r * 0.72, r * 1.28);
  ctx.lineTo(r * 0.35, r * 1.5);
  ctx.closePath();
  ctx.fill();
  // medal disc with a star
  const disc = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.2, 0, 0, r);
  disc.addColorStop(0, '#ffe9b8');
  disc.addColorStop(0.6, '#e8c476');
  disc.addColorStop(1, '#b8862f');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 2, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r * 0.58 : r * 0.25;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHonourToast(ctx, now) {
  if (!activeToast) return;
  const age = now - activeToast.shownAt;
  const slide = Math.min(1, age / 320);
  const ease = 1 - (1 - slide) ** 3;
  const fade = age > 2900 ? Math.max(0, 1 - (age - 2900) / 500) : 1;
  const w = 330;
  const h = 74;
  const x = 1280 - 24 - w + (1 - ease) * 380;
  const y = 640 - h - 18;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = 'rgba(10,24,30,0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 13);
  ctx.fill();
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 13);
  ctx.stroke();
  drawMedal(ctx, x + 42, y + 32, 21, now);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(233,223,200,0.72)';
  ctx.font = '700 11px Verdana, sans-serif';
  ctx.fillText('HONOUR EARNED', x + 78, y + 17);
  ctx.fillStyle = '#ffd682';
  ctx.font = '700 20px Georgia, serif';
  ctx.fillText(activeToast.honour.title, x + 78, y + 39);
  ctx.fillStyle = 'rgba(245,236,216,0.88)';
  ctx.font = 'italic 600 13px Georgia, serif';
  ctx.fillText(activeToast.honour.detail, x + 78, y + 60);
  ctx.restore();
}

// A compact honours strip for the escape screen margin: one medal pip per
// honour in the catalogue, lit when earned, dim when the tide kept it.
export function drawHonourStrip(ctx, cx, y, now) {
  const total = HONOURS.length;
  const gap = 34;
  const startX = cx - ((total - 1) * gap) / 2;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(233,223,200,0.75)';
  ctx.font = '700 11px Verdana, sans-serif';
  ctx.fillText(`HONOURS ${earned.size} OF ${total}`, cx, y - 26);
  HONOURS.forEach((honour, i) => {
    const x = startX + i * gap;
    const got = earned.has(honour.id);
    if (got) {
      drawMedal(ctx, x, y, 12, now + i * 140);
    } else {
      ctx.fillStyle = 'rgba(70,90,100,0.55)';
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(200,210,215,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, 11, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(220,228,232,0.5)';
      ctx.font = '700 12px Verdana, sans-serif';
      ctx.fillText('?', x, y + 1);
    }
  });
  ctx.restore();
}

export function honourLine() {
  const got = earnedHonours();
  if (got.length === 0) return 'No honours yet — the room is still deciding.';
  return got.map((h) => h.title).join(' · ');
}

// ---- next honour whisper ----------------------------------------------------
// A faint line in the lower-left corner names the nearest unearned honour
// whose condition is already partly met, so honours feel like a trail of
// breadcrumbs rather than a hidden checklist. It stays silent on the title
// screen, inside close-ups, and once every honour is earned.
const WHISPERS = [
  {
    id: 'first-find',
    ready: (s) => !s.inventory.includes('brassKey'),
    line: 'Next honour: Plain Sight — something small hides in plain sight.',
  },
  {
    id: 'toolbox',
    ready: (s) => s.inventory.length >= 1,
    line: 'Next honour: Toolbox — carry the screwdriver and the crank.',
  },
  {
    id: 'full-pockets',
    ready: (s) => s.inventory.length >= 2,
    line: 'Next honour: Full Pockets — hold all four found things.',
  },
  {
    id: 'first-lock',
    ready: (s) => s.inventory.length >= 3,
    line: 'Next honour: First Bolt — any one lock will do.',
  },
  {
    id: 'scholar',
    ready: (s) => s.clicks >= 12,
    line: 'Next honour: Archive Scholar — keep searching the room.',
  },
  {
    id: 'clean-hands',
    ready: (s) => s.hintsUsed === 0 && s.clicks >= 6,
    line: 'Next honour: Clean Hands — escape without a hint.',
  },
];

export function nextHonourWhisper(state) {
  for (const whisper of WHISPERS) {
    if (earned.has(whisper.id)) continue;
    if (whisper.ready(state)) return whisper.line;
  }
  const remaining = HONOURS.filter((h) => !earned.has(h.id));
  if (remaining.length === 0) return 'Every honour earned. The vault applauds.';
  return `Next honour: ${remaining[0].title} — ${remaining[0].detail}.`;
}

export function drawHonourWhisper(ctx, state, now) {
  if (state.screen !== 'room' || state.zoom) return;
  const line = nextHonourWhisper(state);
  if (!line) return;
  ctx.save();
  ctx.font = 'italic 600 13.5px Georgia, serif';
  const w = ctx.measureText(line).width + 44;
  const x = 18;
  const y = 640 - 44;
  const breathe = 0.72 + Math.sin(now / 1600) * 0.14;
  ctx.globalAlpha = breathe;
  ctx.fillStyle = 'rgba(10,24,30,0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 32, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,0.55)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 32, 16);
  ctx.stroke();
  drawMedal(ctx, x + 19, y + 15, 9, now);
  ctx.fillStyle = 'rgba(245,236,216,0.92)';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(line, x + 36, y + 17);
  ctx.restore();
}

export function honourProgress() {
  const got = earned.size;
  const total = HONOURS.length;
  return {
    earned: got,
    total,
    fraction: total === 0 ? 1 : got / total,
    remaining: HONOURS.filter((h) => !earned.has(h.id)).map((h) => h.title),
  };
}
