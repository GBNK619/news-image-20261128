import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";
mkdirSync(outDir, { recursive: true });
copyFileSync("entry.png", `${outDir}/entry.png`);

// Read-back validation: the output must be the same file we committed.
const src = readFileSync("entry.png");
const dst = readFileSync(`${outDir}/entry.png`);
if (src.length === 0) throw new Error("entry.png is empty");
if (dst.length !== src.length || !dst.equals(src)) {
  throw new Error("output entry.png differs from committed entry.png");
}
// PNG signature (8 bytes) + IHDR width/height (big-endian uint32 at offsets 16/20).
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!dst.subarray(0, 8).equals(PNG_SIG)) throw new Error("not a PNG file");
const width = dst.readUInt32BE(16);
const height = dst.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`expected 1024x1024, got ${width}x${height}`);
}
if (dst.length > 1048576) throw new Error(`entry.png ${dst.length} bytes exceeds 1 MiB`);
console.log(`wrote ${outDir}/entry.png (${dst.length} bytes, ${width}x${height}, PNG OK)`);
void statSync;
