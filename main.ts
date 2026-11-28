// wifi-blink — one-word entry for "One Word for Your Wi-Fi".
//
// The entry word is Blink: home Wi-Fi blinks in and out of existence,
// there one second, gone the next, back again before you can complain.
// It is a real single word, instantly gettable, and it doubles as the
// network name the sponsor adopts if it wins.
//
// Deterministic, Node stdlib only, no network, no randomness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WORD = "Blink";
const MIN_CHARS = 1;
const MAX_CHARS = 20;

// Count Unicode code points, not UTF-16 code units, so the gate
// (1-20 characters) is measured the way a reader counts characters.
function codePointCount(text: string): number {
  return [...text].length;
}

function selfCheck(word: string): void {
  const n = codePointCount(word);
  if (n < MIN_CHARS || n > MAX_CHARS) {
    throw new Error(
      `entry word must be ${MIN_CHARS}-${MAX_CHARS} chars, got ${n}: ${JSON.stringify(word)}`,
    );
  }
  if (word.trim().length === 0) {
    throw new Error("entry word must not be only whitespace");
  }
  if (/\s/.test(word)) {
    throw new Error(
      `entry word must be a single word, got whitespace in ${JSON.stringify(word)}`,
    );
  }
  // The gate reads the file as UTF-8 text; keep the word plain printable
  // ASCII so no control character or multi-byte surprise can change what
  // the judge sees versus what the self-check counted.
  if (/[^\x20-\x7e]/.test(word)) {
    throw new Error(
      `entry word must be printable ASCII, got ${JSON.stringify(word)}`,
    );
  }
}

// Read the file back and compare byte-for-byte, so a silent partial
// write or encoding surprise fails loudly instead of shipping a
// different word than the one the self-check approved.
function verifyWritten(path: string, expected: string): void {
  const actual = readFileSync(path, "utf8");
  if (actual !== expected) {
    throw new Error(
      `wrote ${JSON.stringify(expected)} but entry.txt holds ${JSON.stringify(actual)}`,
    );
  }
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!outDir) {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }
  selfCheck(WORD);
  mkdirSync(outDir, { recursive: true });
  // Write exactly the word: no trailing newline, so the gate counts
  // exactly 5 characters and nothing else.
  const entryPath = join(outDir, "entry.txt");
  writeFileSync(entryPath, WORD, "utf8");
  verifyWritten(entryPath, WORD);
}

main();
