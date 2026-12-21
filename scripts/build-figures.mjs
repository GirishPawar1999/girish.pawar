// Joins figures/*.js into figures.bundle.js. Run after editing a figure: node scripts/build-figures.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const names = readdirSync("figures").filter(f => f.endsWith(".js") && f !== "_site.js").sort();
const read = f => readFileSync(`figures/${f}`, "utf8").trim();
writeFileSync("figures.bundle.js", [read("_site.js"), ...names.map(f => `/* ${f} */\n{\n${read(f)}\n}`)].join("\n\n") + "\n");
