// Gobble Dash — entrypoint for the make.fun hand-in.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes the dossier buildDossier derives from them.
// Runs under Node 22 with no install and no network:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Start from an empty output directory so a stale file can never survive
// from an earlier run and make the two grader runs differ. The output
// directory itself is the grader's mount point: removing it fails with
// EPERM where its parent is not writable by the run's user, so clear its
// contents entry by entry and never remove the directory itself. A copy
// an earlier run left can be read-only (cpSync keeps the source modes),
// so a failed removal is retried after making the tree writable.
function makeWritable(path: string): void {
  if (lstatSync(path).isDirectory()) {
    chmodSync(path, 0o755);
    for (const entry of readdirSync(path)) makeWritable(join(path, entry));
  } else {
    chmodSync(path, 0o644);
  }
}
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  const path = join(outDir, entry);
  try {
    rmSync(path, { recursive: true, force: true });
  } catch {
    makeWritable(path);
    rmSync(path, { recursive: true, force: true });
  }
}

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) throw new Error(`main.ts: missing ${name}/ in the repository`);
  cpSync(src, dst, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`Gobble Dash: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
