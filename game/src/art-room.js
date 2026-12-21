// art-room.js — the one room, drawn whole in a single frame: a flooded map
// archive at night. Back wall with the three-lock door, bookshelf left, desk
// and painting right, stopped clock, rain window, lamp glow, curled rug.
// Everything is canvas vector art; no image files.

export const W = 1280;
export const H = 720;
export const HUD_H = 56;
export const INV_Y = 640;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, size, color, align = 'left', weight = '600', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// ---- small painted symbols (book spines, dial wheels) ----
export function drawSymbol(ctx, name, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.11);
  ctx.lineCap = 'round';
  if (name === 'wave') {
    for (const dy of [-s * 0.28, s * 0.22]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -s + (2 * s * i) / 24;
        const py = dy + Math.sin((i / 24) * Math.PI * 2) * s * 0.22;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (name === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.85, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(s * 0.45, 0, s * 0.68, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? s : s * 0.42;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (name === 'shell') {
    ctx.beginPath();
    ctx.arc(0, s * 0.55, s * 0.95, Math.PI, 0);
    ctx.closePath();
    ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.55);
      ctx.lineTo(Math.sin(i * 0.5) * s * 0.92, s * 0.55 - Math.cos(i * 0.5) * s * 0.92);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, s * 0.55, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === 'anchor') {
    ctx.beginPath();
    ctx.arc(0, -s * 0.62, s * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.36); ctx.lineTo(0, s * 0.8);
    ctx.moveTo(-s * 0.55, -s * 0.05); ctx.lineTo(s * 0.55, -s * 0.05);
    ctx.moveTo(-s * 0.8, s * 0.25);
    ctx.quadraticCurveTo(-s * 0.8, s * 0.85, 0, s * 0.85);
    ctx.quadraticCurveTo(s * 0.8, s * 0.85, s * 0.8, s * 0.25);
    ctx.stroke();
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * s * 0.8, s * 0.02);
      ctx.lineTo(sx * s * 0.58, s * 0.3);
      ctx.lineTo(sx * s * 1.0, s * 0.34);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

// ---- inventory item icons ----
export function drawItemIcon(ctx, item, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (item === 'brassKey' || item === 'ironKey') {
    const metal = item === 'brassKey' ? '#d9a84e' : '#9fb2ba';
    const dark = item === 'brassKey' ? '#8a6420' : '#54666e';
    ctx.strokeStyle = metal;
    ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.34, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.12, 0); ctx.lineTo(s * 0.85, 0); ctx.stroke();
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.moveTo(s * 0.55, 0); ctx.lineTo(s * 0.55, s * 0.34);
    ctx.moveTo(s * 0.85, 0); ctx.lineTo(s * 0.85, s * 0.44);
    ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.1, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'screwdriver') {
    ctx.rotate(-0.6);
    ctx.fillStyle = '#b8452e';
    rr(ctx, -s * 0.85, -s * 0.2, s * 0.85, s * 0.4, s * 0.18); ctx.fill();
    ctx.fillStyle = '#7e2a1a';
    rr(ctx, -s * 0.85, -s * 0.2, s * 0.2, s * 0.4, s * 0.09); ctx.fill();
    ctx.fillStyle = '#c8d4d9';
    ctx.fillRect(0, -s * 0.07, s * 0.8, s * 0.14);
    ctx.beginPath();
    ctx.moveTo(s * 0.8, -s * 0.07); ctx.lineTo(s * 0.98, 0); ctx.lineTo(s * 0.8, s * 0.07);
    ctx.closePath(); ctx.fill();
  } else if (item === 'crank') {
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = s * 0.15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.7, s * 0.45);
    ctx.lineTo(-s * 0.7, -s * 0.1);
    ctx.lineTo(s * 0.35, -s * 0.1);
    ctx.lineTo(s * 0.35, -s * 0.55);
    ctx.stroke();
    ctx.fillStyle = '#6e4a17';
    rr(ctx, s * 0.18, -s * 0.85, s * 0.34, s * 0.42, s * 0.12); ctx.fill();
    ctx.fillStyle = '#e8c476';
    ctx.fillRect(-s * 0.86, s * 0.32, s * 0.32, s * 0.32);
  }
  ctx.restore();
}

// ---- the room ----
const BOOK_COLORS = ['#7a3b2e', '#2e5a6e', '#8a6d2f', '#4a5d3a', '#5d3a5e', '#94502f', '#33566b', '#6e2e3a'];

export function drawBooks(ctx, x, y, w, seed, clueRow) {
  let bx = x;
  let i = 0;
  while (bx < x + w - 14) {
    const bw = 15 + ((seed * (i + 3) * 7) % 11);
    const bh = 62 + ((seed * (i + 5) * 13) % 22);
    ctx.fillStyle = BOOK_COLORS[(seed + i) % BOOK_COLORS.length];
    rr(ctx, bx, y + 88 - bh, bw, bh, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,235,190,.55)';
    ctx.fillRect(bx + 2, y + 88 - bh + 8, bw - 4, 2);
    ctx.fillRect(bx + 2, y + 88 - 12, bw - 4, 2);
    bx += bw + 2;
    i++;
  }
  if (clueRow) {
    // the four tide books, spines marked wave / moon / star / shell
    const symbols = ['wave', 'moon', 'star', 'shell'];
    const cols = ['#1f6f7a', '#31456e', '#8a6d2f', '#7a4a5e'];
    symbols.forEach((sym, k) => {
      const px = x + 26 + k * 46;
      ctx.fillStyle = cols[k];
      rr(ctx, px, y + 6, 40, 82, 3); ctx.fill();
      ctx.strokeStyle = 'rgba(240,214,150,.8)';
      ctx.lineWidth = 1.5;
      rr(ctx, px + 4, y + 10, 32, 74, 2); ctx.stroke();
      drawSymbol(ctx, sym, px + 20, y + 40, 11, '#f0d696');
      text(ctx, String(k + 1), px + 20, y + 74, 13, '#f0d696', 'center', '700');
    });
  }
}

export function drawClockFace(ctx, x, y, r, big) {
  ctx.fillStyle = '#3a2c1c';
  ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9dfc8';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a7648';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 4, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const r1 = r - (i % 3 === 0 ? 13 : 8);
    ctx.strokeStyle = '#4a3b22';
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.6;
    ctx.beginPath();
    ctx.moveTo(x + Math.sin(a) * r1, y - Math.cos(a) * r1);
    ctx.lineTo(x + Math.sin(a) * (r - 5), y - Math.cos(a) * (r - 5));
    ctx.stroke();
  }
  if (big) {
    text(ctx, '12', x, y - r + 24, 20, '#4a3b22', 'center', '700');
    text(ctx, '6', x, y + r - 24, 20, '#4a3b22', 'center', '700');
    text(ctx, '3', x + r - 22, y, 20, '#4a3b22', 'center', '700');
    text(ctx, '9', x - r + 22, y, 20, '#4a3b22', 'center', '700');
  }
  // stopped at 4:17 — hour hand just past 4, minute hand on 17 minutes
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2;
  const minA = (17 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#2c2113';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(3, r * 0.07);
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(hourA) * r * 0.52, y - Math.cos(hourA) * r * 0.52); ctx.stroke();
  ctx.lineWidth = Math.max(2, r * 0.045);
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + Math.sin(minA) * r * 0.78, y - Math.cos(minA) * r * 0.78); ctx.stroke();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath(); ctx.arc(x, y, Math.max(3, r * 0.07), 0, Math.PI * 2); ctx.fill();
}

