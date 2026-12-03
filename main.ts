// main.ts — entrypoint Tideholm (program/v1, Node 22, stdlib only).
// Copies game/ + screenshots/ from the repo into the output directory,
// then writes dossier.json via buildDossier from vendor/makefun-game.ts.
// Fully deterministic: sorted file order, no clock, no randomness, no
// network. Run as: MAKEFUN_OUTPUT_DIR=<dir> node main.ts
// (MAKEFUN_OUTPUT_DIR defaults to /output, the harness directory.)
import { buildDossier } from './vendor/makefun-game.ts';
import {
  chmodSync,
  copyFileSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const TEXT_MAX_BYTES = 163840; // dossier text cap (160 KiB)
const DOSSIER_MAX_BYTES = 1572864; // dossier file cap (1,5 MiB)

const NAME_OK = /^[A-Za-z0-9_][A-Za-z0-9._-]*$/;

/* Copy one tree (game/ or screenshots/) in sorted order, skipping
 * symlinks and odd names — the gate only accepts plain files/dirs. */
function copyTree(relDir: string): void {
  const srcDir = join(REPO_ROOT, relDir);
  const dstDir = join(OUTPUT_DIR, relDir);
  mkdirSync(dstDir, { recursive: true });
  chmodSync(dstDir, 0o755);
  const names = readdirSync(srcDir).sort();
  for (const name of names) {
    if (!NAME_OK.test(name)) continue;
    const src = join(srcDir, name);
    const st = lstatSync(src);
    if (st.isDirectory()) {
      copyTree(join(relDir, name));
    } else if (st.isFile()) {
      const dst = join(dstDir, name);
      copyFileSync(src, dst);
      chmodSync(dst, 0o644);
    }
  }
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyTree('game');
  copyTree('screenshots');
  const dossier = buildDossier(REPO_ROOT, { text_max_bytes: TEXT_MAX_BYTES });
  if (dossier.length > DOSSIER_MAX_BYTES) {
    throw new Error(
      'dossier.json is ' + dossier.length + ' bytes, over the ' + DOSSIER_MAX_BYTES + ' cap',
    );
  }
  const outPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(outPath, dossier);
  chmodSync(outPath, 0o644);
}

main();
