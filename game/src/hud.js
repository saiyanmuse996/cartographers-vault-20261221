// hud.js — top bar (title, locks, timer, hint), the inventory strip of found
// things, the message line, pickup toasts, title and escape screens.

import { rr, text, drawItemIcon, W, HUD_H, INV_Y } from './art-room.js';
import { ITEM_INFO, locksOpen, elapsedSeconds, rankFor } from './state.js';

export const HINT_BTN = { x: 1052, y: 10, w: 104, h: 36 };
export const MUTE_BTN = { x: 1168, y: 10, w: 88, h: 36 };
export const INV_SLOT = { x: 316, y: INV_Y + 12, w: 92, h: 56, gap: 12 };

export function fmtTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function drawHud(ctx, state, now, hintReady, muted) {
  ctx.fillStyle = '#0c1c22';
  ctx.fillRect(0, 0, W, HUD_H);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(0, HUD_H - 2, W, 2);
  text(ctx, "THE CARTOGRAPHER'S VAULT", 22, HUD_H / 2, 19, '#f0d696', 'left', '700');
  // lock pips
  const open = locksOpen(state);
  for (let i = 0; i < 3; i++) {
    const x = 468 + i * 128;
    const done = [state.locks.padlock, state.locks.keypad, state.locks.dial][i];
    ctx.fillStyle = done ? '#2e7d5b' : '#22303a';
    rr(ctx, x, 12, 116, 32, 16); ctx.fill();
    ctx.strokeStyle = done ? '#8fe3b0' : 'rgba(201,151,63,.6)';
    ctx.lineWidth = 1.6;
    rr(ctx, x, 12, 116, 32, 16); ctx.stroke();
    text(ctx, `${done ? '✓' : '🔒'} Lock ${i + 1}`, x + 58, 29, 15,
      done ? '#dff5e6' : '#e9dfc8', 'center', '700', 'Verdana, sans-serif');
  }
  text(ctx, `⏱ ${fmtTime(elapsedSeconds(state, now))}`, 972, HUD_H / 2, 18, '#bfe6ef', 'center', '700', 'Verdana, sans-serif');
  // hint button: grey until the room has stalled, then it glows
  const hb = HINT_BTN;
  ctx.fillStyle = hintReady ? '#8a6420' : '#22303a';
  rr(ctx, hb.x, hb.y, hb.w, hb.h, 9); ctx.fill();
  ctx.strokeStyle = hintReady ? '#f0d696' : 'rgba(233,223,200,.3)';
  ctx.lineWidth = 1.6;
  rr(ctx, hb.x, hb.y, hb.w, hb.h, 9); ctx.stroke();
  text(ctx, hintReady ? '💡 Hint' : 'Hint…', hb.x + hb.w / 2, hb.y + hb.h / 2 + 1, 16,
    hintReady ? '#fff3d6' : 'rgba(233,223,200,.55)', 'center', '700', 'Verdana, sans-serif');
  const mb = MUTE_BTN;
  ctx.fillStyle = '#22303a';
  rr(ctx, mb.x, mb.y, mb.w, mb.h, 9); ctx.fill();
  text(ctx, muted ? '🔇 Muted' : '🔊 Sound', mb.x + mb.w / 2, mb.y + mb.h / 2 + 1, 15,
    '#e9dfc8', 'center', '700', 'Verdana, sans-serif');
  void open;
}

