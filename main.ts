// news-image-20261129 entrypoint (Node 22, standard library only).
//
// The front page is pre-drawn and shipped beside this file as entry.png.
// This program only copies it into the grader's output directory, then
// checks the copy is a whole PNG inside the gate's size cap.
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output");
const targetPath = join(outDir, "entry.png");

const picture = readFileSync(sourcePath);

if (picture.length > MAX_BYTES) {
  console.error(`entry.png is ${picture.length} bytes, over the ${MAX_BYTES} byte cap`);
  process.exit(1);
}
if (picture.length < 8 || !picture.subarray(0, 8).equals(PNG_MAGIC)) {
  console.error("entry.png does not start with the PNG magic bytes");
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(sourcePath, targetPath);
chmodSync(targetPath, 0o644);

const copied = statSync(targetPath);
if (copied.size !== picture.length) {
  console.error(`copy is ${copied.size} bytes, expected ${picture.length}`);
  process.exit(1);
}
console.log(`wrote ${targetPath} (${copied.size} bytes)`);
