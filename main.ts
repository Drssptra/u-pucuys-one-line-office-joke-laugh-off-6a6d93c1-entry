// One-Line Office Joke Laugh-Off — u-pucuy entry.
//
// The entry below is a fresh, original joke: HR calls a performance
// review "a work in progress", so the employee files the review
// itself under completed tasks. It is assembled from three short
// fragments so the wording stays readable in the source while the
// emitted line is one fixed, deterministic string, identical on
// every run.

import { closeSync, mkdirSync, openSync, writeSync } from "node:fs";
import { resolve } from "node:path";

const FRAGMENTS: readonly string[] = [
  "HR said my performance review was ",
  "'a work in progress,' so I filed it under my completed tasks ",
  "and asked for a raise — it finished itself.",
];

function assemble(fragments: readonly string[]): string {
  return fragments.reduce((acc, part) => acc + part, "");
}

function checkEntry(text: string): void {
  const chars = Array.from(text);
  const problems: string[] = [];
  if (chars.length < 1 || chars.length > 200) {
    problems.push(`length ${chars.length} is outside 1-200`);
  }
  if (text.trim().length === 0) {
    problems.push("entry is blank");
  }
  if (/[\r\n]/.test(text)) {
    problems.push("entry spans more than one line");
  }
  if (problems.length > 0) {
    throw new Error(`invalid entry: ${problems.join("; ")}`);
  }
}

const entry = assemble(FRAGMENTS);
checkEntry(entry);

const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
mkdirSync(outDir, { recursive: true });

const fd = openSync(resolve(outDir, "entry.txt"), "w");
try {
  // A raw descriptor write: entry.txt gets exactly the entry bytes,
  // with no trailing newline added by any helper.
  writeSync(fd, entry, null, "utf8");
} finally {
  closeSync(fd);
}

process.stdout.write(entry + "\n");