function drawWindow(ctx, now) {
  const x = 96, y = 104, w = 168, h = 252;
  ctx.fillStyle = '#0d2233';
  rr(ctx, x, y, w, h, 6); ctx.fill();
  const sky = grad(ctx, x, y, x, y + h, [[0, '#16324a'], [0.6, '#0f2a3d'], [1, '#0a1e2e']]);
  ctx.fillStyle = sky;
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 4); ctx.fill();
  // moon + sea
  ctx.fillStyle = '#e8e4cf';
  ctx.beginPath(); ctx.arc(x + w - 44, y + 48, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16324a';
  ctx.beginPath(); ctx.arc(x + w - 54, y + 42, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#123a4d';
  ctx.fillRect(x + 8, y + h - 74, w - 16, 66);
  ctx.strokeStyle = 'rgba(190,225,235,.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const wy = y + h - 62 + i * 9;
    const off = Math.sin(now / 700 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(x + 20 + off, wy);
    ctx.quadraticCurveTo(x + w / 2, wy - 4, x + w - 24 - off, wy);
    ctx.stroke();
  }
  // rain streaks
  ctx.strokeStyle = 'rgba(180,215,230,.45)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 26; i++) {
    const rx = x + 14 + ((i * 53) % (w - 28));
    const ry = y + 12 + (((i * 97) + Math.floor(now / 9)) % (h - 30));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 13); ctx.stroke();
  }
  // frame + mullions
  ctx.strokeStyle = '#4a3823';
  ctx.lineWidth = 9;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  // tide water creeping under the sill
  ctx.fillStyle = 'rgba(70,150,165,.35)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 26, 120, 13, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawShelf(ctx, state) {
  const x = 292, y = 128, w = 236, h = 392;
  ctx.fillStyle = '#2c1f12';
  rr(ctx, x - 8, y - 10, w + 16, h + 16, 5); ctx.fill();
  ctx.fillStyle = '#3d2b17';
  rr(ctx, x, y, w, h, 4); ctx.fill();
  for (let row = 0; row < 4; row++) {
    const ry = y + 8 + row * 97;
    ctx.fillStyle = '#241809';
    ctx.fillRect(x + 6, ry, w - 12, 88);
    if (row === 1) drawBooks(ctx, x + 10, ry, w - 20, 3, true);
    else drawBooks(ctx, x + 10, ry, w - 20, row * 2 + 1, false);
    ctx.fillStyle = '#54391d';
    ctx.fillRect(x + 2, ry + 88, w - 4, 8);
  }
  // a brass globe on top
  const gx = x + w - 34, gy = y - 34;
  ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(gx, gy + 22); ctx.lineTo(gx, y - 8); ctx.stroke();
  ctx.fillStyle = '#1f6f7a';
  ctx.beginPath(); ctx.arc(gx, gy, 23, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,214,150,.75)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(gx, gy, 23, 9, -0.4, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(gx, gy, 9, 23, -0.4, 0, Math.PI * 2); ctx.stroke();
}

