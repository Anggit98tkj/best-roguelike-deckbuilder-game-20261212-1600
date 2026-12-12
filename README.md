# The Drowned Index

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Anggit98tkj/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Anggit98tkj/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Bounty page: [make.fun bounty best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

## The game

You are the tide archivist, climbing a flooded spire of drowned books.
Every run is one climb up a branching MAP of rooms: fights, elites, a
dry landing to rest, a market, omens, and a vault, with the boss THE
INDEXER waiting at the top. Win and the index closes. Die and the tide
reshuffles a new run from a new seed.

* **Combat you can plan:** each enemy shows a big INTENT pill before it
  acts, attack, defend, buff or debuff, with the true number after
  Strength and Weak. You hold a HAND of cards, an ENERGY orb with three
  energy a turn, a DECK pile and a DISCARD pile, both counted on screen.
* **Cards that combine:** twenty nine cards across attack, skill and
  power. Burn ticks down each enemy turn, Vulnerable deepens every hit
  including each strike of a multi hit card, Weak blunts the telegraphed
  blow, Strength feeds every swing, and draw plus energy cards let a
  whole hand chain in one turn. Powers reshape every later turn.
* **A deck that grows:** after each fight choose one of three cards or
  skip and stay lean. Elites and vaults grant relics with visible
  effects, twelve in all, from a free first card to extra burn. Potions
  sit on the top bar and click to use mid fight.
* **Rooms with choices:** rest to heal or rewrite a card into its
  upgraded form, spend gold in the market on cards, a relic, a potion or
  tearing a weak page out of the deck, and answer omens that trade risk
  for power. Seven enemy kinds plus the boss, each with its own intent
  pattern, so no two climbs read the same.

## Controls

* **Play a card:** click it. Targeted cards lift and wait for a click on
  an enemy. Untargeted cards play at once. Right click cancels.
* **Keys:** 1 to 9 pick cards, E or Space ends the turn, D shows the
  whole deck, M toggles sound, R starts a new run after an ending.
* **Map:** click a glowing room to enter it. The road ahead is always
  drawn, and walked roads turn gold.

## Play it

No build step, no network request, everything runs offline in a desktop
browser. Serve the game folder locally:

```sh
node serve.ts
```

then open http://localhost:8080 in your browser.

## Screenshots

The four screenshots under `screenshots/` are real renders of the actual
game code, staged deterministically from a fixed seed: a mid fight cover
with the HAND, ENERGY, DECK, DISCARD and INTENT pills, the branching
MAP with the boss at the top, the card reward choice with the relic
shelf, and the boss fight. Retake them with:

```sh
node shoot.mjs
```

## Files

* `game/index.html` the page and canvas
* `game/src/config.js` palette, run shape and room kinds
* `game/src/random.js` the seeded random source behind every run
* `game/src/cards.js` the card catalogue and reward rolls
* `game/src/enemies.js` the bestiary and intent patterns
* `game/src/relics.js` relics and potions
* `game/src/combat.js` the turn engine, statuses, powers and potions
* `game/src/run.js` run state, the branching map and room outcomes
* `game/src/paint.js` shared painting, the top bar and card faces
* `game/src/render.js` the combat arena, creatures and hand fan
* `game/src/screens.js` title, map, reward, rest, shop and endings
* `game/src/input.js` mouse and keyboard input
* `game/src/audio.js` sounds synthesised in code with WebAudio
* `game/src/shots.js` deterministic staging behind the screenshots
* `game/src/main.js` entry point and frame loop
* `main.ts` copies the game and screenshots to the output and writes
  the dossier with the vendored make.fun library
* `serve.ts` tiny local static server for the game folder
* `shoot.mjs` headless Chrome screenshot capture
* `vendor/makefun-game.ts` the make.fun library, copied from the kit unchanged

## License

MIT. See [LICENSE](LICENSE).
