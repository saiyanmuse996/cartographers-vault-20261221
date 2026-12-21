// main.js — input, hotspots and the puzzle chain in motion.
// Click the room to search it; close-ups handle the locks. A hint unlocks
// only once the room has stalled (45s without progress, or 8 fruitless
// searches). ?shot=room|door|shelf|escape stages a screenshot state.

import { freshState, has, give, say, progress, allLocksOpen, nextHint, dialSolved, KEYPAD_CODE, ITEM_INFO } from './state.js';
import { drawRoom, W, H } from './art-room.js';
import { drawDoorZoom, drawDeskZoom, drawClockZoom, drawShelfZoom, drawPaintingZoom, drawVentZoom, PANEL, DOOR_UI } from './art-zooms.js';
import { drawHud, drawInventory, drawMessage, drawToast, drawHoverLabel, drawTitle, drawEscaped, HINT_BTN, MUTE_BTN, INV_SLOT } from './hud.js';
import { ensureAudio, toggleMute, isMuted, sfx } from './audio.js';
import { drawAmbience, drawAmbienceExtra, drawDawnRays, drawSaltLace, ambienceSummary } from './ambience.js';
import { pollHonours, drawHonourToast, drawHonourStrip, drawHonourWhisper, resetHonours } from './achievements.js';
import { drawJournal, drawJournalMarginalia, toggleJournal, closeJournal, journalOpen, journalClick, turnJournalPage } from './journal.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let state = freshState();
let mouse = { x: 0, y: 0 };
let lastProgressAt = performance.now();

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) * (W / r.width),
    y: (ev.clientY - r.top) * (H / r.height),
  };
}
const inside = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// Room hotspots, in click-priority order (small things before big walls).
const HOTSPOTS = [
  { id: 'rug',    label: 'Curled rug corner', rect: { x: 286, y: 584, w: 130, h: 52 } },
  { id: 'vent',   label: 'Vent grille',       rect: { x: 800, y: 486, w: 88, h: 78 } },
  { id: 'clock',  label: 'Stopped clock',     rect: { x: 812, y: 112, w: 108, h: 128 } },
  { id: 'door',   label: 'Vault door — 3 locks', rect: { x: 540, y: 116, w: 264, h: 428 } },
  { id: 'shelf',  label: 'Bookshelf',         rect: { x: 284, y: 84, w: 252, h: 444 } },
  { id: 'painting', label: 'Painting',        rect: { x: 930, y: 112, w: 248, h: 208 } },
  { id: 'desk',   label: 'Desk',              rect: { x: 890, y: 330, w: 324, h: 260 } },
  { id: 'window', label: 'Window — the tide', rect: { x: 88, y: 96, w: 184, h: 268 } },
];

function hintReady(now) {
  return state.screen === 'room' && !allLocksOpen(state) &&
    (now - lastProgressAt > 45000 || state.fruitless >= 8);
}

function madeProgress(now) {
  progress(state);
  lastProgressAt = now;
}

function checkEscape(now) {
  if (allLocksOpen(state) && state.screen === 'room') {
    state.zoom = null;
    sfx.creak();
    say(state, 'The third lock gives. The vault door swings toward the dawn…', now);
    setTimeout(() => {
      state.screen = 'escaped';
      state.escapedAt = performance.now();
      sfx.escape();
    }, 1900);
  }
}

function unlock(which, now, line) {
  state.locks[which] = true;
  sfx.unlock();
  say(state, line, now);
  madeProgress(now);
  checkEscape(now);
}

function fruitless(now, line) {
  state.fruitless++;
  if (line) say(state, line, now);
}

// ---- room clicks ----
function roomClick(id, now) {
  if (id === 'rug') {
    if (!state.rugLifted) {
      state.rugLifted = true;
      give(state, 'brassKey', now);
      sfx.pickup();
      say(state, 'Under the curled rug: a small brass key, hidden in plain sight.', now);
      madeProgress(now);
    } else fruitless(now, 'Just damp floorboards under the rug now.');
  } else if (id === 'window') {
    sfx.thunder();
    fruitless(now, `${ambienceSummary(state, now)} The door is the only way out.`);
  } else if (id === 'door' || id === 'desk' || id === 'clock' || id === 'shelf' || id === 'painting' || id === 'vent') {
    state.zoom = id;
    sfx.click();
  }
}