export function drawDoor(ctx, state, x, y, w, h, now) {
  // stone arch
  ctx.fillStyle = '#22303a';
  rr(ctx, x - 26, y - 34, w + 52, h + 34, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(160,190,200,.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 26, y - 34 + (h + 34) * (i + 1) / 6);
    ctx.lineTo(x + w + 26, y - 34 + (h + 34) * (i + 1) / 6);
    ctx.stroke();
  }
  // doorway darkness / dawn light when open
  const swing = state.doorSwing;
  if (swing > 0.02) {
    const light = grad(ctx, x, y, x, y + h, [[0, '#ffe9b8'], [0.55, '#f7c873'], [1, '#d98a4a']]);
    ctx.fillStyle = light;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,250,230,.9)';
    ctx.beginPath(); ctx.arc(x + w * 0.68, y + h * 0.3, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(70,110,120,.55)';
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.78);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.66, x + w, y + h * 0.8);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#10181d';
    ctx.fillRect(x, y, w, h);
  }
  // the door leaf itself, swinging toward the viewer-left
  const leafW = w * (1 - swing * 0.86);
  if (leafW > 6) {
    const wood = grad(ctx, x, y, x + leafW, y, [[0, '#4a3420'], [0.5, '#5d4226'], [1, '#3c2a18']]);
    ctx.fillStyle = wood;
    ctx.fillRect(x, y, leafW, h);
    ctx.strokeStyle = 'rgba(20,12,5,.65)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (leafW * i) / 5, y + 4);
      ctx.lineTo(x + (leafW * i) / 5, y + h - 4);
      ctx.stroke();
    }
    ctx.fillStyle = '#2e2a26';
    for (const by of [0.14, 0.5, 0.86]) ctx.fillRect(x, y + h * by - 9, leafW, 18);
    ctx.fillStyle = '#c9973f';
    for (const by of [0.14, 0.5, 0.86]) {
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(x + leafW * (0.14 + i * 0.24), y + h * by, 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (swing < 0.4) drawDoorLocks(ctx, state, x, y, w, h, now);
  }
}

