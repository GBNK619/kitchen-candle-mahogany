import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const lines: string[] = [
  "Kitchen Candle: Inspired-by Mahogany Teakwood (original blend from public notes, not the proprietary formula)",
  "One 300 ml jar, about 242 g poured.",
  "Need: 220 g soy wax flakes; 22 g fragrance oil (10% load): 9 g rich mahogany, 7 g black teakwood, 4 g dark oak, 2 g frosted lavender; one CD-12 cotton wick (about 2 g) for a 75 mm jar, glued centred.",
  "1. Weigh everything first. Melt wax in a jug in simmering water, stirring now and then, until clear at 75 C. Never use direct heat.",
  "2. Off the heat at 65 C, stir in all 22 g oil slowly for 2 minutes so it binds instead of pooling. Lavender stays a cool top note over the woods.",
  "3. At 57 C pour slowly down the jar wall, wick held centred by a peg across the rim. Keep a little back to fill any sinkhole after 1 hour.",
  "4. Cool undisturbed 24 hours, lid it, and cure 10 days before first burn so the woods settle.",
  "Burn safely: trim wick to 5 mm before every burn, burn 4 hours maximum on a heatproof surface, and never leave it unattended.",
];

const text: string = lines.join("\n");

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.length > 0) {
    return fromEnv;
  }
  return dirname(fileURLToPath(import.meta.url));
}

function validate(candidate: string): void {
  if (candidate.length < 1 || candidate.length > 1000) {
    throw new Error(`entry length ${candidate.length} outside 1..1000`);
  }
  const requiredNotes = [
    "rich mahogany",
    "black teakwood",
    "dark oak",
    "frosted lavender",
  ];
  for (const note of requiredNotes) {
    if (!candidate.includes(note)) {
      throw new Error(`missing public note: ${note}`);
    }
  }
  const requiredAmounts = ["220 g", "22 g", "9 g", "7 g", "4 g", "2 g", "242 g"];
  for (const amount of requiredAmounts) {
    if (!candidate.includes(amount)) {
      throw new Error(`missing gram amount: ${amount}`);
    }
  }
  if (!candidate.includes("cure 10 days")) {
    throw new Error("missing curing time");
  }
  if (!candidate.includes("Burn safely") || !candidate.includes("never leave it unattended")) {
    throw new Error("missing burn-safety note");
  }
  if (candidate.endsWith("\n")) {
    throw new Error("entry must not end with a trailing newline");
  }
}

function emit(): void {
  validate(text);
  const dir = resolveOutputDir();
  const outPath = join(dir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  const readBack = readFileSync(outPath, "utf8");
  if (readBack !== text) {
    throw new Error("read-back entry.txt is not byte-identical to the recipe text");
  }
  if (readBack.length !== 982) {
    throw new Error(`expected 982 characters, got ${readBack.length}`);
  }
}

emit();
