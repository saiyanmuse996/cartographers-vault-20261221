// journal.js — the cartographer's field journal, kept in a coat pocket.
// Pressing J opens it: dated entries unlock as the room gives up its chain,
// so a stuck player can re-read what they have actually learned instead of
// guessing. Locked entries show as salt-blurred lines, a promise that the
// room still holds more. The journal is read-only; it never solves a lock.

export const JOURNAL_ENTRIES = [
  {
    id: 'arrival',
    date: 'Nightfall',
    title: 'Sealed In',
    body: [
      'The tide came over the sill at dusk and the archive door',
      'took its three locks like a held breath. Padlock, keypad,',
      'symbol dial. Whoever built this vault trusted objects',
      'more than people: everything needed is already in here.',
    ],
    unlocked: () => true,
  },
  {
    id: 'rug',
    date: 'First search',
    title: 'Under the Rug',
    body: [
      'The rug corner curls because something small is under it.',
      'A brass key, warm and patient. Small keys open small',
      'things; the desk drawer has been waiting politely.',
    ],
    unlocked: (s) => s.rugLifted,
  },
  {
    id: 'drawer',
    date: 'The drawer',
    title: 'A Careful Hand',
    body: [
      'Screwdriver, twine, and a note: the spines sing in tide',
      'order, and mind the clock. Two clues folded into one',
      'sentence, the way sailors fold a chart for a pocket.',
    ],
    unlocked: (s) => s.drawerOpen,
  },
  {
    id: 'vent',
    date: 'Cold air',
    title: 'The Vent',
    body: [
      'Four screws, one grille, and inside the dark a key heavy',
      'enough to anchor a boat. Iron for the iron padlock;',
      'the vault appreciates matching materials.',
    ],
    unlocked: (s) => s.ventOpen,
  },
  {
    id: 'clock',
    date: '4:17',
    title: 'When Time Stood Still',
    body: [
      'The clock stopped when the tide came in, and its plaque',
      'brags about it. Four hands-worth of digits: the hour,',
      'then the minutes, padded the way a keypad likes them.',
    ],
    unlocked: (s) => s.zoom === 'clock' || s.locks.keypad,
  },
  {
    id: 'books',
    date: 'Tide order',
    title: 'Four Marked Spines',
    body: [
      'Wave, moon, star, shell — numbered left to right in',
      'brass. A dial somewhere is hungry for exactly that',
      'sequence, in exactly that order, no improvisation.',
    ],
    unlocked: (s) => s.zoom === 'shelf' || s.locks.dial,
  },
  {
    id: 'painting',
    date: 'Behind canvas',
    title: 'The Tide Comes In',
    body: [
      'Paintings in locked rooms are doors that pretend to be',
      'walls. Behind this one: a niche, a nail, and a crank',
      'with a square shaft, sized for the symbol dial.',
    ],
    unlocked: (s) => s.paintingTilted,
  },
  {
    id: 'escape',
    date: 'Dawn',
    title: 'Out',
    body: [
      'Three locks, one door, and the harbour doing its gold',
      'trick over the water. The charts stayed dry. So, mostly,',
      'did I. Note for the next cartographer: trust the rug.',
    ],
    unlocked: (s) => s.screen === 'escaped',
  },
];

let open = false;
let page = 0;

export function journalOpen() {
  return open;
}

export function toggleJournal(state) {
  open = !open;
  if (open) page = latestUnlockedPage(state);
  return open;
}

export function closeJournal() {
  open = false;
}

export function turnJournalPage(delta, state) {
  const maxPage = Math.max(0, Math.ceil(JOURNAL_ENTRIES.length / 2) - 1);
  page = Math.min(maxPage, Math.max(0, page + delta));
  void state;
  return page;
}

function latestUnlockedPage(state) {
  let last = 0;
  JOURNAL_ENTRIES.forEach((entry, i) => {
    if (entry.unlocked(state)) last = i;
  });
  return Math.floor(last / 2);
}

export function unlockedCount(state) {
  return JOURNAL_ENTRIES.filter((e) => e.unlocked(state)).length;
}