// ---- close-up clicks ----
function doorClick(p, now) {
  const k = DOOR_UI.keypad;
  // keypad keys
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  for (let i = 0; i < 12; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const rect = { x: k.x - 78 + col * (k.key + k.gap), y: k.y + 2 + row * (k.key + k.gap), w: k.key, h: k.key };
    if (!inside(p, rect)) continue;
    if (state.locks.keypad) { say(state, 'The keypad glows green. 0417 — the stopped clock’s time.', now); return; }
    const lab = labels[i];
    if (lab === 'C') { state.keypadEntry = ''; sfx.beep(0); }
    else if (lab === '⏎') submitKeypad(now);
    else if (state.keypadEntry.length < 4) {
      state.keypadEntry += lab;
      sfx.beep(Number(lab));
      if (state.keypadEntry.length === 4) submitKeypad(now);
    }
    return;
  }
  // padlock
  const pad = DOOR_UI.padlock;
  if (Math.hypot(p.x - pad.x, p.y - pad.y) < 78) {
    if (state.locks.padlock) say(state, 'The padlock hangs open, chain slack.', now);
    else if (has(state, 'ironKey')) unlock('padlock', now, 'The iron key turns. Lock 1 — open.');
    else { sfx.clunk(); fruitless(now, 'The padlock is iron and stubborn. It wants a heavy key.'); }
    return;
  }
  // dial wheels
  const d = DOOR_UI.dial;
  for (let i = 0; i < 4; i++) {
    const rect = { x: d.x - 117 + i * (d.wheelW + d.gap), y: d.y - 72, w: d.wheelW, h: 104 };
    if (!inside(p, rect)) continue;
    if (state.locks.dial) { say(state, 'Wave, moon, star, shell — the dial rests open.', now); return; }
    if (!has(state, 'crank')) {
      sfx.clunk();
      fruitless(now, 'The wheels will not turn without the crank. Where would a crank hide?');
      return;
    }
    state.dialWheels[i] = (state.dialWheels[i] + 1) % 5;
    sfx.ratchet();
    if (dialSolved(state)) unlock('dial', now, 'Wave, moon, star, shell — the dial clicks home. Lock 3 — open.');
    return;
  }
  // crank socket = throw the lever / test the dial
  if (inside(p, { x: d.x - 60, y: d.y + 60, w: 150, h: 60 })) {
    if (state.locks.dial) return;
    if (!has(state, 'crank')) { fruitless(now, 'An empty square socket. Something crank-shaped belongs here.'); return; }
    if (dialSolved(state)) unlock('dial', now, 'The crank turns, the bolt slides. Lock 3 — open.');
    else { state.shake = 1; sfx.wrong(); fruitless(now, 'The crank strains and stops. The symbol order is wrong.'); }
  }
}

function submitKeypad(now) {
  if (state.keypadEntry === KEYPAD_CODE) {
    unlock('keypad', now, '0417. Somewhere in the door, a bolt slides back. Lock 2 — open.');
  } else {
    state.shake = 1;
    sfx.wrong();
    fruitless(now, `“${state.keypadEntry}” — a flat buzz. The code is a time the room remembers.`);
    state.keypadEntry = '';
  }
}

