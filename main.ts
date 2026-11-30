// Cutest Cat Picture Showdown — make.fun bounty entry.
//
// This program does not draw anything at grade time. The cat picture was
// generated up front, checked against the gate (PNG, 832 x 832, under 1 MiB)
// and shipped in this repository as cat.png. All this program does is copy
// that pre-drawn picture to the output directory as entry.png, exactly the
// file the judge expects.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = "entry.png";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(repoRoot, "cat.png");
const targetImage = join(OUTPUT_DIR, OUTPUT_FILE);

if (!existsSync(sourceImage)) {
  console.error(`Missing source image: ${sourceImage}`);
  process.exit(1);
}

// The gate refuses anything over 1 MiB, so never ship an oversized copy.
const MAX_BYTES = 1_048_576;
const sourceStat = readFileSync(sourceImage);
if (sourceStat.length > MAX_BYTES) {
  console.error(`Source image is ${sourceStat.length} bytes, over the 1 MiB gate.`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(sourceImage, targetImage);

const sourceBytes = readFileSync(sourceImage);
const targetBytes = readFileSync(targetImage);

// A real PNG starts with the 8-byte PNG signature; refuse anything else.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!targetBytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
  console.error("Copied file is not a PNG image.");
  process.exit(1);
}
if (!sourceBytes.equals(targetBytes)) {
  console.error("Copied image differs from the source image.");
  process.exit(1);
}

console.log(`Wrote ${targetImage} (${targetBytes.length} bytes).`);
