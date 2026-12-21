# cartographers-vault-20261221

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/saiyanmuse996/cartographers-vault-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/saiyanmuse996/cartographers-vault-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Cartographer's Vault** — a one-room escape. The tide has sealed the
map archive at night, and the only door holds three locks: an iron padlock
on a chain, a brass keypad, and a four-wheel symbol dial. The whole room
fits in a single frame — rain window, bookshelf, stopped clock, painting,
desk, vent, curled rug — and every clue hides in plain sight. The clock
stopped at 4:17 when the tide came in. Four book spines are marked wave,
moon, star, shell. The rug corner curls over something small and brass.

The chain: rug → brass key → desk drawer → screwdriver and a note →
vent grille → iron key → padlock; clock → keypad code; painting → dial
crank, book spines → dial order. Everything found lands in the inventory
strip; close-ups handle each lock with weighty clicks, a ratcheting dial
and a shaking wrong code. A hint unlocks only once the room has truly
stalled. Open all three and the door swings toward the dawn — time,
searches, hints and rank on the escape card. All art is canvas vector
painting and all sound is synthesized WebAudio (rain hush included):
no assets, no library, no network.

**Controls:** mouse to search and work the locks · number keys type the
keypad · Esc closes a close-up · H hint · J field journal (entries unlock
as clues are found, arrow keys turn pages) · M mute · R play again.
The room lives while you think: dust in the lamplight, rain stippling the
flood sheen, lightning through the window, and a brass tide gauge on the
left wall creeping upward as minutes pass. Honours remember how you
escaped — clean hands, swift tide, archive scholar — and toast in brass.

## Play it

Static files, no build step, no network:

```sh
node serve.ts        # then open http://localhost:8080
```

## Layout

- `game/` — the playable game (`index.html` + `src/` ES modules:
  `state.js` puzzle chain, `art-room.js` the room, `art-zooms.js`
  close-ups, `hud.js` inventory and screens, `audio.js` synth sound,
  `ambience.js` dust/ripples/tide gauge/lightning, `achievements.js`
  honours, `journal.js` the field journal, `main.js` input and hotspots)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes the dossier with `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (room, door locks,
  tide books, escape)