function drawEntry(ctx, entry, state, x, y, w) {
  const got = entry.unlocked(state);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = got ? '#8a6420' : 'rgba(110,90,52,0.55)';
  ctx.font = '700 11px Verdana, sans-serif';
  ctx.fillText(entry.date.toUpperCase(), x, y);
  ctx.fillStyle = got ? '#3d2c14' : 'rgba(90,72,44,0.6)';
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText(got ? entry.title : 'Salt-blurred page', x, y + 26);
  ctx.font = 'italic 600 14.5px Georgia, serif';
  if (got) {
    ctx.fillStyle = 'rgba(61,44,20,0.92)';
    entry.body.forEach((line, i) => {
      ctx.fillText(line, x, y + 56 + i * 21);
    });
  } else {
    // blurred promise lines: wavy strokes where words will be
    ctx.strokeStyle = 'rgba(110,90,52,0.4)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    for (let row = 0; row < 4; row++) {
      const ly = y + 56 + row * 21;
      const len = w - 30 - row * 34;
      ctx.beginPath();
      for (let px = 0; px <= len; px += 9) {
        const py = ly + Math.sin(px / 13 + row * 2.2) * 2.2;
        if (px === 0) ctx.moveTo(x + px, py);
        else ctx.lineTo(x + px, py);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(110,90,52,0.75)';
    ctx.font = 'italic 600 13px Georgia, serif';
    ctx.fillText('Keep searching — this page dries out later.', x, y + 56 + 4 * 21);
  }
  ctx.restore();
}

export function drawJournal(ctx, state, now) {
  if (!open) return;
  ctx.save();
  ctx.fillStyle = 'rgba(4,10,12,0.74)';
  ctx.fillRect(0, 56, 1280, 584);
  const bx = 250;
  const by = 104;
  const bw = 780;
  const bh = 492;
  // leather cover peeking around the pages
  ctx.fillStyle = '#4a2c1c';
  ctx.beginPath();
  ctx.roundRect(bx - 14, by - 12, bw + 28, bh + 24, 16);
  ctx.fill();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx - 14, by - 12, bw + 28, bh + 24, 16);
  ctx.stroke();
  // two paper pages with a centre spine shadow
  const pageW = bw / 2;
  for (const side of [0, 1]) {
    const px = bx + side * pageW;
    const paper = ctx.createLinearGradient(px, by, px + pageW, by);
    if (side === 0) {
      paper.addColorStop(0, '#e9dfc8');
      paper.addColorStop(1, '#d9c9a4');
    } else {
      paper.addColorStop(0, '#d9c9a4');
      paper.addColorStop(1, '#e9dfc8');
    }
    ctx.fillStyle = paper;
    ctx.fillRect(px, by, pageW, bh);
  }
  ctx.fillStyle = 'rgba(90,66,34,0.35)';
  ctx.fillRect(bx + pageW - 3, by, 6, bh);
  // header
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#5d451d';
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('FIELD JOURNAL — PRESS J TO CLOSE · ← → TO TURN', 640, by + 26);
  const first = page * 2;
  const left = JOURNAL_ENTRIES[first];
  const right = JOURNAL_ENTRIES[first + 1];
  if (left) drawEntry(ctx, left, state, bx + 42, by + 78, pageW - 80);
  if (right) drawEntry(ctx, right, state, bx + pageW + 42, by + 78, pageW - 80);
  // page numbers and unlocked tally
  ctx.fillStyle = 'rgba(93,69,29,0.85)';
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText(String(first + 1), bx + pageW / 2, by + bh - 24);
  if (right) ctx.fillText(String(first + 2), bx + pageW + pageW / 2, by + bh - 24);
  ctx.font = 'italic 600 13px Georgia, serif';
  ctx.fillText(
    `${unlockedCount(state)} of ${JOURNAL_ENTRIES.length} entries legible`,
    640,
    by + bh - 24,
  );
  // turning hint arrows, gently bobbing
  const bob = Math.sin(now / 480) * 3;
  ctx.fillStyle = '#8a6420';
  ctx.font = '700 26px Verdana, sans-serif';
  if (page > 0) ctx.fillText('‹', bx + 20 + bob, by + bh / 2);
  const maxPage = Math.ceil(JOURNAL_ENTRIES.length / 2) - 1;
  if (page < maxPage) ctx.fillText('›', bx + bw - 20 - bob, by + bh / 2);
  ctx.restore();
}

// Click handling for the journal overlay: left third turns back, right
// third turns forward, the middle (or the cover edge) closes it.
export function journalClick(p, state) {
  if (!open) return false;
  if (p.x < 250 || p.x > 1030 || p.y < 92 || p.y > 608) {
    closeJournal();
    return true;
  }
  if (p.x < 430) turnJournalPage(-1, state);
  else if (p.x > 850) turnJournalPage(1, state);
  else closeJournal();
  return true;
}

