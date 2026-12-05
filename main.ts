// Bitcoin Price Tomorrow: One Number, One Reason
// Writes a single Bitcoin price call (one exact price + one sentence of
// reasoning) to entry.txt. No network, no clock, no randomness.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

const TEXT =
  "$44,200. Bitcoin flushed 15% to $42,000 on $1.78B of liquidations with fear at 9/100, so forced sellers are spent and an oversold bounce toward the $44,500 shelf is the highest-probability path.";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

// The gate only accepts UTF-8 text of 1-280 characters that is not only
// whitespace. Validate up front so a bad call fails loudly instead of
// producing an entry the scorer would reject.
function validateEntryText(text: string): number {
  const chars = [...text].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry text must be ${MIN_CHARS}-${MAX_CHARS} chars, got ${chars}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry text must not be only whitespace");
  }
  return chars;
}

function resolveOutputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? join(import.meta.dirname, "output");
}

function writeEntry(dir: string, text: string): string {
  mkdirSync(dir, { recursive: true });
  const outPath = join(dir, "entry.txt");
  writeFileSync(outPath, text + "\n", "utf8");
  return outPath;
}

function verifyWrittenFile(outPath: string, expected: string): void {
  const roundTrip = readFileSync(outPath, "utf8");
  if (roundTrip !== expected) {
    throw new Error(`entry.txt read-back mismatch at ${outPath}`);
  }
}

function main(): void {
  const outDir = resolveOutputDir();
  const chars = validateEntryText(TEXT);
  const outPath = writeEntry(outDir, TEXT);
  verifyWrittenFile(outPath, TEXT + "\n");
  console.log(`wrote ${outPath} (${chars} chars)`);
}

main();