export function drawInventory(ctx, state, now) {
  ctx.fillStyle = '#0c1c22';
  ctx.fillRect(0, INV_Y, W, 720 - INV_Y);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(0, INV_Y, W, 2);
  text(ctx, 'INVENTORY', 22, INV_Y + 26, 15, '#f0d696', 'left', '700', 'Verdana, sans-serif');
  text(ctx, state.inventory.length ? 'click a thing to examine it' : 'nothing found yet — search the room',
    22, INV_Y + 52, 13, 'rgba(233,223,200,.65)', 'left', 'italic');
  const ids = Object.keys(ITEM_INFO);
  ids.forEach((id, i) => {
    const x = INV_SLOT.x + i * (INV_SLOT.w + INV_SLOT.gap);
    const y = INV_SLOT.y;
    const owned = state.inventory.includes(id);
    const selected = state.selected === id;
    ctx.fillStyle = owned ? '#17323a' : 'rgba(23,50,58,.35)';
    rr(ctx, x, y, INV_SLOT.w, INV_SLOT.h, 9); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd682' : owned ? '#c9973f' : 'rgba(233,223,200,.18)';
    ctx.lineWidth = selected ? 3 : 1.6;
    rr(ctx, x, y, INV_SLOT.w, INV_SLOT.h, 9); ctx.stroke();
    if (owned) {
      drawItemIcon(ctx, id, x + INV_SLOT.w / 2, y + 22, 26);
      text(ctx, ITEM_INFO[id].name, x + INV_SLOT.w / 2, y + 46, 12.5, '#f5ecd8', 'center', '700', 'Verdana, sans-serif');
    } else {
      text(ctx, '?', x + INV_SLOT.w / 2, y + INV_SLOT.h / 2, 20, 'rgba(233,223,200,.3)', 'center', '700');
    }
  });
  // objective, right side
  const open = locksOpen(state);
  text(ctx, open === 3 ? 'The door stands open.' : `Open all three locks — ${open} of 3 open`,
    1258, INV_Y + 26, 15, '#bfe6ef', 'right', '700', 'Verdana, sans-serif');
  text(ctx, 'Esc closes a close-up · H hint · M mute', 1258, INV_Y + 52, 13,
    'rgba(233,223,200,.6)', 'right', 'italic');
  void now;
}

export function drawMessage(ctx, state, now) {
  if (!state.message) return;
  const age = now - state.messageAt;
  const alpha = age > 9000 ? Math.max(0, 1 - (age - 9000) / 2000) : 1;
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'italic 600 19px Georgia, serif';
  const w = Math.min(1080, ctx.measureText(state.message).width + 56);
  const x = (W - w) / 2;
  const y = INV_Y - 52;
  ctx.fillStyle = 'rgba(8,18,22,.88)';
  rr(ctx, x, y, w, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(201,151,63,.7)';
  ctx.lineWidth = 1.4;
  rr(ctx, x, y, w, 40, 20); ctx.stroke();
  text(ctx, state.message, W / 2, y + 21, 19, '#f5ecd8', 'center', 'italic');
  ctx.restore();
}

export function drawToast(ctx, state, now) {
  if (!state.toast) return;
  const age = now - state.toast.at;
  if (age > 2600) return;
  const rise = Math.min(1, age / 300);
  const alpha = age > 2000 ? 1 - (age - 2000) / 600 : 1;
  ctx.save();
  ctx.globalAlpha = alpha;
  const y = 120 - rise * 14;
  ctx.fillStyle = 'rgba(12,28,34,.94)';
  rr(ctx, W / 2 - 170, y, 340, 58, 12); ctx.fill();
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 2;
  rr(ctx, W / 2 - 170, y, 340, 58, 12); ctx.stroke();
  drawItemIcon(ctx, state.toast.item, W / 2 - 122, y + 29, 30);
  text(ctx, 'Found:', W / 2 - 82, y + 29, 16, 'rgba(233,223,200,.8)', 'left', 'italic');
  text(ctx, ITEM_INFO[state.toast.item].name, W / 2 - 18, y + 29, 21, '#ffd682', 'left', '700');
  ctx.restore();
}

export function drawHoverLabel(ctx, label, mx, my) {
  if (!label) return;
  ctx.font = '700 15px Verdana, sans-serif';
  const w = ctx.measureText(label).width + 28;
  const x = Math.min(W - w - 8, Math.max(8, mx - w / 2));
  const y = Math.max(HUD_H + 8, my - 46);
  ctx.fillStyle = 'rgba(8,18,22,.92)';
  rr(ctx, x, y, w, 30, 15); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,130,.8)';
  ctx.lineWidth = 1.3;
  rr(ctx, x, y, w, 30, 15); ctx.stroke();
  text(ctx, label, x + w / 2, y + 16, 15, '#f5ecd8', 'center', '700', 'Verdana, sans-serif');
}