function zoomClick(p, now) {
  const close = { x: PANEL.x + PANEL.w - 51, y: PANEL.y + 17, w: 34, h: 34 };
  if (inside(p, close)) { state.zoom = null; sfx.click(); return; }
  if (state.zoom === 'door') return doorClick(p, now);
  if (state.zoom === 'desk') {
    if (!state.drawerOpen) {
      if (has(state, 'brassKey')) {
        state.drawerOpen = true;
        sfx.drawer();
        say(state, 'The brass key opens the drawer: a note, and a screwdriver.', now);
        madeProgress(now);
      } else { sfx.clunk(); fruitless(now, 'Locked. A small brass keyhole, waiting for a small brass key.'); }
    } else if (!has(state, 'screwdriver') && p.x > 690 && p.x < 850 && p.y > 250 && p.y < 430) {
      give(state, 'screwdriver', now);
      sfx.pickup();
      say(state, 'Taken: the screwdriver. The note says the spines sing in tide order.', now);
      madeProgress(now);
    } else say(state, '“Spines sing in tide order: wave, moon, star, shell. Mind the clock.”', now);
  } else if (state.zoom === 'painting') {
    if (!state.paintingTilted) {
      state.paintingTilted = true;
      sfx.creak();
      say(state, 'The painting swings aside — a niche, and a crank on a nail.', now);
      madeProgress(now);
    } else if (!has(state, 'crank')) {
      give(state, 'crank', now);
      sfx.pickup();
      say(state, 'Taken: the dial crank. The symbol dial can turn now.', now);
      madeProgress(now);
    } else say(state, 'Just the nail left behind the painting.', now);
  } else if (state.zoom === 'vent') {
    if (!state.ventOpen) {
      if (has(state, 'screwdriver')) {
        state.ventOpen = true;
        sfx.screw();
        say(state, 'Four screws out. Inside the vent, something heavy glints.', now);
        madeProgress(now);
      } else { sfx.clunk(); fruitless(now, 'Four flat-head screws. You need a screwdriver.'); }
    } else if (!has(state, 'ironKey') && !state.locks.padlock) {
      give(state, 'ironKey', now);
      sfx.pickup();
      say(state, 'Taken: a heavy iron key, cold as the tide. The padlock, surely.', now);
      madeProgress(now);
    } else say(state, 'Cold air sighs out of the empty vent.', now);
  } else if (state.zoom === 'clock') {
    say(state, 'The clock stopped at 4:17, when the tide came in. Four digits…', now);
  } else if (state.zoom === 'shelf') {
    say(state, 'Wave, moon, star, shell — numbered one to four, left to right.', now);
  }
}

function inventoryClick(p, now) {
  const ids = Object.keys(ITEM_INFO);
  for (let i = 0; i < ids.length; i++) {
    const rect = { x: INV_SLOT.x + i * (INV_SLOT.w + INV_SLOT.gap), y: INV_SLOT.y, w: INV_SLOT.w, h: INV_SLOT.h };
    if (!inside(p, rect)) continue;
    const id = ids[i];
    if (!has(state, id)) { fruitless(now, 'An empty slot. The room still holds that one.'); return; }
    state.selected = state.selected === id ? null : id;
    sfx.click();
    say(state, `${ITEM_INFO[id].name} — ${ITEM_INFO[id].blurb}`, now);
    return;
  }
}

function useHint(now) {
  if (!hintReady(now)) {
    say(state, 'Keep searching — a hint comes once the room has truly stalled.', now);
    return;
  }
  state.hintsUsed++;
  state.fruitless = 0;
  lastProgressAt = now;
  sfx.pickup();
  say(state, `Hint: ${nextHint(state)}`, now);
}

function begin(now) {
  state.screen = 'room';
  state.startedAt = now;
  lastProgressAt = now;
  say(state, 'The tide has sealed the archive. Three locks hold the only door. Search the room.', now);
}

function restart() {
  state = freshState();
  lastProgressAt = performance.now();
  resetHonours();
  closeJournal();
}

canvas.addEventListener('mousemove', (ev) => {
  mouse = toGame(ev);
  let hover = null;
  if (state.screen === 'room' && !state.zoom) {
    const hit = HOTSPOTS.find((h) => inside(mouse, h.rect));
    hover = hit ? hit.id : null;
  }
  state.hover = hover;
  canvas.style.cursor = hover || state.zoom || state.screen !== 'room' ? 'pointer' : 'default';
});

canvas.addEventListener('click', (ev) => {
  ensureAudio();
  const p = toGame(ev);
  const now = performance.now();
  if (journalOpen()) { journalClick(p, state); sfx.click(); return; }
  if (inside(p, MUTE_BTN)) { toggleMute(); return; }
  if (state.screen === 'title') { begin(now); sfx.click(); return; }
  if (state.screen === 'escaped') {
    if (inside(p, { x: W / 2 - 140, y: 482, w: 280, h: 46 })) restart();
    return;
  }
  if (inside(p, HINT_BTN)) { useHint(now); return; }
  if (p.y >= 640) { inventoryClick(p, now); return; }
  state.clicks++;
  if (state.zoom) { zoomClick(p, now); return; }
  const hit = HOTSPOTS.find((h) => inside(p, h.rect));
  if (hit) roomClick(hit.id, now);
  else fruitless(now, 'Damp plaster, old charts, salt in the air. Nothing there.');
});

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  ensureAudio();
  if ((ev.key === 'j' || ev.key === 'J') && state.screen !== 'title') {
    toggleJournal(state);
    sfx.click();
  }
  else if (journalOpen() && ev.key === 'ArrowLeft') turnJournalPage(-1, state);
  else if (journalOpen() && ev.key === 'ArrowRight') turnJournalPage(1, state);
  else if (ev.key === 'Escape' && journalOpen()) closeJournal();
  else if (ev.key === 'Escape' && state.zoom) state.zoom = null;
  else if (ev.key === 'Enter' && state.screen === 'title') begin(now);
  else if ((ev.key === 'h' || ev.key === 'H') && state.screen === 'room') useHint(now);
  else if (ev.key === 'm' || ev.key === 'M') toggleMute();
  else if ((ev.key === 'r' || ev.key === 'R') && state.screen === 'escaped') restart();
  else if (state.zoom === 'door' && /^[0-9]$/.test(ev.key) && !state.locks.keypad) {
    if (state.keypadEntry.length < 4) {
      state.keypadEntry += ev.key;
      sfx.beep(Number(ev.key));
      if (state.keypadEntry.length === 4) submitKeypad(now);
    }
  } else if (state.zoom === 'door' && ev.key === 'Backspace') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
  }
});

