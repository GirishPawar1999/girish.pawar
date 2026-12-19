// Downloads the on-device model next to the site so it is served from your own domain.
// Usage: node scripts/fetch-model.mjs [outDir]   (default: ./models)
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
const ID = "onnx-community/SmolLM2-360M-Instruct";           // keep in sync with MODEL in script.js
const KEEP = f => /\.(json|txt)$/.test(f) && !f.includes("/") || f === "onnx/model_q4.onnx";
const out = join(process.argv[2] || "models", ID);
const info = await (await fetch(`https://huggingface.co/api/models/${ID}`)).json();
for (const { rfilename: f } of info.siblings.filter(s => KEEP(s.rfilename))) {
  const r = await fetch(`https://huggingface.co/${ID}/resolve/main/${f}`);
  if (!r.ok) throw new Error(`${f}: ${r.status}`);
  await mkdir(dirname(join(out, f)), { recursive: true });
  await writeFile(join(out, f), Buffer.from(await r.arrayBuffer()));
  console.log("saved", f);
}
