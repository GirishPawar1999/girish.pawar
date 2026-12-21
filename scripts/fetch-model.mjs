// Downloads the on-device model into ./models so the site serves it itself. Run once from the project folder:
//   node scripts/fetch-model.mjs
// Large files are split into 20 MB parts, which GitHub accepts (script.js joins them in the browser).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
const ID = "HuggingFaceTB/SmolLM2-360M-Instruct";           // keep in sync with MODEL in script.js
const FILES = ["config.json", "generation_config.json", "tokenizer.json", "tokenizer_config.json", "special_tokens_map.json", "onnx/model_q4.onnx"];
const PART = 20 * 1024 * 1024;
const out = join(process.argv[2] || "models", ID);
for (const f of FILES) {
  console.log("downloading", f);
  const r = await fetch(`https://huggingface.co/${ID}/resolve/main/${f}`);
  if (!r.ok) throw new Error(`${f}: HTTP ${r.status}`);
  const data = Buffer.from(await r.arrayBuffer()), path = join(out, f);
  await mkdir(dirname(path), { recursive: true });
  if (data.length <= PART) { await writeFile(path, data); continue; }
  const parts = Math.ceil(data.length / PART);
  for (let i = 0; i < parts; i++) await writeFile(`${path}.part${i}`, data.subarray(i * PART, (i + 1) * PART));
  await writeFile(`${path}.parts.json`, JSON.stringify({ size: data.length, parts }));
}
if (!process.argv[2]) await writeFile("config.js", (await readFile("config.js", "utf8")).replace("localModel: false", "localModel: true"));
console.log("done:", out);