export function drawTitle(ctx, state, now) {
  ctx.fillStyle = 'rgba(5,12,15,.66)';
  ctx.fillRect(0, HUD_H, W, 720 - HUD_H);
  const bob = Math.sin(now / 900) * 4;
  text(ctx, '⚓', W / 2, 168 + bob, 44, '#c9973f', 'center', '400');
  text(ctx, "THE CARTOGRAPHER'S VAULT", W / 2, 232, 52, '#f0d696', 'center', '700');
  text(ctx, 'One room. Three locks. The tide is coming in.', W / 2, 282, 22, '#bfe6ef', 'center', 'italic');
  const lines = [
    'Search the archive with your mouse — rug, desk, clock, books, painting, vent.',
    'Everything you find goes to your inventory. Clues hide in plain sight:',
    'a stopped clock, four marked book spines, a curled rug corner.',
    'Open the padlock, the keypad and the symbol dial, then walk out into the dawn.',
  ];
  lines.forEach((s, i) => text(ctx, s, W / 2, 336 + i * 30, 18, 'rgba(245,236,216,.92)', 'center', '400'));
  const pulse = 0.75 + Math.sin(now / 380) * 0.25;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#8a6420';
  rr(ctx, W / 2 - 150, 486, 300, 58, 14); ctx.fill();
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 2.2;
  rr(ctx, W / 2 - 150, 486, 300, 58, 14); ctx.stroke();
  text(ctx, '▶  Begin the escape', W / 2, 516, 23, '#fff3d6', 'center', '700', 'Verdana, sans-serif');
  ctx.restore();
  text(ctx, 'Mouse to search · Esc closes a close-up · H for a hint once you stall · M mute',
    W / 2, 586, 15, 'rgba(233,223,200,.7)', 'center', 'italic');
  void state;
}

export function drawEscaped(ctx, state, now) {
  ctx.fillStyle = 'rgba(5,12,15,.45)';
  ctx.fillRect(0, HUD_H, W, 720 - HUD_H);
  const sec = elapsedSeconds(state, now);
  ctx.fillStyle = 'rgba(12,28,34,.94)';
  rr(ctx, W / 2 - 300, 158, 600, 386, 18); ctx.fill();
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 2.5;
  rr(ctx, W / 2 - 300, 158, 600, 386, 18); ctx.stroke();
  text(ctx, '🌅', W / 2, 228, 46, '#ffd682', 'center', '400');
  text(ctx, 'YOU ESCAPED THE VAULT', W / 2, 288, 36, '#f0d696', 'center', '700');
  text(ctx, 'Dawn over the harbour, charts dry, tide beaten.', W / 2, 328, 18, '#bfe6ef', 'center', 'italic');
  const rows = [
    ['Time', fmtTime(sec)],
    ['Searches', String(state.clicks)],
    ['Hints used', String(state.hintsUsed)],
    ['Rank', rankFor(sec, state.hintsUsed)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 368 + i * 31;
    text(ctx, k, W / 2 - 170, y, 18, 'rgba(233,223,200,.8)', 'left', '400', 'Verdana, sans-serif');
    text(ctx, v, W / 2 + 170, y, 19, '#ffd682', 'right', '700', 'Verdana, sans-serif');
  });
  ctx.fillStyle = '#8a6420';
  rr(ctx, W / 2 - 140, 482, 280, 46, 12); ctx.fill();
  ctx.strokeStyle = '#ffd682';
  ctx.lineWidth = 2;
  rr(ctx, W / 2 - 140, 482, 280, 46, 12); ctx.stroke();
  text(ctx, '↻  Play again (R)', W / 2, 506, 20, '#fff3d6', 'center', '700', 'Verdana, sans-serif');
}
