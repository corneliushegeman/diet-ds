// Checks an HTML file against RULES.md. Usage: node scripts/lint.mjs file.html [more.html]
// Exit 1 on any error. Rule ids match RULES.md. The checks are in lint-core.mjs.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lintHTML } from "./lint-core.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "dist/diet.css"), "utf8");
let failed = 0;
for (const file of process.argv.slice(2)) {
  const { errors, warnings } = lintHTML(readFileSync(file, "utf8"), css);
  for (const w of warnings) console.log(`${file}:${w.line}  ${w.id}  warning: ${w.msg}`);
  for (const e of errors) console.log(`${file}:${e.line}  ${e.id}  ${e.msg}`);
  if (errors.length) failed++;
  else console.log(`${file}: passes${warnings.length ? ` with ${warnings.length} warnings` : ""}`);
}
process.exit(failed ? 1 : 0);
