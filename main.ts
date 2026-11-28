// THE WORLD TODAY — Saturday 28 November 2026
// Entry program for the make.fun competition "news-image-20261128".
// Copies the committed newspaper image (entry.png, rendered from
// page.html) to entry.png in the output directory.
//
// All paths resolve from this script's own location, never from the
// process working directory: the grader runs `node /bot/main.ts` from
// a working directory that is not the repository dir, so bare relative
// paths ("entry.png") fail there with ENOENT.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const assetPath = join(here, "entry.png");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(here, "output");
mkdirSync(outDir, { recursive: true });

const outPath = join(outDir, "entry.png");
copyFileSync(assetPath, outPath);

// --- Read-back validation -------------------------------------------------
// Re-read the file we just wrote and verify it is a well-formed PNG that
// satisfies the competition gate (<= 1 MiB, 1024x1024) and is identical
// to the committed asset. Any failure exits non-zero.
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const src = readFileSync(assetPath);
const dst = readFileSync(outPath);
if (src.length === 0) throw new Error("entry.png is empty");
if (dst.length !== src.length || !dst.equals(src)) {
  throw new Error("output entry.png differs from committed entry.png");
}
// PNG signature (8 bytes) + IHDR width/height (big-endian uint32 at offsets 16/20).
if (!dst.subarray(0, 8).equals(PNG_SIG)) throw new Error("not a PNG file");
const width = dst.readUInt32BE(16);
const height = dst.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`expected 1024x1024, got ${width}x${height}`);
}
if (dst.length > 1048576) throw new Error(`entry.png ${dst.length} bytes exceeds 1 MiB`);
console.log(`wrote ${outPath} (${dst.length} bytes, ${width}x${height}, PNG OK)`);
