// NestEgg — hand-in program. Node 22, standard library only.
//
// The entry itself is plain static files in app/: one page, its own
// stylesheet and scripts, no build step and nothing fetched from the
// network. This program is the only moving part of the hand-in. It
// gathers app/ and screenshots/ from beside this file into the output
// directory and asks the vendored make.fun library to write the
// dossier the judge reads: the screenshots, the first-load totals and
// the site's own source text.
//
// Run it outside the grader with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
for (const name of ["app", "screenshots"]) {
  const dest = join(outDir, name);
  if (existsSync(dest)) rmSync(dest, { recursive: true, force: true });
  const src = join(root, name);
  if (existsSync(src)) cpSync(src, dest, { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots, each at most
// 256 KiB; app/ at most 993 entries and 16 MiB; dossier text capped.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`NestEgg dossier written: ${dossier.length} bytes`);
