// Hand-in program for Lantern Atlas. It stages the static game and its real browser
// screenshots into the output directory, then asks the kit library to write the dossier.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(destination, { recursive: true });
cpSync(join(here, 'game'), join(destination, 'game'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
cpSync(join(here, 'screenshots'), join(destination, 'screenshots'), { recursive: true });

const dossier = buildDossier(destination, limits);
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log(`staged game and ${dossier.byteLength} dossier bytes to ${destination}`);
