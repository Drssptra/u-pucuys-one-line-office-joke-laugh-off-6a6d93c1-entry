// One-Line Office Joke Laugh-Off — entry for u-pucuy.
//
// The gag: a performance review that HR labels "a work in progress"
// gets filed under completed tasks, so the review ends up finishing
// itself — and the employee still asks for a raise on the strength
// of it. The punchline lands because the paperwork does the work
// the employee never did.
//
// The line is kept as one fixed string, split into three readable
// pieces only so the source stays easy to scan. Whatever runs, the
// emitted text is byte-for-byte the same every time.

import { closeSync, mkdirSync, openSync, readFileSync, writeSync } from "node:fs";
import { resolve } from "node:path";

// The three beats of the joke, in delivery order: the setup names
// the review, the middle files it away, the punchline claims credit.
const SETUP = "HR said my performance review was ";
const MIDDLE = "'a work in progress,' so I filed it under my completed tasks ";
const PUNCHLINE = "and asked for a raise — it finished itself.";

function buildJoke(): string {
  return SETUP + MIDDLE + PUNCHLINE;
}

// Guards the single-line contract: one line, 1-200 characters,
// no line breaks, and no invisible control characters hiding in
// the text that would corrupt the entry file.
function validateEntry(text: string): void {
  const problems: string[] = [];
  const glyphs = Array.from(text);
  if (glyphs.length < 1 || glyphs.length > 200) {
    problems.push(`length ${glyphs.length} is outside 1-200`);
  }
  if (text.trim().length === 0) {
    problems.push("entry is blank");
  }
  if (/[\r\n]/.test(text)) {
    problems.push("entry spans more than one line");
  }
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    problems.push("entry contains control characters");
  }
  if (/  /.test(text)) {
    problems.push("entry contains a double space");
  }
  if (!text.endsWith(".")) {
    problems.push("entry does not end with a full stop");
  }
  if (problems.length > 0) {
    throw new Error(`invalid entry: ${problems.join("; ")}`);
  }
}

// Writes the entry with a raw descriptor so nothing appends a
// trailing newline, then reads the file back and compares it to
// the in-memory string — if the bytes on disk differ, fail loudly
// instead of submitting a corrupted entry.
function persistEntry(text: string, outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  const target = resolve(outDir, "entry.txt");
  const fd = openSync(target, "w");
  try {
    writeSync(fd, text, null, "utf8");
  } finally {
    closeSync(fd);
  }
  const roundTrip = readFileSync(target, "utf8");
  if (roundTrip !== text) {
    throw new Error("entry.txt round-trip mismatch");
  }
}

// The harness points MAKEFUN_OUTPUT_DIR at its output folder;
// fall back to /output so a plain local run behaves the same.
function resolveOutputDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
}

const entry = buildJoke();
validateEntry(entry);
persistEntry(entry, resolveOutputDir());

process.stdout.write(entry + "\n");