function lockBadge(ctx, x, y, open, label) {
  ctx.fillStyle = open ? '#2e7d5b' : '#8a3b2e';
  rr(ctx, x - 34, y - 13, 68, 26, 13); ctx.fill();
  text(ctx, open ? 'OPEN' : label, x, y + 1, 12, '#f5ecd8', 'center', '700', 'Verdana, sans-serif');
}

function drawDoorLocks(ctx, state, x, y, w, h, now) {
  const cx = x + w / 2;
  // 1 — iron padlock on a chain, upper left of the leaf
  const px = x + w * 0.3, py = y + h * 0.3;
  ctx.strokeStyle = '#39434a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 8, py - 44); ctx.lineTo(px, py - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + w - 8, py - 44); ctx.lineTo(px, py - 12); ctx.stroke();
  ctx.strokeStyle = '#aebec6'; ctx.lineWidth = 7;
  ctx.beginPath();
  if (state.locks.padlock) ctx.arc(px - 4, py - 16, 17, Math.PI * 0.9, Math.PI * 2.05);
  else ctx.arc(px, py - 14, 17, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = state.locks.padlock ? '#5d6d75' : '#7d8f99';
  rr(ctx, px - 25, py - 16, 50, 46, 7); ctx.fill();
  ctx.fillStyle = '#2c363c';
  ctx.beginPath(); ctx.arc(px, py + 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(px - 2.5, py + 4, 5, 13);
  lockBadge(ctx, px, py + 52, state.locks.padlock, 'LOCK 1');
  // 2 — brass keypad, centre right
  const kx = x + w * 0.72, ky = y + h * 0.42;
  ctx.fillStyle = '#8a6420';
  rr(ctx, kx - 34, ky - 52, 68, 104, 9); ctx.fill();
  ctx.fillStyle = '#17323a';
  rr(ctx, kx - 26, ky - 44, 52, 26, 4); ctx.fill();
  text(ctx, state.locks.keypad ? '0417' : (state.keypadEntry.padEnd(4, '·')), kx, ky - 30, 17,
    state.locks.keypad ? '#8fe3b0' : '#bfe6ef', 'center', '700', 'Consolas, monospace');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#e8c476';
    ctx.beginPath(); ctx.arc(kx - 18 + c * 18, ky - 2 + r * 18, 6.5, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(r * 3 + c + 1), kx - 18 + c * 18, ky - 1 + r * 18, 10, '#4a3410', 'center', '700', 'Verdana, sans-serif');
  }
  lockBadge(ctx, kx, ky + 72, state.locks.keypad, 'LOCK 2');
  // 3 — symbol dial, lower centre
  const dx = cx, dy = y + h * 0.74;
  ctx.fillStyle = '#22303a';
  rr(ctx, dx - 86, dy - 34, 172, 68, 10); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2.5;
  rr(ctx, dx - 86, dy - 34, 172, 68, 10); ctx.stroke();
  const syms = ['wave', 'moon', 'star', 'shell'];
  syms.forEach((sym, i) => {
    const wx = dx - 60 + i * 40;
    ctx.fillStyle = '#10181d';
    rr(ctx, wx - 16, dy - 24, 32, 48, 5); ctx.fill();
    const shown = state.locks.dial ? sym : ['shell', 'wave', 'moon', 'star', 'anchor'][state.dialWheels[i]];
    drawSymbol(ctx, shown, wx, dy, 10, state.locks.dial ? '#8fe3b0' : '#e8c476');
  });
  lockBadge(ctx, dx, dy + 56, state.locks.dial, 'LOCK 3');
  // ring handle, low right, clear of the lock badges
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x + w - 26, y + h * 0.9, 12, 0, Math.PI * 2); ctx.stroke();
}

