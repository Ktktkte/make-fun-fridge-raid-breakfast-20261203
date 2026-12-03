// Fridge Raid Breakfast — v1 entry
// Reads recipe.txt next to this script and writes it byte-identical to
// $MAKEFUN_OUTPUT_DIR/entry.txt. Never writes into its own directory,
// never removes the output directory (it may be a bind mount).

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RECIPE_FILE = "recipe.txt";
const ENTRY_FILE = "entry.txt";
const MIN_CHARS = 1;
const MAX_CHARS = 1000;

function scriptDir(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function loadRecipe(): string {
  const recipePath = join(scriptDir(), RECIPE_FILE);
  return readFileSync(recipePath, "utf8");
}

function outputDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR;
  if (!dir || dir.trim() === "") {
    throw new Error("MAKEFUN_OUTPUT_DIR is not set");
  }
  return resolve(dir);
}

function validateEntry(text: string): void {
  if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} chars, got ${text.length}`,
    );
  }
  if (text.trim() === "") {
    throw new Error("entry must not be only whitespace");
  }
}

function main(): void {
  const recipe = loadRecipe();
  validateEntry(recipe);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, ENTRY_FILE);
  writeFileSync(target, recipe, "utf8");
  console.log(`Wrote ${target} (${recipe.length} chars)`);
}

main();
