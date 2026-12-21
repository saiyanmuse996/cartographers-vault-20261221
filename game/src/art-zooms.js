// art-zooms.js — close-up panels for the door's three locks, the desk drawer,
// the stopped clock, the tide books, the painting niche and the vent.
// Each zoom is a framed panel over the dimmed room; buttons are registered
// by main.js from the layout constants exported here.

import { rr, text, drawSymbol, drawItemIcon, drawClockFace, drawBooks } from './art-room.js';
import { DIAL_SYMBOLS, has } from './state.js';

export const PANEL = { x: 240, y: 92, w: 800, h: 500 };

export function drawPanel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(4,10,12,.72)';
  ctx.fillRect(0, 56, 1280, 584);
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = '#13262e';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,151,63,.35)';
  ctx.lineWidth = 1.2;
  rr(ctx, x + 8, y + 8, w - 16, h - 16, 10); ctx.stroke();
  text(ctx, title, x + w / 2, y + 40, 30, '#f0d696', 'center', '700');
  if (subtitle) text(ctx, subtitle, x + w / 2, y + 72, 16, 'rgba(233,223,200,.8)', 'center', 'italic');
  // close button
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath(); ctx.arc(x + w - 34, y + 34, 17, 0, Math.PI * 2); ctx.fill();
  text(ctx, '✕', x + w - 34, y + 35, 16, '#f5ecd8', 'center', '700', 'Verdana, sans-serif');
}

function lockTag(ctx, x, y, open, label) {
  ctx.fillStyle = open ? '#2e7d5b' : '#8a3b2e';
  rr(ctx, x - 52, y - 15, 104, 30, 15); ctx.fill();
  text(ctx, open ? '✓ OPEN' : label, x, y + 1, 14, '#f5ecd8', 'center', '700', 'Verdana, sans-serif');
}

// Door zoom layout: padlock left, keypad centre, dial right.
export const DOOR_UI = {
  padlock: { x: 420, y: 322 },
  keypad: { x: 640, y: 282, key: 52, gap: 8 },
  dial: { x: 880, y: 322, wheelW: 52, gap: 10 },
};

