// Lantern Tide — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier, byte for byte as the gate
// rebuilds it. Runs twice in the grader; both runs write the same bytes.

import { cpSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
// In the grader the repository is read-only at MAKEFUN_BOT_DIR and the
// writable hand-in directory is MAKEFUN_OUTPUT_DIR (/output). Locally,
// both fall back to this folder and ./out so `node main.ts` just works.
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || (process.env.MAKEFUN_BOT_DIR ? '/output' : join(here, 'out'));

function copyTree(name) {
  const from = join(botDir, name);
  const to = join(outDir, name);
  if (!existsSync(from)) throw new Error(`missing ${name}/ in the repository`);
  cpSync(from, to, { recursive: true, force: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(botDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(`lantern-tide: game/ and screenshots/ copied, dossier.json ${dossier.length} bytes`);
