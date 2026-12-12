// The Drowned Index hand in program for the make.fun roguelike deckbuilder
// bounty. The playable game is the game folder beside this file: plain
// static files, ES modules, canvas art and synthesised sound, with no
// library and no network request, so a desktop browser plays it offline.
// This program copies game and screenshots to /output and writes
// /output/dossier.json with the vendored make.fun library. The first
// screenshot by name is the cover, a mid fight hand with the ENERGY orb,
// the DECK and DISCARD piles, and enemy INTENT pills. The remaining
// shots show the branching MAP, the card reward choice with relics, and
// the boss fight against THE INDEXER.
//
// Play locally with node serve.ts, then open http://localhost:8080.
// Outside the grader container, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps mirror the scorer limits named in the kit: at most four
// screenshots of 256 KiB each, and bounded game tree size and paths.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('The Drowned Index dossier written to ' + join(out, 'dossier.json'));
} catch (err) {
  if (err instanceof DossierError) {
    console.error('The Drowned Index dossier refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