function drawDesk(ctx, state, now) {
  const x = 902, y = 430, w = 300, h = 150;
  // lamp glow first
  const glow = ctx.createRadialGradient(x + 238, y - 66, 8, x + 238, y - 66, 190);
  glow.addColorStop(0, 'rgba(255,196,96,.5)');
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x + 20, y - 260, 380, 380);
  // body
  ctx.fillStyle = '#3d2b17';
  rr(ctx, x, y, w, 26, 4); ctx.fill();
  ctx.fillStyle = '#54391d';
  ctx.fillRect(x + 12, y + 26, 86, h - 26);
  ctx.fillRect(x + w - 98, y + 26, 86, h - 26);
  ctx.fillStyle = '#2c1f12';
  ctx.fillRect(x + 104, y + 26, w - 208, h - 52);
  // drawer (left pedestal)
  const dy = y + 40;
  if (state.drawerOpen) {
    ctx.fillStyle = '#1d1308';
    rr(ctx, x + 20, dy, 70, 52, 3); ctx.fill();
    ctx.fillStyle = '#6e4a24';
    rr(ctx, x + 8, dy + 30, 96, 44, 4); ctx.fill();
    ctx.fillStyle = '#e9dfc8';
    ctx.fillRect(x + 16, dy + 34, 64, 24);
    text(ctx, 'tide order…', x + 48, dy + 46, 10, '#5d4a2a', 'center', 'italic');
  } else {
    ctx.fillStyle = '#6e4a24';
    rr(ctx, x + 20, dy, 70, 52, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,5,.6)'; ctx.lineWidth = 2;
    rr(ctx, x + 26, dy + 6, 58, 40, 3); ctx.stroke();
    ctx.fillStyle = '#d9a84e';
    ctx.beginPath(); ctx.arc(x + 55, dy + 30, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + 53.5, dy + 30, 3, 8);
  }
  // right cupboard lines
  ctx.strokeStyle = 'rgba(20,12,5,.55)'; ctx.lineWidth = 2;
  rr(ctx, x + w - 88, y + 40, 66, 92, 3); ctx.stroke();
  // on top: charts, compass, ink, lamp
  ctx.save();
  ctx.translate(x + 92, y - 8); ctx.rotate(-0.05);
  ctx.fillStyle = '#e9dfc8'; ctx.fillRect(-64, -26, 128, 34);
  ctx.strokeStyle = '#7a9aa8'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-56, 2);
  ctx.bezierCurveTo(-24, -18, 8, 6, 34, -8);
  ctx.bezierCurveTo(46, -14, 54, -6, 58, -2);
  ctx.stroke();
  ctx.strokeStyle = '#b8452e';
  ctx.beginPath(); ctx.moveTo(-40, 4); ctx.lineTo(30, -12); ctx.stroke();
  drawSymbol(ctx, 'star', 40, -6, 6, '#b8452e');
  ctx.restore();
  ctx.fillStyle = '#8a6420';
  ctx.beginPath(); ctx.arc(x + 186, y - 10, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9dfc8';
  ctx.beginPath(); ctx.arc(x + 186, y - 10, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8452e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 186, y - 10); ctx.lineTo(x + 193, y - 18); ctx.stroke();
  // lamp
  ctx.strokeStyle = '#2e2a26'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 238, y); ctx.lineTo(x + 238, y - 52); ctx.stroke();
  ctx.fillStyle = '#1f6f7a';
  ctx.beginPath();
  ctx.moveTo(x + 210, y - 50); ctx.lineTo(x + 266, y - 50);
  ctx.lineTo(x + 252, y - 86); ctx.lineTo(x + 224, y - 86);
  ctx.closePath(); ctx.fill();
  const flicker = 0.85 + Math.sin(now / 90) * 0.05 + Math.sin(now / 37) * 0.04;
  ctx.fillStyle = `rgba(255,214,130,${flicker})`;
  ctx.beginPath(); ctx.ellipse(x + 238, y - 48, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
}