export function drawDoorZoom(ctx, state, now) {
  drawPanel(ctx, 'The Vault Door', 'Three locks. All three must give.');
  const shakeX = state.shake > 0 ? Math.sin(now / 18) * 5 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);

  // --- Lock 1: iron padlock ---
  const p = DOOR_UI.padlock;
  text(ctx, '1 · Iron padlock', p.x, 188, 19, '#e9dfc8', 'center', '700');
  ctx.strokeStyle = '#39434a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x - 92, p.y - 96); ctx.lineTo(p.x, p.y - 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x + 92, p.y - 96); ctx.lineTo(p.x, p.y - 34); ctx.stroke();
  ctx.strokeStyle = '#aebec6'; ctx.lineWidth = 13;
  ctx.beginPath();
  if (state.locks.padlock) ctx.arc(p.x - 8, p.y - 40, 34, Math.PI * 0.85, Math.PI * 2.1);
  else ctx.arc(p.x, p.y - 34, 34, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = state.locks.padlock ? '#5d6d75' : '#7d8f99';
  rr(ctx, p.x - 52, p.y - 38, 104, 96, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  rr(ctx, p.x - 44, p.y - 30, 88, 26, 8); ctx.fill();
  ctx.fillStyle = '#2c363c';
  ctx.beginPath(); ctx.arc(p.x, p.y + 2, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(p.x - 4.5, p.y + 2, 9, 26);
  lockTag(ctx, p.x, p.y + 92, state.locks.padlock, 'LOCKED');
  text(ctx, has(state, 'ironKey') || state.locks.padlock
    ? 'The iron key fits this.' : 'It wants a heavy iron key.',
    p.x, p.y + 130, 15, 'rgba(233,223,200,.85)', 'center', 'italic');

  // --- Lock 2: brass keypad ---
  const k = DOOR_UI.keypad;
  text(ctx, '2 · Brass keypad', k.x, 188, 19, '#e9dfc8', 'center', '700');
  ctx.fillStyle = '#8a6420';
  rr(ctx, k.x - 96, k.y - 78, 192, 292, 14); ctx.fill();
  ctx.fillStyle = '#17323a';
  rr(ctx, k.x - 78, k.y - 62, 156, 52, 7); ctx.fill();
  const shown = state.locks.keypad ? '0417' : state.keypadEntry.padEnd(4, '·');
  text(ctx, shown.split('').join(' '), k.x, k.y - 35, 34,
    state.locks.keypad ? '#8fe3b0' : '#bfe6ef', 'center', '700', 'Consolas, monospace');
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  labels.forEach((lab, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const bx = k.x - 78 + col * (k.key + k.gap);
    const by = k.y + 2 + row * (k.key + k.gap);
    ctx.fillStyle = lab === '⏎' ? '#2e7d5b' : lab === 'C' ? '#8a3b2e' : '#e8c476';
    rr(ctx, bx, by, k.key, k.key, 9); ctx.fill();
    text(ctx, lab, bx + k.key / 2, by + k.key / 2 + 1, 22,
      lab === '⏎' || lab === 'C' ? '#f5ecd8' : '#4a3410', 'center', '700', 'Verdana, sans-serif');
  });
  lockTag(ctx, k.x, k.y + 248, state.locks.keypad, 'LOCKED');

  // --- Lock 3: symbol dial ---
  const d = DOOR_UI.dial;
  text(ctx, '3 · Symbol dial', d.x, 188, 19, '#e9dfc8', 'center', '700');
  ctx.fillStyle = '#22303a';
  rr(ctx, d.x - 138, d.y - 92, 276, 150, 14); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2.5;
  rr(ctx, d.x - 138, d.y - 92, 276, 150, 14); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const wx = d.x - 117 + i * (d.wheelW + d.gap);
    ctx.fillStyle = '#10181d';
    rr(ctx, wx, d.y - 72, d.wheelW, 104, 8); ctx.fill();
    const sym = DIAL_SYMBOLS[state.dialWheels[i]];
    // faint neighbours above and below, like a real wheel
    drawSymbol(ctx, DIAL_SYMBOLS[(state.dialWheels[i] + 4) % 5], wx + d.wheelW / 2, d.y - 52, 11, 'rgba(232,196,118,.28)');
    drawSymbol(ctx, sym, wx + d.wheelW / 2, d.y - 18, 17, state.locks.dial ? '#8fe3b0' : '#e8c476');
    drawSymbol(ctx, DIAL_SYMBOLS[(state.dialWheels[i] + 1) % 5], wx + d.wheelW / 2, d.y + 16, 11, 'rgba(232,196,118,.28)');
    text(ctx, '▲', wx + d.wheelW / 2, d.y + 46, 13, 'rgba(233,223,200,.7)', 'center', '700', 'Verdana, sans-serif');
  }
  // crank socket
  const cranked = has(state, 'crank') || state.locks.dial;
  ctx.fillStyle = '#10181d';
  rr(ctx, d.x - 17, d.y + 72, 34, 34, 5); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 2;
  rr(ctx, d.x - 17, d.y + 72, 34, 34, 5); ctx.stroke();
  if (cranked) drawItemIcon(ctx, 'crank', d.x + 34, d.y + 88, 30);
  lockTag(ctx, d.x, d.y + 140, state.locks.dial, 'LOCKED');
  text(ctx, cranked ? 'Click a wheel to turn it. Then throw the lever.'
    : 'The wheels will not turn — the crank is missing.',
    d.x, d.y + 172, 15, 'rgba(233,223,200,.85)', 'center', 'italic');
  ctx.restore();
}

export function drawDeskZoom(ctx, state) {
  drawPanel(ctx, 'The Desk Drawer', state.drawerOpen ? 'Open. Charts, twine, and a note in a careful hand.' : 'Locked. A small brass keyhole.');
  const x = 440, y = 210, w = 400, h = 240;
  ctx.fillStyle = '#54391d';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  if (!state.drawerOpen) {
    ctx.fillStyle = '#6e4a24';
    rr(ctx, x + 26, y + 26, w - 52, h - 52, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(20,12,5,.6)'; ctx.lineWidth = 3;
    rr(ctx, x + 42, y + 42, w - 84, h - 84, 6); ctx.stroke();
    ctx.fillStyle = '#d9a84e';
    ctx.beginPath(); ctx.arc(640, y + h / 2 - 12, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2113';
    ctx.beginPath(); ctx.arc(640, y + h / 2 - 16, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(637, y + h / 2 - 16, 6, 16);
    text(ctx, has(state, 'brassKey') ? 'The brass key turns with a sigh. Click to open.'
      : 'It wants a small brass key.', 640, y + h + 44, 17, 'rgba(233,223,200,.9)', 'center', 'italic');
  } else {
    ctx.fillStyle = '#1d1308';
    rr(ctx, x + 26, y + 20, w - 52, h - 90, 8); ctx.fill();
    // the note
    ctx.save();
    ctx.translate(560, y + 96); ctx.rotate(-0.03);
    ctx.fillStyle = '#e9dfc8';
    ctx.fillRect(-118, -64, 236, 128);
    text(ctx, '“Spines sing in tide order:', 0, -36, 16, '#4a3b22', 'center', 'italic');
    text(ctx, 'wave, moon, star, shell.', 0, -8, 17, '#4a3b22', 'center', '700');
    text(ctx, 'And mind the clock —', 0, 22, 16, '#4a3b22', 'center', 'italic');
    text(ctx, 'it stopped when the tide came in.”', 0, 46, 15, '#4a3b22', 'center', 'italic');
    ctx.restore();
    if (!has(state, 'screwdriver')) {
      ctx.fillStyle = 'rgba(255,214,130,.16)';
      ctx.beginPath(); ctx.ellipse(768, y + 100, 74, 44, -0.5, 0, Math.PI * 2); ctx.fill();
      drawItemIcon(ctx, 'screwdriver', 768, y + 100, 62);
      text(ctx, 'a screwdriver', 768, y + 158, 15, '#f0d696', 'center', 'italic');
    }
    ctx.fillStyle = '#6e4a24';
    rr(ctx, x + 10, y + h - 62, w - 20, 52, 8); ctx.fill();
    ctx.fillStyle = '#d9a84e';
    ctx.beginPath(); ctx.arc(640, y + h - 36, 8, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawClockZoom(ctx, state) {
  drawPanel(ctx, 'The Stopped Clock', 'It stopped when the tide came in — and has not ticked since.');
  drawClockFace(ctx, 520, 330, 128, true);
  ctx.fillStyle = '#e9dfc8';
  rr(ctx, 706, 238, 250, 184, 8); ctx.fill();
  text(ctx, 'Brass plaque:', 831, 272, 16, '#6e5a34', 'center', 'italic');
  text(ctx, '“WHEN THE TIDE', 831, 308, 21, '#4a3b22', 'center', '700');
  text(ctx, 'CAME IN,', 831, 338, 21, '#4a3b22', 'center', '700');
  text(ctx, 'TIME STOOD STILL.”', 831, 368, 21, '#4a3b22', 'center', '700');
  text(ctx, 'The hands have not moved since.', 831, 404, 15, '#6e5a34', 'center', 'italic');
}

export function drawShelfZoom(ctx, state) {
  drawPanel(ctx, 'The Tide Books', 'Four spines are marked with brass symbols, numbered left to right.');
  ctx.fillStyle = '#2c1f12';
  rr(ctx, 372, 196, 536, 252, 10); ctx.fill();
  ctx.fillStyle = '#241809';
  ctx.fillRect(388, 212, 504, 200);
  drawBooks(ctx, 398, 300, 484, 3, false);
  // big clue books in front
  const symbols = ['wave', 'moon', 'star', 'shell'];
  const cols = ['#1f6f7a', '#31456e', '#8a6d2f', '#7a4a5e'];
  symbols.forEach((sym, i) => {
    const bx = 452 + i * 104;
    ctx.fillStyle = cols[i];
    rr(ctx, bx, 216, 84, 188, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(240,214,150,.85)'; ctx.lineWidth = 2;
    rr(ctx, bx + 8, 226, 68, 168, 4); ctx.stroke();
    drawSymbol(ctx, sym, bx + 42, 282, 24, '#f0d696');
    text(ctx, sym.toUpperCase(), bx + 42, 340, 16, '#f0d696', 'center', '700', 'Verdana, sans-serif');
    ctx.fillStyle = '#f0d696';
    ctx.beginPath(); ctx.arc(bx + 42, 376, 13, 0, Math.PI * 2); ctx.fill();
    text(ctx, String(i + 1), bx + 42, 377, 15, '#4a3410', 'center', '700', 'Verdana, sans-serif');
  });
  ctx.fillStyle = '#54391d';
  ctx.fillRect(380, 412, 520, 14);
  text(ctx, 'Wave · Moon · Star · Shell — a dial somewhere wants this order.',
    640, 478, 17, 'rgba(233,223,200,.92)', 'center', 'italic');
}

export function drawPaintingZoom(ctx, state) {
  drawPanel(ctx, '“The Tide Comes In”', state.paintingTilted
    ? 'Behind the canvas: a shallow niche in the wall.'
    : 'Oil on canvas. The frame hangs a little crooked.');
  if (state.paintingTilted) {
    ctx.fillStyle = '#141d22';
    rr(ctx, 470, 190, 340, 280, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(200,170,110,.45)'; ctx.lineWidth = 2;
    rr(ctx, 470, 190, 340, 280, 8); ctx.stroke();
    if (!has(state, 'crank')) {
      ctx.fillStyle = 'rgba(255,214,130,.16)';
      ctx.beginPath(); ctx.ellipse(640, 320, 110, 80, 0, 0, Math.PI * 2); ctx.fill();
      drawItemIcon(ctx, 'crank', 640, 320, 84);
      text(ctx, 'a dial crank, hung on a nail', 640, 428, 17, '#f0d696', 'center', 'italic');
    } else {
      text(ctx, 'Empty now, but for the nail.', 640, 330, 17, 'rgba(233,223,200,.8)', 'center', 'italic');
    }
    ctx.save();
    ctx.translate(880, 470); ctx.rotate(0.12);
    ctx.fillStyle = '#8a6420';
    rr(ctx, -70, -46, 140, 92, 5); ctx.fill();
    ctx.fillStyle = '#1d5a6e';
    ctx.fillRect(-60, -36, 120, 72);
    ctx.restore();
  } else {
    ctx.fillStyle = '#8a6420';
    rr(ctx, 452, 182, 376, 276, 8); ctx.fill();
    ctx.fillStyle = '#1d5a6e';
    ctx.fillRect(470, 200, 340, 240);
    ctx.fillStyle = '#e8e4cf';
    ctx.beginPath(); ctx.arc(742, 248, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#10181d';
    ctx.beginPath();
    ctx.moveTo(560, 356); ctx.lineTo(692, 356); ctx.lineTo(668, 388); ctx.lineTo(584, 388);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#10181d'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(626, 356); ctx.lineTo(626, 262); ctx.stroke();
    ctx.fillStyle = '#e9dfc8';
    ctx.beginPath(); ctx.moveTo(632, 266); ctx.lineTo(632, 350); ctx.lineTo(684, 350); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(620, 274); ctx.moveTo(620, 350); ctx.lineTo(574, 350); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(200,235,240,.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      for (let px = 0; px <= 316; px += 10) {
        const py = 398 + i * 11 + Math.sin(px / 26 + i * 2) * 4;
        px === 0 ? ctx.moveTo(482 + px, py) : ctx.lineTo(482 + px, py);
      }
      ctx.stroke();
    }
    text(ctx, 'Click the painting to look behind it.', 640, 506, 16, 'rgba(233,223,200,.85)', 'center', 'italic');
  }
}

export function drawVentZoom(ctx, state) {
  drawPanel(ctx, 'The Vent Grille', state.ventOpen
    ? 'Open. Cold air, and something heavy in the dark.'
    : 'Four flat-head screws. Something glints behind the slats.');
  const x = 470, y = 196, w = 340, h = 280;
  ctx.fillStyle = '#22303a';
  rr(ctx, x - 18, y - 18, w + 36, h + 36, 12); ctx.fill();
  if (!state.ventOpen) {
    ctx.fillStyle = '#39434a';
    rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = '#141d22';
    for (let i = 0; i < 5; i++) rr(ctx, x + 34, y + 36 + i * 46, w - 68, 22, 8), ctx.fill();
    ctx.fillStyle = '#aebec6';
    for (const [sx, sy] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) {
      ctx.beginPath(); ctx.arc(x + sx, y + sy, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#54666e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + sx - 7, y + sy); ctx.lineTo(x + sx + 7, y + sy); ctx.stroke();
    }
    text(ctx, has(state, 'screwdriver') ? 'Your screwdriver fits. Click to unscrew.'
      : 'It wants a flat-head screwdriver.', 640, y + h + 52, 17, 'rgba(233,223,200,.9)', 'center', 'italic');
  } else {
    ctx.fillStyle = '#05090b';
    rr(ctx, x, y, w, h, 10); ctx.fill();
    if (!has(state, 'ironKey') && !state.locks.padlock) {
      ctx.fillStyle = 'rgba(255,214,130,.14)';
      ctx.beginPath(); ctx.ellipse(640, y + 150, 130, 74, 0, 0, Math.PI * 2); ctx.fill();
      drawItemIcon(ctx, 'ironKey', 640, y + 150, 92);
      text(ctx, 'an iron key, cold as the tide', 640, y + 238, 17, '#f0d696', 'center', 'italic');
    } else {
      text(ctx, 'Nothing left but cold air.', 640, y + 150, 17, 'rgba(233,223,200,.8)', 'center', 'italic');
    }
  }
}
