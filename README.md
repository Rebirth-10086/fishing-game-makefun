[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Rebirth-10086/fishing-game-makefun/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Rebirth-10086/fishing-game-makefun/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

# TIGHTLINE — reel it in, don't snap the line

A one-dusk fishing game about a single decision, repeated: **reel, or
release before the line snaps.**

Hold to charge your cast — far water holds rarer, stronger fish.
Press the instant the bobber dives to hook. Then the fight: holding
reels the fish in but drives tension up; releasing lets tension fall
but gives the fish line. When it surges, let go. Red tension held too
long snaps the line; too much slack and it shakes the hook free.

- **10 species, 4 rarities** — from Ember Minnow to the Golden
  Leviathan in the deep water, tracked in a persistent fish journal.
- **Tension you can see** — the rod bends double, the line goes from
  slack curve to shivering straight, the fish leaps when it surges.
- **One dusk session** — three minutes of fading light, score is the
  total value of your catch, best dusk saved.
- **All procedural** — canvas art and WebAudio synth, no assets, no
  network. Keyboard (Space) or mouse, J for journal, M for mute.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
npx serve game
```

## Entry program

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`
with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — page shell
- `game/src/config.js` — species table, rules, palette of the dusk
- `game/src/main.js` — state machine and the tension fight
- `game/src/render.js` — sky, lake, gauge, cards, journal
- `game/src/art.js` — procedural fisherman, fish, dock, reeds
- `game/src/audio.js` — synthesised cast, bite, reel and snap
- `vendor/makefun-game.ts` — make.fun dossier library (kit copy)
- `screenshots/` — cover first, then title, catch and journal

MIT licensed.
