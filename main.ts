// Best Excuse Wins — writes one killer excuse line to $MAKEFUN_OUTPUT_DIR/entry.txt.
// Node 22 runs this TypeScript file as-is (type stripping); no build step, no deps.
import { chmodSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: one sentence, 103 UTF-8 characters, written fresh for this bounty.
const LINE =
  "The deadline and I agreed to see other people, but it keeps texting me at 3am asking where I have been.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

function fail(message: string): never {
  console.error(`gate: ${message}`);
  process.exit(1);
}

// Sealed gate, mirrored locally: UTF-8 text of 1 to 140 characters, not only
// whitespace, exactly one sentence (a single terminal mark, at the end).
const text = LINE;
if (text.trim().length === 0) fail("empty line");
const length = [...text].length;
if (length < 1 || length > 140) fail(`length ${length} outside 1-140`);
const terminals = (text.match(/[.!?]/g) ?? []).length;
if (terminals !== 1 || !/[.!?]$/.test(text)) {
  fail("not exactly one sentence");
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, text, { encoding: "utf8", mode: 0o644 });
chmodSync(OUTPUT_FILE, 0o644);

// Write-back check: what landed on disk must be byte-identical to the line,
// and the file must be world-readable (0644) as the grader expects.
const written = readFileSync(OUTPUT_FILE, "utf8");
if (written !== text) fail("write-back mismatch");
const mode = statSync(OUTPUT_FILE).mode & 0o777;
if (mode !== 0o644) fail(`mode ${mode.toString(8)} is not 644`);
console.log(`wrote ${OUTPUT_FILE} (${length} chars)`);