// ---- marginalia -------------------------------------------------------------
// The cartographer doodled in the margins: a compass rose that slowly turns,
// tide arrows, a tiny vault door with its three locks, and a gull. These
// sketches fade in on pages whose entries are legible, like ink remembering.
function drawCompassRose(ctx, x, y, r, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(now / 3400) * 0.14);
  ctx.strokeStyle = 'rgba(93,69,29,0.75)';
  ctx.fillStyle = 'rgba(93,69,29,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const long = i % 2 === 0;
    const len = long ? r * 0.96 : r * 0.58;
    const spread = long ? 0.16 : 0.22;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang - spread) * r * 0.14, Math.sin(ang - spread) * r * 0.14);
    ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
    ctx.lineTo(Math.cos(ang + spread) * r * 0.14, Math.sin(ang + spread) * r * 0.14);
    ctx.closePath();
    if (i % 2 === 0) ctx.fill();
    else ctx.stroke();
  }
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', 0, -r - 11);
  ctx.restore();
}

function drawTideArrows(ctx, x, y, now) {
  ctx.save();
  ctx.strokeStyle = 'rgba(31,111,122,0.8)';
  ctx.fillStyle = 'rgba(31,111,122,0.8)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let row = 0; row < 3; row++) {
    const yy = y + row * 17;
    const sway = Math.sin(now / 620 + row * 1.4) * 4;
    ctx.beginPath();
    for (let px = 0; px <= 118; px += 8) {
      const py = yy + Math.sin(px / 17 + row * 2 + now / 900) * 3;
      if (px === 0) ctx.moveTo(x + px + sway, py);
      else ctx.lineTo(x + px + sway, py);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 126 + sway, yy);
    ctx.lineTo(x + 112 + sway, yy - 6);
    ctx.lineTo(x + 112 + sway, yy + 6);
    ctx.closePath();
    ctx.fill();
  }
  ctx.font = 'italic 600 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('tide still coming', x, y + 62);
  ctx.restore();
}

function drawVaultSketch(ctx, x, y, state) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(61,44,20,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -52, 68, 104);
  ctx.beginPath();
  ctx.moveTo(-34, -52);
  ctx.lineTo(0, -72);
  ctx.lineTo(34, -52);
  ctx.stroke();
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-34 + i * 17, -50);
    ctx.lineTo(-34 + i * 17, 50);
    ctx.stroke();
  }
  const locks = [state.locks.padlock, state.locks.keypad, state.locks.dial];
  const spots = [[-17, -26], [17, -6], [0, 28]];
  locks.forEach((openLock, i) => {
    const [lx, ly] = spots[i];
    ctx.strokeStyle = openLock ? 'rgba(46,125,91,0.95)' : 'rgba(138,59,46,0.9)';
    ctx.fillStyle = openLock ? 'rgba(46,125,91,0.25)' : 'rgba(138,59,46,0.18)';
    ctx.beginPath();
    ctx.roundRect(lx - 10, ly - 4, 20, 17, 3);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    if (openLock) ctx.arc(lx - 3, ly - 5, 7, Math.PI * 0.9, Math.PI * 2.05);
    else ctx.arc(lx, ly - 4, 7, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(61,44,20,0.9)';
    ctx.font = '700 10px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(i + 1), lx, ly + 5);
  });
  ctx.fillStyle = 'rgba(93,69,29,0.9)';
  ctx.font = 'italic 600 12px Georgia, serif';
  ctx.fillText('three locks, one door', 0, 68);
  ctx.restore();
}

function drawGullSketch(ctx, x, y, now) {
  const flap = Math.sin(now / 300) * 5;
  ctx.save();
  ctx.strokeStyle = 'rgba(61,44,20,0.8)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 30, y + flap);
  ctx.quadraticCurveTo(x - 12, y - 11, x, y);
  ctx.quadraticCurveTo(x + 12, y - 11, x + 30, y + flap);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 34, y + 2, 4.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 3);
  ctx.lineTo(x + 47, y + 6);
  ctx.stroke();
  ctx.font = 'italic 600 12px Georgia, serif';
  ctx.fillStyle = 'rgba(93,69,29,0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('the gull knows the way out', x, y + 26);
  ctx.restore();
}

// Marginalia layer for the open journal, drawn over the paper margins.
export function drawJournalMarginalia(ctx, state, now) {
  if (!open) return;
  const legible = unlockedCount(state);
  ctx.save();
  ctx.globalAlpha = Math.min(1, 0.35 + legible * 0.12);
  drawCompassRose(ctx, 336, 512, 34, now);
  drawTideArrows(ctx, 452, 486, now);
  drawVaultSketch(ctx, 884, 492, state);
  drawGullSketch(ctx, 700, 522, now);
  ctx.restore();
}
