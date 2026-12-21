(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const ic = n => `<svg class="i" aria-hidden="true"><use href="#${n}"/></svg>`;
const GH = "https://github.com/GirishPawar1999";
let stopFlag = false;
const sleep = ms => new Promise(r => setTimeout(r, RM || stopFlag ? 0 : ms));

/* ---------- Content (one source for chat answers and the About page) ---------- */
const KB = [
{ id: "about", t: "About", s: "about", a: "bio", k: "about who girish intro background engineer summary",
  x: "I’m Girish Pawar, a software engineer with 3+ years building backend, cloud-native and applied-ML systems in production. I’m completing an M.S. in AI/ML at the University of Adelaide, focused on LLMs and edge AI." },
{ id: "nexus", t: "NEXUS multi-agent RAG platform", s: "about", a: "nexus", k: "nexus rag agent capstone oconnor hvac retrieval docling aws security essential eight",
  m: { r: "Development Lead · Oconnor Services", d: "Feb – Jul 2026", g: "Node.js, Python, React, PostgreSQL, Docker, Kubernetes, Kafka, AWS EC2", u: GH },
  x: "A 4-agent RAG platform (indexing, retrieval and analysis, technician query, audit logging) for an enterprise HVAC client, built as my capstone. I led a 5-person Agile team. A 6-stage pipeline using Docling lifted retrieval accuracy to 95%, with a 4.2 s average query on AWS EC2 behind NGINX. It passed 8/8 Essential Eight Level 2 controls." },
{ id: "gmail", t: "GM-AI-L Manager", s: "about", a: "gmail", k: "gmail gm-ai-l email client electron offline privacy summarization reply huggingface",
  m: { r: "Personal project", d: "Aug – Nov 2025", g: "Electron, Node.js, Gmail API, HuggingFace Transformers", u: GH + "/GM-AI-L-manager" },
  x: "An offline, privacy-first Electron email client on the Gmail API with 12 local AI features, including bulk summarisation and smart replies. Local caching cut inference latency 65%, to under 1.5 s per email." },
{ id: "genie", t: "Production Genie", s: "about", a: "genie", k: "production genie manufacturing analytics tableau power bi qlik plants llm gemini kvar oee",
  m: { r: "Software Engineer · KVAR Technologies", d: "2021 – 2025", g: "Node.js, PostgreSQL, Power BI, Tableau, Qlik Sense, Gemini API" },
  x: "A multi-tenant manufacturing analytics platform that tracks OEE from company down to operator, on PostgreSQL, integrated with Tableau, Power BI and Qlik Sense, plus an LLM report generator. It raised operational transparency 70% and cut downtime 30% across 23 plants." },
{ id: "vision", t: "Computer vision on Jetson Orin", s: "about", a: "vision", k: "computer vision jetson orin yolo mobilenet opencv tensorflow cuda edge inspection bag bottle counting",
  m: { r: "Enterprise clients · KVAR Technologies", d: "2021 – 2025", g: "Python, OpenCV, TensorFlow, CUDA, Jetson Orin" },
  x: "Two production vision pipelines on Jetson Orin: a bag counter for Gujarat Fertilizers on MobileNet SSD v2 at 98.9% accuracy, and a bottle classifier on a custom-trained YOLOv3 at 99.3%, cutting manual inspection effort 60%." },
{ id: "tickets", t: "Ticket management platform", s: "about", a: "tickets", k: "ticket management kubernetes docker kafka ci cd devops",
  m: { r: "Enterprise platform · KVAR Technologies", d: "2021 – 2025", g: "Node.js, Express, Docker, Kubernetes, Kafka, AWS, PostgreSQL" },
  x: "A Dockerised, Kubernetes-orchestrated Node.js platform with Kafka event streaming and zero-downtime CI/CD, cutting issue-resolution time 55% across 800+ tickets a fortnight." },
{ id: "ags", t: "AGS CLOUD emissions platform", s: "about", a: "ags", k: "ags cloud carbon emissions iot freelance mongodb node ejs monitoring devices",
  m: { r: "Freelance · AGS Carbon", d: "Jan 2023 – May 2024", g: "Node.js, EJS, MongoDB, IoT" },
  x: "A cloud-native analytics platform that processes real-time data from 9,950+ IoT devices, with a computation engine for mean, standard deviation and raw-data statistics on CFL vs LED emission datasets. Automating collection cut manual reporting 90% and enabled monthly carbon-reduction reports to regulators." },
{ id: "kvar", t: "Experience at KVAR Technologies", s: "about", a: "path", k: "kvar technologies experience job work career lead r&d iot dristikone meghdoot tata adani birla",
  x: "From June 2021 to January 2025 I was Lead R&D Engineer at KVAR Technologies, leading IoT, software and AI/ML. I shipped IoT systems for clients such as TATA, Nevco, Adani, Yokohama and BIRLA that cut manual intervention 60%. Highlights include Production Genie, Dristikone and Meghdoot." },
{ id: "education", t: "Education", s: "about", a: "path", k: "education study university adelaide vesit degree masters school college cgpa",
  x: "B.Tech in Electronics Engineering at VESIT, 2017 – 2021 (CGPA 7.90/10), with the Best Project Award 2021, where I was also Deputy Cultural Secretary and class representative. Since 2025 I’ve been studying a Master’s in AI & ML at the University of Adelaide." },
{ id: "skills", t: "Skills", s: "about", a: "stack", k: "skills tech stack languages python javascript c++ react node aws docker sql tools",
  x: "Python, JavaScript, C++ and Embedded C, SQL; React and Node.js; AWS, Docker, Kubernetes, Kafka, PostgreSQL and MongoDB; LLMs, RAG, HuggingFace, TensorFlow, OpenCV, Pandas and NumPy." },
{ id: "certifications", t: "Certifications", s: "about", a: "certs", k: "certifications certificate aws cloud practitioner google cloud gcp udemy license nvidia stanford",
  x: "AWS Cloud Practitioner Essentials (Udemy, 2026), with the official exam next, and a Google Cloud Developer professional certification. Also NVIDIA’s Video AI at the Edge on Jetson Nano, Google’s Introduction to Generative AI and Stanford’s Supervised Machine Learning." },
{ id: "contact", t: "Contact", s: "contact", a: "", k: "contact email phone reach hire collaborate message touch",
  x: "Email me at <a href=\"mailto:girishpawar.connect@gmail.com\">girishpawar.connect@gmail.com</a> or call 0406 825 150. You can also use the <a href=\"#/contact\">contact form</a>." },
{ id: "resume", t: "Resume", s: "about", a: "bio", k: "resume cv download pdf",
  x: "My resume is a PDF you can <a href=\"asset/resume.pdf\" download>download here</a>." }
];
const SK = [["Languages", "Python, JavaScript, C++, Embedded C, SQL"], ["Web", "React, Node.js, Express, HTML, CSS"],
["Cloud and data", "AWS, Docker, Kubernetes, Kafka, PostgreSQL, MongoDB"], ["AI and analytics", "LLMs, RAG, HuggingFace, TensorFlow, OpenCV, CUDA, Pandas, NumPy"],
["Tools", "Git, Jira, Power BI, Tableau, Qlik Sense, MATLAB"]];
const PATH = [
{ d: "Feb 2025 – now", t: "University of Adelaide", r: "Master of Artificial Intelligence and Machine Learning", x: "Coursework and research on LLMs and edge AI. Capstone: NEXUS, a multi-agent RAG platform built for Oconnor Services.", h: ["Led a 5-person Agile team as Development Lead", "95% retrieval accuracy and 8/8 Essential Eight Level 2 controls"] },
{ d: "Jan 2023 – May 2024", t: "AGS Carbon", r: "Freelance software engineer", x: "Built AGS CLOUD, a cloud-native emissions-monitoring platform.", h: ["Processes data from 9,950+ IoT devices in real time", "Cut manual reporting by 90%"] },
{ d: "Jun 2021 – Jan 2025", t: "KVAR Technologies, Mumbai", r: "Lead Research & Development Engineer", x: "IoT systems, custom software and computer vision for industrial clients including TATA, Nevco, Adani, Yokohama and BIRLA.", h: ["IoT automation cut manual intervention by 60%", "Production Genie: 70% more operational transparency, 30% less downtime", "Ticket platform: issues resolved 55% faster", "Infrastructure audit: estimated ₹12L annual saving per IoT device"] },
{ d: "Aug 2017 – Jul 2021", t: "VESIT, Mumbai", r: "B.Tech in Electronics Engineering", x: "CGPA 7.90/10. Deputy Cultural Secretary and class representative.", h: ["Best Project Award 2021 for a MATLAB digital image correlation system"] }];
const CE = [["AWS Cloud Practitioner Essentials", "Udemy, 2026. Working toward the official exam.", "https://www.udemy.com/certificate/UC-fa152561-2a4b-4eb1-a09a-69a047ef8536/"],
["Google Cloud Developer", "GCP professional certification.", "https://www.linkedin.com/in/girish-pawar-1026a9129/details/certifications/"],
["Building Video AI Applications at the Edge on Jetson Nano", "NVIDIA."], ["Introduction to Generative AI", "Google."],
["Supervised Machine Learning: Regression and Classification", "Stanford."], ["Introduction to Python", "Microsoft."], ["Qlik Sense dashboard development", "Professional qualification."]];
const STATS = [[3, "+", "years shipping production software"], [23, "", "plants on one analytics platform"], [95, "%", "retrieval accuracy on NEXUS"], [99.3, "%", "accuracy on edge vision in production"]];
const DO = [["Backend systems", "Node.js and Python services, Kafka event streams and PostgreSQL.", "log"], ["Cloud-native delivery", "Docker, Kubernetes and AWS with zero-downtime CI/CD.", "rollout"], ["Applied ML", "RAG pipelines and LLM features that run in production.", "retrieve"], ["Edge AI", "Vision models on Jetson Orin at 98.9% to 99.3% accuracy.", "detect"]];
/* Which Hairline figure (figures/*.js) each project shows. */
const FIG = { nexus: "agents", gmail: "inbox", genie: "plants", vision: "inspect", tickets: "board", ags: "sensors" };
const figure = n => `<div class="figwrap"><div class="fig" data-fig="${n}"></div><span class="read" aria-live="off"></span></div>`;
const TL = { nexus: "Four agents that answer technician questions from company documents", gmail: "An email client with local AI and no cloud", genie: "One analytics platform across 23 plants", vision: "Production vision pipelines on a Jetson Orin", tickets: "Event-driven ticketing with zero-downtime deploys", ags: "Emissions monitoring for nearly ten thousand devices" };
const PAGES = [["chat", "Chat", "ch"], ["about", "About", "us"], ["contact", "Contact", "ml"]];

/* Suggestions on the terminal. The last two are tool-routed (live data), so their answers never rely on a model guess. */
const SUGG = [
  { q: "About Girish", d: "background, focus and where I’m based", ids: ["about", "kvar"] },
  { q: "Tech stack of Girish", d: "languages, cloud, data and AI tooling", stack: true },
  { q: "Latest tech news", d: "live front page of Hacker News", tool: ["news", "news.ycombinator.com"] },
  { q: "What’s the weather in Adelaide right now?", d: "live forecast from Open-Meteo", tool: ["weather", "Adelaide"] }
];

/* ---------- About page ---------- */
const chips = g => g.split(", ").map(x => `<span>${x}</span>`).join("");
const dec = n => String(n).includes(".") ? 1 : 0;
$("#stats").innerHTML = STATS.map((s, i) => `<div data-r style="--d:${i * .07}s"><b><em data-to="${s[0]}" data-dec="${dec(s[0])}">0</em><i>${s[1]}</i></b><span>${s[2]}</span></div>`).join("");
$("#bio").innerHTML = `<p>${KB[0].x}</p><p>${KB.find(c => c.id === "kvar").x}</p><p>Away from work I like turning a research idea into something a person can actually use, which is why most of what I build ships with a working interface.</p>`;
$("#facts").innerHTML = [["Based in", "Adelaide, South Australia"], ["Studying", "M.S. AI & ML, University of Adelaide"], ["Background", "Electronics engineering, Mumbai"], ["Focus", "LLMs, RAG and edge AI"]].map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join("");
$("#doing").innerHTML = DO.map((d, i) => `<div class="tile" data-spot data-r style="--d:${i * .06}s">${figure(d[2])}<h3>${d[0]}</h3><p>${d[1]}</p></div>`).join("");
const ALL = SK.flatMap(s => s[1].split(", "));
const DEV = { Python:"python", JavaScript:"javascript", "C++":"cplusplus", "Embedded C":"c", SQL:"azuresqldatabase", React:"react", "Node.js":"nodejs", Express:"express", HTML:"html5", CSS:"css3", AWS:"amazonwebservices", Docker:"docker", Kubernetes:"kubernetes", Kafka:"apachekafka", PostgreSQL:"postgresql", MongoDB:"mongodb", LLMs:"tensorflow", RAG:"pytorch", HuggingFace:"huggingface", TensorFlow:"tensorflow", OpenCV:"opencv", CUDA:"nvidia", Pandas:"pandas", NumPy:"numpy", Git:"git", Jira:"jira", "Power BI":"powerbi", Tableau:"tableau", "Qlik Sense":"qlik" };
const tech = x => DEV[x] ? `<i class="devicon-${DEV[x]}-plain colored" aria-hidden="true"></i>` : `<span class="techfallback" aria-hidden="true">${x.slice(0,1)}</span>`;
const half = Math.ceil(ALL.length / 2), mqr = (a, c) => `<div class="rw ${c}" aria-hidden="${c ? "true" : "false"}">${[...a, ...a].map(x => `<span>${tech(x)}${x}</span>`).join("")}</div>`;
$("#mq").innerHTML = mqr(ALL.slice(0, half), "") + mqr(ALL.slice(half), "rev");
$("#stack").innerHTML = SK.map(e => `<div><h3>${e[0]}</h3><p>${e[1]}</p></div>`).join("");
$("#worklist").innerHTML = KB.filter(c => c.m).map((c, i) => `<article class="proj" id="p-${c.id}" style="--i:${i}"><div class="pa">${figure(FIG[c.id])}</div><div class="pc" data-spot><p class="pm"><b>${c.m.r}</b><span>${c.m.d}</span></p><h3>${c.t}</h3><p class="tl">${TL[c.id]}</p><p>${c.x}</p><p class="tags">${chips(c.m.g)}</p><p class="lk">${c.m.u ? `<a href="${c.m.u}" target="_blank" rel="noopener">Repository ${ic("ex")}</a>` : ""}<button type="button" class="askb" data-q="Tell me about ${c.t}">Ask about this ${ic("ch")}</button></p></div></article>`).join("");
$("#exp").innerHTML = PATH.map(e => `<div class="te" data-r><p class="d">${e.d}</p><h3>${e.t}</h3><p class="ro">${e.r}</p><p class="x">${e.x}</p><ul>${e.h.map(h => `<li>${h}</li>`).join("")}</ul></div>`).join("");
$("#certs").innerHTML = CE.map(e => `<div class="cr"><h3>${e[0]}</h3><p>${e[1]}</p>${e[2] ? `<a href="${e[2]}" target="_blank" rel="noopener">Show credential ${ic("ex")}</a>` : ""}</div>`).join("");
mountFigures();
$("#cart").innerHTML = ISO.scene("mail", "Isometric mailbox with a letter on its way");
$("#copyem").addEventListener("click", () => navigator.clipboard.writeText("girishpawar.connect@gmail.com").then(() => GP.toast("Email copied")).catch(() => {}));

/* ---------- Routing (hash pages; #/about/<section> scrolls to a section or project) ---------- */
function target(sec) { return document.getElementById("p-" + sec) || document.getElementById("a-" + sec); }
let lastPage = "";
function route() {
  const m = location.hash.match(/^#\/(\w+)(?:\/([\w-]+))?/);
  let p = m && m[1], sec = m && m[2];
  if (p === "projects") { p = "about"; sec = sec || "work"; }
  if (!PAGES.some(x => x[0] === p)) p = "chat";
  PAGES.forEach(x => { $("#v-" + x[0]).hidden = x[0] !== p; });
  document.body.dataset.v = p;
  if (p !== lastPage) scrollTo(0, 0);
  lastPage = p;
  dispatchEvent(new Event("gp:route"));
  document.title = (p === "chat" ? "" : PAGES.find(x => x[0] === p)[1] + " — ") + "Girish Pawar";
  applyTheme(root.dataset.theme);
  if (sec) setTimeout(() => { const e = target(sec); e && e.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); }, 160);
}

/* ---------- Theme ---------- */
const root = document.documentElement, tmeta = $("meta[name=theme-color]");
function applyTheme(t) { root.dataset.theme = t; const chat = document.body.dataset.v === "chat";
  tmeta.content = chat ? (t === "dark" ? "#121212" : "#fcfcfb") : (t === "dark" ? "#0b0b0e" : "#f6f6f8");
  $$(".theme-btn").forEach(b => b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode")); }
function toggleTheme() { const t = root.dataset.theme === "dark" ? "light" : "dark"; root.classList.add("tt"); applyTheme(t); setTimeout(() => root.classList.remove("tt"), 350);
  try { localStorage.setItem("theme", t); } catch (e) {} }
document.addEventListener("click", e => { if (e.target.closest(".theme-btn")) toggleTheme(); });

/* ---------- Retrieval over the content above ---------- */
const STOP = new Set("a an the of to in on for and or is are was be do does did you your me my i what how who which about tell with can any at it have where".split(" "));
const SYN = { cv: "resume", job: "experience kvar", hire: "contact", reach: "contact", study: "education adelaide vesit", degree: "education", stack: "skill", tech: "skill", built: "project", build: "project", rag: "nexus", llm: "nexus gmail", phone: "contact", ai: "nexus gmail adelaide" };
const tok = s => { const o = []; (s.toLowerCase().match(/[a-z0-9+#]+/g) || []).forEach(w => { if (STOP.has(w)) return; if (w.length > 3 && w.endsWith("s")) w = w.slice(0, -1); o.push(w); if (SYN[w]) o.push(...SYN[w].split(" ")); }); return o; };
KB.forEach(c => { c.K = new Set(tok(c.k + " " + c.t)); c.X = new Set(tok(c.x.replace(/<[^>]+>/g, ""))); });
function find(t) {
  const w = tok(t);
  const r = KB.map(c => ({ c, s: w.reduce((a, x) => a + (c.K.has(x) ? 3 : c.X.has(x) ? 1 : 0), 0) })).filter(x => x.s >= 2).sort((a, b) => b.s - a.s).slice(0, 3);
  const personal = /\b(you|your|girish|his|resume|cv|contact|hire)\b|^tell me about/.test(t);
  const short = t.split(/\s+/).length <= 2;
  return { r, hit: r.length > 0 && ((personal && r[0].s >= 2) || (short && r[0].s >= 3)) };
}
function canned(t) {
  if (/^(hi|hello|hey|yo)\b/.test(t)) return "<p>Hi, I’m Girish’s portfolio assistant. Ask about his projects, experience or skills, or ask me anything else.</p>";
  if (/thank/.test(t)) return "<p>Any time. Ask another whenever you like.</p>";
  if (/^(bye|goodbye)/.test(t)) return "<p>Goodbye, and thanks for stopping by.</p>";
  return "";
}

/* ---------- Isometric diagram (used inside the NEXUS answer) ---------- */
const cube = (x, y, hl) => `<path class="fl" d="M${x - 36} ${y}L${x} ${y + 18}V${y + 34}L${x - 36} ${y + 16}Z"/><path class="fr" d="M${x} ${y + 18}L${x + 36} ${y}V${y + 16}L${x} ${y + 34}Z"/><path class="fc${hl ? " hl" : ""}" d="M${x} ${y - 18}L${x + 36} ${y}L${x} ${y + 18}L${x - 36} ${y}Z"/>`;
const DIA = `<div class="dia"><small>Agent architecture</small><svg viewBox="0 0 360 192" width="360" role="img" aria-label="Isometric diagram: the indexing agent feeds retrieval and technician query, which both write to the audit log"><path d="M180 34L84 82L180 130M180 34L276 82L180 130" fill="none" stroke="var(--mute)" stroke-width=".75" stroke-dasharray="3 3"/>${cube(180, 34)}${cube(84, 82, 1)}${cube(276, 82)}${cube(180, 130)}<g text-anchor="middle"><text x="180" y="10">Indexing</text><text x="84" y="134">Retrieval</text><text x="276" y="134">Technician query</text><text x="180" y="184">Audit log</text></g></svg></div>`;

/* ---------- Chat: Claude Code style transcript ---------- */
const thread = $("#thread"), q = $("#q"), goBtn = $("#go"), sug = $("#sug"), hero = $("#hero");
let busy = false, run = 0, hist = [], stopper = null, askRes = null, asked = new Set();
const MK = { tool: "●", ans: "●", res: "⎿", sp: "✻" };
const GLY = ["·", "✢", "✳", "✶", "✻", "✽", "✻", "✶", "✳", "✢"];
const L = (b, cls, html) => { const d = document.createElement("div"); d.className = "ln " + cls; d.innerHTML = `<i>${MK[cls]}</i><div class="tx">${html}</div>`; b.appendChild(d); d.scrollIntoView({ block: "nearest" }); return d; };
const spin = (b, txt) => {
  const d = L(b, "sp", `${txt} <span class="dim">(<span class="s">0</span>s · esc to interrupt)</span>`), g = d.firstChild, t0 = Date.now(); let k = 0;
  const iv = setInterval(() => { g.textContent = GLY[++k % GLY.length]; d.querySelector(".s").textContent = Math.floor((Date.now() - t0) / 1000); }, 130);
  return () => { clearInterval(iv); d.remove(); };
};
const CPY = `<button type="button" class="cpy" aria-label="Copy answer">${ic("cp")}</button>`;
const bindCopy = (line, get) => { const c = line.querySelector(".cpy"); c.onclick = () => navigator.clipboard.writeText(get()).then(() => { c.innerHTML = ic("ck"); setTimeout(() => c.innerHTML = ic("cp"), 1200); }).catch(() => {}); };
const setSug = () => {
  let list = SUGG.filter(s => !asked.has(s.q)); if (!list.length) list = SUGG;
  sug.innerHTML = list.map(s => `<button type="button" role="listitem" data-q="${esc(s.q)}"><span class="sn"><span class="cc">❯</span> ${esc(s.q)}</span><span class="sd">${s.d}</span></button>`).join("");
};
const setBusy = v => { busy = v; goBtn.innerHTML = ic(v ? "sq" : "sd"); goBtn.setAttribute("aria-label", v ? "Stop" : "Send"); goBtn.disabled = !v && !q.value.trim(); };
const stop = () => { stopFlag = true; if (stopper) stopper.interrupt(); if (askRes) askRes(false); };
const fit = () => { q.style.height = "auto"; q.style.height = Math.min(q.scrollHeight, 160) + "px"; };
const anchor = c => c.s === "contact" ? "#/contact" : `#/about/${c.m ? c.id : c.a}`;

async function kb(b, text, r, extra) {
  L(b, "tool", `<b>Search</b><span class="a">(portfolio, “${esc(text)}”)</span>`);
  const done = spin(b, "Searching portfolio…"); await sleep(700); done();
  L(b, "res", `Found ${r.length} ${r.length === 1 ? "passage" : "passages"} in ${KB.length}`); await sleep(200);
  for (const x of r.slice(0, 2)) { L(b, "tool", `<b>Read</b><span class="a">(${x.c.id}.md)</span>`); L(b, "res", `Read ${x.c.x.replace(/<[^>]+>/g, "").split(/\s+/).length} words`); await sleep(220); }
  let h = extra || `<p>${r[0].c.x}</p>`;
  if (!extra) { if (r[1] && r[1].s >= r[0].s * .6) h += `<p>${r[1].c.x}</p>`; if (r[0].c.id === "nexus") h += DIA; }
  const a = L(b, "ans", h);
  const s = L(b, "res", `Sources ${r.map(x => `<a class="src" href="${anchor(x.c)}">${x.c.id}.md</a>`).join("")}${CPY}`);
  bindCopy(s, () => a.querySelector(".tx").innerText);
}
const stackHtml = () => `<p>Here’s what I work with day to day:</p><ul>${SK.map(s => `<li><b>${s[0]}</b> <span class="m">·</span> ${s[1]}</li>`).join("")}</ul>`;

/* On-device model. Starts loading in the background. The library is served from ./vendor and the model from ./models
   (run scripts/fetch-model.mjs once, see README). Without ./models it falls back to the Hugging Face Hub. */
const MODEL = "HuggingFaceTB/SmolLM2-360M-Instruct", MNAME = "SmolLM2-360M";
const SYS = "You are a concise, friendly assistant inside Girish Pawar’s portfolio website. Answer in under 120 words. If context is provided, answer from it. If asked about Girish, say you only know what is written on this site.";
const M = { state: "idle", pct: 0, dev: "" };
const setM = (st, p) => { M.state = st; if (p != null) M.pct = p; paintModel(); dispatchEvent(new Event("gp:model")); };
function paintModel() {
  const ms = $("#ms"); if (!ms) return;
  ms.innerHTML = M.state === "ready" ? `<span class="ok">●</span> ${MNAME} ready · ${M.dev}` : M.state === "loading" ? `<span class="ld">✻</span> downloading ${MNAME} ${Math.round(M.pct * 100)}%${M.mb ? " · " + M.mb : ""}`
    : M.state === "skipped" ? `○ on-device model off (data saver)` : M.state === "error" ? `○ model unavailable` : "";
}
let TF, gen, loading;
/* Git hosts reject very large files, so the weights are stored in parts. This cache joins them back into one file. */
const partsCache = dir => {
  const store = () => typeof caches === "undefined" ? Promise.resolve(null) : caches.open("transformers-cache").catch(() => null);
  const part = async url => {
    const c = await store(), hit = c && await c.match(url); if (hit) return new Uint8Array(await hit.arrayBuffer());
    const r = await fetch(url); if (!r.ok) throw new Error(`Missing model part ${url} (${r.status})`);
    if (c) await c.put(url, r.clone()).catch(() => {});
    return new Uint8Array(await r.arrayBuffer());
  };
  return {
    async match(key) {
      const url = String(key);
      if (url.startsWith(dir) && url.endsWith(".onnx")) {
        const r = await fetch(url + ".parts.json", { cache: "no-cache" });
        if (r.ok) {
          const { size, parts } = await r.json(); let i = 0;
          const body = new ReadableStream({ async pull(s) { if (i === parts) return s.close(); s.enqueue(await part(`${url}.part${i++}`)); } });
          return new Response(body, { headers: { "content-length": String(size) } });
        }
      }
      return (await store())?.match(key);
    },
    async put(key, res) { await (await store())?.put(key, res); }
  };
};
function loadModel() {
  if (gen) return Promise.resolve(gen);
  return loading = loading || (async () => {
    setM("loading", 0);
    try {
      TF = TF || await import(new URL("vendor/transformers/transformers.min.js", location.href).href);
      TF.env.backends.onnx.wasm.wasmPaths = new URL("vendor/transformers/", location.href).href;
      const dir = new URL("models/", location.href).href;
      const local = !!window.GP_CONFIG?.localModel;   // probing for the folder would log a 404
      TF.env.backends.onnx.logLevel = "error";
      TF.env.localModelPath = dir;
      TF.env.allowLocalModels = local;
      TF.env.allowRemoteModels = !local;
      TF.env.useCustomCache = local;
      TF.env.customCache = local ? partsCache(dir) : null;
      const f = {}, cb = p => { if (p.status === "progress" && p.total) { f[p.file] = [p.loaded, p.total]; let l = 0, t = 0; for (const v of Object.values(f)) { l += v[0]; t += v[1]; } M.mb = Math.round(l / 1e6) + " of " + Math.round(t / 1e6) + " MB"; setM("loading", l / t); } };
      // Ask for a GPU adapter first: a failed WebGPU start also breaks the CPU fallback that follows it.
      const adapter = await navigator.gpu?.requestAdapter().catch(() => null);
      for (const device of adapter ? ["webgpu", "wasm"] : ["wasm"]) {
        try { gen = await TF.pipeline("text-generation", MODEL, { device, dtype: "q4", progress_callback: cb, session_options: { logSeverityLevel: 3 } }); M.dev = device === "webgpu" ? "WebGPU" : "CPU"; setM("ready", 1); return gen; }
        catch (e) { console.warn("Model load failed on", device, e); }
      }
      throw new Error("model load failed");
    } catch (e) { console.error(e); loading = null; setM("error"); throw e; }
  })();
}
{ const nc = navigator.connection || {}, lite = nc.saveData || /2g|3g/.test(nc.effectiveType || "") || navigator.deviceMemory < 4 || /[?&]nomodel/.test(location.search);
  if (lite) setM("skipped"); else loadModel().catch(() => {}); }

async function llm(b, text, me, ctx) {
  L(b, "tool", `<b>Run</b><span class="a">(${MNAME}, on-device${ctx ? ", with web context" : ""})</span>`);
  if (!gen) {
    const pr = L(b, "res", "Loading model…"), tx = pr.querySelector(".tx"), on = () => { tx.textContent = M.state === "loading" ? `Downloading model… ${Math.round(M.pct * 100)}%` : "Loading model…"; };
    addEventListener("gp:model", on); on();
    try { await loadModel(); } catch (e) { tx.textContent = "Couldn’t load the model. It needs a recent browser and a stable connection. Profile questions and web tools still work."; return; } finally { removeEventListener("gp:model", on); }
    tx.textContent = `Model ready (${M.dev})`;
  }
  if (me !== run) return;
  const a = L(b, "ans", ""), tx = a.querySelector(".tx"); tx.style.whiteSpace = "pre-wrap"; tx.classList.add("cur");
  let out = ""; stopper = new TF.InterruptableStoppingCriteria();
  const st = new TF.TextStreamer(gen.tokenizer, { skip_prompt: true, skip_special_tokens: true, callback_function: t => { out += t; tx.textContent = out; a.scrollIntoView({ block: "nearest" }); } });
  try { await gen([{ role: "system", content: SYS + (ctx ? "\n\nContext:\n" + ctx : "") }, ...hist.slice(-6), { role: "user", content: text }], { max_new_tokens: 256, do_sample: false, repetition_penalty: 1.1, streamer: st, stopping_criteria: stopper }); }
  catch (e) { console.error(e); out = out || "The model hit an error. Try a shorter question."; }
  stopper = null; tx.classList.remove("cur"); out = out.trim() || "(No answer)"; tx.textContent = out;
  hist.push({ role: "user", content: text }, { role: "assistant", content: out });
  const n = L(b, "res", `Generated on your device with ${MNAME}. Small models can be wrong.${CPY}`);
  bindCopy(n, () => out);
}
async function runTool(b, name, arg) {
  const T = TOOLS[name], t0 = Date.now();
  L(b, "tool", `<b>${T.label}</b><span class="a">(${esc(arg || "live")})</span>`);
  const done = spin(b, T.busy); let r = null;
  try { const [x] = await Promise.all([T.run(arg), sleep(650)]); r = x; } catch (e) { console.warn(name, e); }
  done(); L(b, "res", r ? `${r.res} · ${((Date.now() - t0) / 1000).toFixed(1)}s` : T.miss); return r;
}
const source = (b, r) => { if (r.site) L(b, "res", `Source <a class="src" href="${r.url}" target="_blank" rel="noopener">${r.site}</a>`); };
async function viaTool(b, tm) { const r = await runTool(b, tm[0], tm[1]); if (r) { L(b, "ans", r.html); source(b, r); } }
async function general(b, text, me) {
  const r = await runTool(b, "web", text);
  if (r) { L(b, "ans", r.html); source(b, r); return; }   // show what the search found; a 360M model rewriting it can invent facts
  if (gen || M.state === "loading") return llm(b, text, me);
  L(b, "ans", "<p>That isn’t on my site and the web search found nothing. I can still try with a small language model that runs entirely in your browser. Nothing you type leaves your device.</p>");
  const act = document.createElement("div"); act.className = "act";
  act.innerHTML = '<p class="q">Download the on-device model (a few hundred MB, cached afterwards)?</p><button type="button" data-y><span class="cc">❯</span> 1. Yes, download and answer</button><button type="button" data-n>&nbsp; 2. No, skip</button>'; b.appendChild(act); act.scrollIntoView({ block: "nearest" });
  const ok = await new Promise(res => { askRes = res; act.onclick = e => { const y = e.target.closest("[data-y]"), n = e.target.closest("[data-n]"); if (y || n) res(!!y); }; });
  askRes = null; act.remove();
  if (me !== run) return;
  if (ok) await llm(b, text, me); else L(b, "res", "Skipped. Profile questions still work.");
}
async function ask(text) {
  text = text.trim(); if (!text || busy) return;
  stopFlag = false; const me = run; setBusy(true); hero.hidden = true; sug.innerHTML = ""; q.value = ""; fit(); asked.add(text);
  const u = document.createElement("div"); u.className = "msg u"; u.innerHTML = "<i>&gt;</i><span></span>"; u.lastChild.textContent = text; thread.appendChild(u); u.scrollIntoView({ block: "nearest" });
  const b = document.createElement("div"); b.className = "msg b"; thread.appendChild(b);
  try {
    const t = text.toLowerCase().trim(), c = canned(t), sg = SUGG.find(s => s.q.toLowerCase() === t);
    if (c) { await sleep(300); L(b, "ans", c); }
    else if (sg && sg.ids) await kb(b, text, sg.ids.map(id => ({ c: KB.find(k => k.id === id), s: 9 })), sg.ids.map(id => `<p>${KB.find(k => k.id === id).x}</p>`).join(""));
    else if (sg && sg.stack) await kb(b, text, [{ c: KB.find(k => k.id === "skills"), s: 9 }], stackHtml());
    else if (sg && sg.tool) await viaTool(b, sg.tool);
    else { const web = /^(search|google|look up|lookup)\b/.test(t) || (/^(what (is|are)|who (is|are|was)|explain|define)\b/.test(t) && !/\b(you|your|girish|his|nexus|genie|gm-ai-l|kvar|ags)\b/.test(t));
      const f = web ? { hit: false } : find(t), tm = f.hit ? null : TOOLS.match(t); if (f.hit) await kb(b, text, f.r); else if (tm) await viaTool(b, tm); else await general(b, text, me); }
  } catch (e) { console.error(e); L(b, "res", "Something went wrong. Please try again."); }
  if (me !== run) return;
  setBusy(false); setSug(); q.focus({ preventScroll: true });
}
function newChat() {
  run++; stop(); hist = []; asked = new Set(); thread.innerHTML = ""; hero.hidden = false; setBusy(false); q.value = ""; fit(); setSug();
  if (location.hash !== "#/chat") location.hash = "#/chat";
  q.focus({ preventScroll: true });
}
q.addEventListener("input", () => { fit(); if (!busy) goBtn.disabled = !q.value.trim(); });
q.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(q.value); } });
goBtn.addEventListener("click", () => busy ? stop() : ask(q.value));
addEventListener("keydown", e => { if (e.key === "Escape" && busy) stop(); });
sug.addEventListener("click", e => { const x = e.target.closest("button"); if (x) ask(x.dataset.q); });
$$(".new-btn").forEach(b => b.addEventListener("click", newChat));
setSug(); paintModel();

/* ---------- Contact form ---------- */
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, b = $("#submit"), s = $("#fs");
  if (!f.checkValidity()) { f.reportValidity(); return; }
  if (!window.emailjs) { s.textContent = "The mail service didn’t load. Please email me directly instead."; return; }
  b.disabled = true; b.textContent = "Sending…"; s.textContent = "";
  emailjs.init({ publicKey: "B1KkJyPTBhYPlxcKu" });
  emailjs.send("service_2pfueyc", "template_y17yc9e", { name: f.elements.name.value, email: f.elements.email.value, message: f.elements.message.value })
    .then(() => { s.textContent = "Message sent. I’ll reply within a day."; f.reset(); GP.toast("Message sent"); })
    .catch(() => { s.textContent = "That didn’t send. Please email girishpawar.connect@gmail.com instead."; })
    .finally(() => { b.disabled = false; b.textContent = "Send message"; });
});

/* ---------- Visitor count ---------- */
fetch("https://script.google.com/macros/s/AKfycbwrx_kWwmOkq45ctGSNKriYm5B2rt5CJ5uOyTXf9SYagiYll6KXUbK3SgNwl81wIenm/exec")
  .then(r => r.json()).then(d => { $("#vc").textContent = Number(d.count).toLocaleString(); $("#vis").hidden = false; }).catch(() => {});

window.GP = { KB, PAGES, SUGG, ask, ic, M, theme: toggleTheme, route,
  go: (p, id) => { const h = "#/" + p + (id ? "/" + id : ""); if (location.hash === h) route(); else location.hash = h; } };
addEventListener("hashchange", route); route();
})();
