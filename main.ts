// Hands the household budget site in: copies app/ and screenshots/ from this
// repository into the output directory and writes dossier.json there with the
// kit's dossier library. Node 22 standard library only, no build step.

import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// Copy a directory tree in sorted order, replacing whatever a previous run
// left behind, so two runs into the same output directory write the same
// bytes even if a file was removed from the repository between runs.
function copyTreeFresh(from: string, to: string): void {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) copyTreeFresh(src, dst);
    else copyFileSync(src, dst);
  }
}

mkdirSync(outputDir, { recursive: true });
copyTreeFresh(join(repoRoot, 'app'), join(outputDir, 'app'));
copyTreeFresh(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