// ---- screenshot staging (?shot=room|door|shelf|escape) ----
function stageShot(name) {
  const now = performance.now();
  state.screen = 'room';
  state.startedAt = now - 187000;
  lastProgressAt = now;
  state.rugLifted = true;
  state.drawerOpen = true;
  state.paintingTilted = true;
  state.ventOpen = true;
  state.inventory = ['brassKey', 'screwdriver', 'ironKey', 'crank'];
  state.clicks = 23;
  if (name === 'room') {
    state.locks.padlock = true;
    state.dialWheels = [1, 2, 0, 4];
    say(state, 'Lock 1 open. The keypad and the symbol dial remain.', now);
  } else if (name === 'door') {
    state.locks.padlock = true;
    state.keypadEntry = '04';
    state.dialWheels = [1, 2, 0, 0]; // wave, moon, then two to find
    state.zoom = 'door';
    say(state, 'Padlock open. Now the keypad — and the dial wants wave, moon, star, shell.', now);
  } else if (name === 'shelf') {
    state.locks.padlock = true;
    state.zoom = 'shelf';
    say(state, 'Wave, moon, star, shell — the tide books give the dial its order.', now);
  } else if (name === 'escape') {
    state.locks = { padlock: true, keypad: true, dial: true };
    state.doorSwing = 1;
    state.screen = 'escaped';
    state.escapedAt = now;
    state.hintsUsed = 1;
  }
  window.__shotReady = true;
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

// ---- render loop ----
function frame(now) {
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.04);
  if (allLocksOpen(state) && state.doorSwing < 1) {
    state.doorSwing = Math.min(1, state.doorSwing + 0.008);
  }
  drawRoom(ctx, state, now);
  drawAmbience(ctx, state, now);
  drawAmbienceExtra(ctx, state, now);
  drawDawnRays(ctx, state, now);
  drawSaltLace(ctx, state, now);
  pollHonours(state, now);
  // hover outline on the room hotspot
  if (state.screen === 'room' && !state.zoom && state.hover) {
    const hit = HOTSPOTS.find((h) => h.id === state.hover);
    if (hit) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,214,130,.85)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(hit.rect.x, hit.rect.y, hit.rect.w, hit.rect.h);
      ctx.restore();
      drawHoverLabel(ctx, hit.label, mouse.x, hit.rect.y + 6);
    }
  }
  if (state.zoom === 'door') drawDoorZoom(ctx, state, now);
  else if (state.zoom === 'desk') drawDeskZoom(ctx, state);
  else if (state.zoom === 'clock') drawClockZoom(ctx, state);
  else if (state.zoom === 'shelf') drawShelfZoom(ctx, state);
  else if (state.zoom === 'painting') drawPaintingZoom(ctx, state);
  else if (state.zoom === 'vent') drawVentZoom(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state, now);
  if (state.screen === 'escaped') drawEscaped(ctx, state, now);
  drawHud(ctx, state, now, hintReady(now), isMuted());
  drawInventory(ctx, state, now);
  if (state.screen === 'room') drawMessage(ctx, state, now);
  drawToast(ctx, state, now);
  drawHonourToast(ctx, now);
  drawHonourWhisper(ctx, state, now);
  if (state.screen === 'escaped') drawHonourStrip(ctx, W / 2, 592, now);
  drawJournal(ctx, state, now);
  drawJournalMarginalia(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
