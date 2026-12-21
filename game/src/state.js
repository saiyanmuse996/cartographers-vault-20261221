// state.js — the vault's whole game state and the puzzle chain's rules.
// One room, three locks on one door, and a chain of found things:
//   rug corner -> brass key -> desk drawer -> screwdriver -> vent -> iron key -> padlock
//   stopped clock (4:17) -> keypad code 0417
//   painting -> dial crank;  book spines (wave, moon, star, shell) -> symbol dial

export const DIAL_SYMBOLS = ['shell', 'wave', 'moon', 'star', 'anchor'];
export const DIAL_TARGET = ['wave', 'moon', 'star', 'shell']; // book-spine order, left to right
export const KEYPAD_CODE = '0417'; // the clock stopped at 4:17 when the tide came in

export const ITEM_INFO = {
  brassKey:    { name: 'Brass key',    blurb: 'Small, warm from under the rug. A desk-drawer sort of key.' },
  screwdriver: { name: 'Screwdriver',  blurb: 'Flat head, paint on the handle. Screws fear it.' },
  ironKey:     { name: 'Iron key',     blurb: 'Heavy and cold. It smells of the vent it slept in.' },
  crank:       { name: 'Dial crank',   blurb: 'A square-shafted crank, hidden behind the painting.' },
};

export function freshState() {
  return {
    screen: 'title',          // title | room | escaped
    zoom: null,               // null | door | desk | clock | shelf | painting | vent
    inventory: [],            // item ids in found order
    selected: null,           // selected inventory item id
    rugLifted: false,
    drawerOpen: false,
    paintingTilted: false,
    ventOpen: false,
    locks: { padlock: false, keypad: false, dial: false },
    keypadEntry: '',
    dialWheels: [0, 0, 0, 0], // indexes into DIAL_SYMBOLS
    message: 'The tide has sealed the archive. Three locks hold the only door.',
    messageAt: 0,
    clicks: 0,
    fruitless: 0,             // clicks since last progress; feeds the hint timer
    hintsUsed: 0,
    hintLevel: 0,
    startedAt: 0,
    escapedAt: 0,
    doorSwing: 0,             // 0 shut .. 1 wide open (animated)
    shake: 0,                 // wrong-code shake timer
    toast: null,              // { item, at } pickup toast
    hover: null,              // hotspot id under the mouse
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item, now) {
  if (!has(state, item)) state.inventory.push(item);
  state.toast = { item, at: now };
  state.fruitless = 0;
}

export function say(state, text, now) {
  state.message = text;
  state.messageAt = now;
}

export function progress(state) { state.fruitless = 0; }

export function locksOpen(state) {
  return (state.locks.padlock ? 1 : 0) + (state.locks.keypad ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

export function allLocksOpen(state) { return locksOpen(state) === 3; }

// The hint ladder: each rung names the next un-done step of the chain, and a
// hint only unlocks once the room has stalled (see hintReady in main.js).
export function nextHint(state) {
  if (!has(state, 'brassKey') && !state.drawerOpen)
    return 'The rug corner curls like it is hiding something. Look under it.';
  if (!state.drawerOpen)
    return 'A small brass key usually opens a small drawer. Try the desk.';
  if (!has(state, 'screwdriver') && !state.ventOpen)
    return 'The drawer held more than paper. Take everything.';
  if (!state.ventOpen)
    return 'Four screws hold the vent grille beside the door. You have the tool.';
  if (!has(state, 'ironKey') && !state.locks.padlock)
    return 'Something heavy glints inside the vent.';
  if (!state.locks.padlock)
    return 'The iron key belongs to the padlock — the first of the three locks.';
  if (!state.locks.keypad)
    return 'The clock stopped when the tide came in. Its hands are the keypad code.';
  if (!has(state, 'crank') && !state.locks.dial)
    return 'The dial needs a crank. Paintings hide more than sea views.';
  if (!state.locks.dial)
    return 'Four book spines, left to right: wave, moon, star, shell. Set the dial so.';
  return 'All three locks are open. The door is yours.';
}

export function dialSolved(state) {
  return state.dialWheels.every((w, i) => DIAL_SYMBOLS[w] === DIAL_TARGET[i]);
}

export function elapsedSeconds(state, now) {
  if (!state.startedAt) return 0;
  const end = state.escapedAt || now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function rankFor(seconds, hints) {
  const score = seconds + hints * 60;
  if (score < 240) return 'Master Cartographer';
  if (score < 420) return 'Tide Reader';
  if (score < 700) return 'Archive Runner';
  return 'Damp but Free';
}
