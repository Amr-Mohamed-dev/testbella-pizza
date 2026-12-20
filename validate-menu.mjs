#!/usr/bin/env node
/**
 * بيتشغل قبل vite build و vite dev.
 * لو src/data/menu.json فيه غلطة، البناء بيقف هنا برسالة واضحة.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateMenu } from "../src/data/validateMenu.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "src/data/menu.json");

let raw;
try {
  raw = fs.readFileSync(file, "utf8");
} catch {
  console.error(`✖ ملقيتش الملف: ${file}`);
  process.exit(1);
}

let menu;
try {
  menu = JSON.parse(raw);
} catch (err) {
  console.error("✖ src/data/menu.json مش JSON صالح — يمكن فيه فاصلة زيادة أو قوس ناقص.");
  console.error(`  ${err.message}`);
  process.exit(1);
}

const problems = validateMenu(menu);

if (problems.length) {
  console.error(`✖ فيه ${problems.length} مشكلة في src/data/menu.json:\n`);
  problems.forEach((p) => console.error(`  • ${p}`));
  console.error("\nصلّح المشاكل دي وأعد المحاولة.");
  process.exit(1);
}

const items = menu.categories.reduce((s, c) => s + c.items.length, 0);
console.log(`✓ menu.json تمام — ${menu.categories.length} قسم، ${items} صنف.`);
