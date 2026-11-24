// The Cover Letter — the out-of-office reply whose cover has ambitions.
//
// Why this angle works: the line opens like a real out-of-office reply —
// away until Monday, someone covering — and then the cover itself turns out
// to have a career plan. The auto-reply is not a tool here, it is a
// stand-in employee, and its first act on the job is to ask HR for a raise.
// That final noun flips the whole message: the thing meant to say "I am
// gone" is now negotiating its own pay, which means the sender's holiday
// has already been upstaged by their own out-of-office reply.
// (Entry line and title are frozen: this revision only restructures code.)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The entry line. Fixed by the competition brief: one line, max 140 chars.
const ENTRY_LINE =
  "Out of office until Monday. My auto-reply is covering for me, and it has already asked HR for a raise.";

const MAX_CHARS = 140;
const DEFAULT_OUTPUT_DIR = "/output";

interface OutputTarget {
  dir: string;
  file: string;
}

function resolveTarget(): OutputTarget {
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR;
  return { dir, file: join(dir, "entry.txt") };
}

// --- validation helpers -------------------------------------------------

function reject(message: string): never {
  throw new Error(message);
}

function checkSingleLine(line: string): void {
  const parts = line.split("\n");
  if (parts.length !== 1) {
    reject(`line must be exactly one line, got ${parts.length}`);
  }
  if (line.includes("\r")) {
    reject("line must not contain a carriage return");
  }
}

function checkLength(line: string): void {
  if (line.length < 1 || line.length > MAX_CHARS) {
    reject(`line must be 1-${MAX_CHARS} chars, got ${line.length}`);
  }
}

function checkNotBlank(line: string): void {
  if (line.trim().length === 0) {
    reject("line must not be only whitespace");
  }
}

// Run every gate in order; any failure aborts before anything is written.
function validateLine(line: string): void {
  checkSingleLine(line);
  checkLength(line);
  checkNotBlank(line);
}

// --- write + verify -----------------------------------------------------
// One step: create the output dir, write the line, then read it back and
// confirm the bytes on disk are exactly the validated line.

function writeAndVerify(target: OutputTarget, line: string): void {
  mkdirSync(dirname(target.file), { recursive: true });
  writeFileSync(target.file, line, "utf8");
  const onDisk = readFileSync(target.file, "utf8");
  if (onDisk !== line) {
    reject("entry.txt on disk does not match the line");
  }
}

function main(): void {
  const target = resolveTarget();
  validateLine(ENTRY_LINE);
  writeAndVerify(target, ENTRY_LINE);
  console.log(`wrote ${ENTRY_LINE.length}-char line to ${target.file}`);
}

main();