function drawPainting(ctx, state) {
  const x = 946, y = 128, w = 216, h = 158;
  ctx.save();
  if (state.paintingTilted) {
    ctx.translate(x + w / 2, y);
    ctx.rotate(0.1);
    ctx.translate(-(x + w / 2), -y);
    // the niche behind, crank gone once taken
    ctx.fillStyle = '#141d22';
    ctx.fillRect(x + 26, y + 26, w - 52, h - 52);
    ctx.strokeStyle = 'rgba(200,170,110,.4)';
    ctx.strokeRect(x + 26, y + 26, w - 52, h - 52);
  }
  ctx.fillStyle = '#8a6420';
  rr(ctx, x - 8, y - 8, w + 16, h + 16, 5); ctx.fill();
  const sea = grad(ctx, x, y, x, y + h, [[0, '#2a4a63'], [0.45, '#1d5a6e'], [1, '#123a4d']]);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#e8e4cf';
  ctx.beginPath(); ctx.arc(x + w - 42, y + 34, 15, 0, Math.PI * 2); ctx.fill();
  // a little ship riding the painted tide
  ctx.fillStyle = '#10181d';
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 104); ctx.lineTo(x + 140, y + 104);
  ctx.lineTo(x + 126, y + 122); ctx.lineTo(x + 80, y + 122);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#10181d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 103, y + 104); ctx.lineTo(x + 103, y + 52); ctx.stroke();
  ctx.fillStyle = '#e9dfc8';
  ctx.beginPath();
  ctx.moveTo(x + 106, y + 54); ctx.lineTo(x + 106, y + 100); ctx.lineTo(x + 134, y + 100);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 100, y + 58); ctx.lineTo(x + 100, y + 100); ctx.lineTo(x + 76, y + 100);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,240,.75)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    for (let px = 0; px <= w - 16; px += 8) {
      const py = y + 124 + i * 9 + Math.sin(px / 22 + i * 2) * 3;
      px === 0 ? ctx.moveTo(x + 8 + px, py) : ctx.lineTo(x + 8 + px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  text(ctx, '“The Tide Comes In”', x + w / 2, y + h + 24, 14, 'rgba(233,223,200,.75)', 'center', 'italic');
}

function drawVent(ctx, state) {
  const x = 806, y = 492, w = 74, h = 64;
  ctx.fillStyle = '#39434a';
  rr(ctx, x, y, w, h, 5); ctx.fill();
  if (state.ventOpen) {
    ctx.fillStyle = '#05090b';
    rr(ctx, x + 6, y + 6, w - 12, h - 12, 4); ctx.fill();
    // grille leaning against the wall
    ctx.save();
    ctx.translate(x + w + 4, y + h);
    ctx.rotate(0.5);
    ctx.fillStyle = '#39434a';
    rr(ctx, 0, -h, 10, h, 3); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#39434a';
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 4); ctx.fill();
    ctx.fillStyle = '#141d22';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 12, y + 13 + i * 13, w - 24, 6);
    ctx.fillStyle = '#aebec6';
    for (const [sx, sy] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) {
      ctx.beginPath(); ctx.arc(x + sx, y + sy, 3.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawRug(ctx, state) {
  const cx = 640, cy = 596;
  ctx.fillStyle = '#5e2e35';
  ctx.beginPath(); ctx.ellipse(cx, cy, 330, 42, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy, 306, 34, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(233,223,200,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(cx, cy, 262, 25, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = -4; i <= 4; i++) drawSymbol(ctx, i % 2 ? 'wave' : 'star', cx + i * 58, cy, 8, 'rgba(240,214,150,.65)');
  // the curled corner, lower left — clue in plain sight
  const kx = cx - 292, ky = cy + 22;
  if (!state.rugLifted) {
    ctx.fillStyle = '#7a3d46';
    ctx.beginPath();
    ctx.moveTo(kx - 34, ky + 8);
    ctx.quadraticCurveTo(kx + 6, ky - 30, kx + 40, ky - 6);
    ctx.quadraticCurveTo(kx + 4, ky + 14, kx - 34, ky + 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2; ctx.stroke();
    drawItemIcon(ctx, 'brassKey', kx + 2, ky - 2, 17);
  } else {
    ctx.fillStyle = '#4a232a';
    ctx.beginPath();
    ctx.moveTo(kx - 40, ky + 10);
    ctx.quadraticCurveTo(kx, ky - 16, kx + 44, ky - 4);
    ctx.quadraticCurveTo(kx, ky + 16, kx - 40, ky + 10);
    ctx.closePath(); ctx.fill();
  }
}

export function drawRoom(ctx, state, now) {
  // walls: deep teal plaster with wainscot, uneasy palette
  const wall = grad(ctx, 0, HUD_H, 0, INV_Y, [[0, '#1b3238'], [0.55, '#16303a'], [1, '#10242c']]);
  ctx.fillStyle = wall;
  ctx.fillRect(0, HUD_H, W, INV_Y - HUD_H);
  // side walls in perspective
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath();
  ctx.moveTo(0, HUD_H); ctx.lineTo(64, HUD_H + 40); ctx.lineTo(64, 540); ctx.lineTo(0, INV_Y);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(W, HUD_H); ctx.lineTo(W - 64, HUD_H + 40); ctx.lineTo(W - 64, 540); ctx.lineTo(W, INV_Y);
  ctx.closePath(); ctx.fill();
  // wallpaper diamonds, faint
  ctx.strokeStyle = 'rgba(190,220,215,.05)';
  ctx.lineWidth = 1.4;
  for (let x = 40; x < W; x += 72) for (let y = HUD_H + 36; y < 520; y += 72) {
    ctx.beginPath();
    ctx.moveTo(x, y - 16); ctx.lineTo(x + 16, y); ctx.lineTo(x, y + 16); ctx.lineTo(x - 16, y);
    ctx.closePath(); ctx.stroke();
  }
  // wainscot + skirting
  ctx.fillStyle = '#12262e';
  ctx.fillRect(64, 470, W - 128, 70);
  ctx.fillStyle = '#0c1c22';
  ctx.fillRect(64, 466, W - 128, 6);
  // floorboards
  const floor = grad(ctx, 0, 540, 0, INV_Y, [[0, '#3a2a18'], [1, '#241809']]);
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.moveTo(0, INV_Y); ctx.lineTo(64, 540); ctx.lineTo(W - 64, 540); ctx.lineTo(W, INV_Y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const bx = 64 + ((W - 128) * i) / 12;
    ctx.beginPath(); ctx.moveTo(bx, 540); ctx.lineTo(bx + (bx - W / 2) * 0.22, INV_Y); ctx.stroke();
  }
  for (const fy of [566, 596, 622]) {
    ctx.beginPath(); ctx.moveTo(30, fy); ctx.lineTo(W - 30, fy); ctx.stroke();
  }
  // flood sheen on the floor
  ctx.fillStyle = 'rgba(90,170,185,.10)';
  ctx.beginPath(); ctx.ellipse(420, 612, 260, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(980, 600, 200, 15, 0, 0, Math.PI * 2); ctx.fill();

  drawWindow(ctx, now);
  drawShelf(ctx, state);
  drawClockFace(ctx, 866, 168, 46, false);
  text(ctx, 'stopped', 866, 232, 13, 'rgba(233,223,200,.65)', 'center', 'italic');
  drawPainting(ctx, state);
  drawDoor(ctx, state, 566, 150, 212, 390, now);
  drawVent(ctx, state);
  drawDesk(ctx, state, now);
  drawRug(ctx, state);

  // hanging lamp, centre
  ctx.strokeStyle = '#10181d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, HUD_H); ctx.lineTo(640, 104); ctx.stroke();
  const lampGlow = ctx.createRadialGradient(640, 128, 6, 640, 128, 300);
  lampGlow.addColorStop(0, 'rgba(255,205,120,.34)');
  lampGlow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(340, HUD_H, 600, 420);
  ctx.fillStyle = '#1f6f7a';
  ctx.beginPath();
  ctx.moveTo(606, 128); ctx.lineTo(674, 128); ctx.lineTo(656, 98); ctx.lineTo(624, 98);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd682';
  ctx.beginPath(); ctx.ellipse(640, 129, 30, 6, 0, 0, Math.PI * 2); ctx.fill();

  // vignette for unease
  const vig = ctx.createRadialGradient(W / 2, 360, 320, W / 2, 360, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, HUD_H, W, INV_Y - HUD_H);
}
