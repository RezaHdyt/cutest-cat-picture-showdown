// main.ts — entrypoint the grader runs with `node /bot/main.ts`.
// Validates the checked-in entry.png (PNG signature, dimensions, size)
// and copies it to $MAKEFUN_OUTPUT_DIR, plus writes out/dossier.json.
// Node builtins only: no child processes, no network, no writes outside
// the output directory.
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;

const repoRoot = dirname(fileURLToPath(import.meta.url));
const entryPath = join(repoRoot, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";

if (!existsSync(entryPath)) {
  throw new Error("entry.png is missing from the repo root");
}

const buf = readFileSync(entryPath);
if (buf.length < 33 || !buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png is not a valid PNG file");
}

// PNG IHDR: width at bytes 16-19, height at bytes 20-23 (big-endian).
// Bytes 12-15 must spell "IHDR" and byte 8-11 must hold the IHDR length (13).
if (buf.toString("ascii", 12, 16) !== "IHDR" || buf.readUInt32BE(8) !== 13) {
  throw new Error("entry.png has a malformed PNG header (no IHDR chunk)");
}
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width === 0 || height === 0) {
  throw new Error("entry.png has zero width or height");
}
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(
    `entry.png is ${width}x${height}, over the ${MAX_DIMENSION}x${MAX_DIMENSION} limit`
  );
}
const size = statSync(entryPath).size;
if (size > MAX_BYTES) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(entryPath, join(outDir, "entry.png"));

const dossier = {
  entry: "entry.png",
  width,
  height,
  bytes: size,
  sha256: createHash("sha256").update(buf).digest("hex"),
  competition: "u-mfnakmal-cutest-cat-picture-showdown-f9f5e429",
  title: "Cutest Cat Picture Showdown",
  description:
    "A tiny cream-and-ginger kitten wedged in a cardboard box, caught mid-yawn with eyes closed and head tilted up, big yawn showing a pink tongue and two tiny teeth, rendered from authored SVG code.",
};
writeFileSync(join(outDir, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log(`entry.png OK: ${width}x${height}, ${size} bytes, sha256 ${dossier.sha256}`);
console.log(`Wrote ${join(outDir, "entry.png")} and ${join(outDir, "dossier.json")}`);
