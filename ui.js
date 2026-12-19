/* Navigation pill, search (Cmd/Ctrl+K or /), toast and the About page motion. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const { KB, PAGES, SUGG, ic } = GP, root = document.documentElement, cur = () => document.body.dataset.v;

/* ---- Toast ---- */
let tt; GP.toast = msg => { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2400); };

/* ---- Pill nav (About and Contact) ---- */
const nav = $("#nav");
nav.innerHTML = `<a class="mk" href="#/chat" aria-label="Back to the terminal">GP</a>` +
  PAGES.map(p => `<a data-p="${p[0]}" href="#/${p[0]}">${p[0] === "chat" ? "Ask" : p[1]}</a>`).join("") +
  `<b class="sep"></b><button type="button" class="sp-open" aria-label="Explore and search">${ic("sr")}<span class="search-word">Explore</span></button>` +
  `<button type="button" class="theme-btn" aria-label="Switch theme"><svg class="i m"><use href="#moon"/></svg><svg class="i s"><use href="#sun"/></svg></button>` +
  `<a class="rs" href="asset/resume.pdf" download>Resume</a>`;
const mark = () => $$("#nav [data-p]").forEach(a => a.toggleAttribute("aria-current", a.dataset.p === cur()));
addEventListener("scroll", () => nav.classList.toggle("sc", scrollY > 8), { passive: true });

/* ---- About: hero reveal, stats count-up, timeline draw, hover spotlight ---- */
const ah = $("#ah"), hname = $("#hname");
hname.setAttribute("aria-label", hname.textContent);
hname.innerHTML = hname.textContent.split(" ").map((w, i) => `<span class="w" aria-hidden="true" style="--i:${i}"><span>${w}</span></span>`).join(" ");
const replay = () => { if (cur() !== "about") return; ah.classList.remove("go"); void ah.offsetWidth; ah.classList.add("go"); };

if ("IntersectionObserver" in window && !RM) {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  $$("[data-r]").forEach(el => io.observe(el)); root.classList.add("rv");
}
const ease = t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
function count() {
  $$("#stats em").forEach(el => {
    const to = +el.dataset.to, d = +el.dataset.dec, t0 = performance.now(), dur = 1500;
    if (RM) { el.textContent = to.toFixed(d); return; }
    const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = (to * ease(k)).toFixed(d); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
let counted = false;
if ("IntersectionObserver" in window) new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !counted) { counted = true; count(); o.disconnect(); } }, { threshold: .4 }).observe($("#stats"));
else count();

const tl = $("#exp"), stops = () => $$("#exp .te");
function drawTL() {
  if (cur() !== "about") return;
  const r = tl.getBoundingClientRect(), line = innerHeight * .62;
  const p = Math.max(0, Math.min(1, (line - r.top) / r.height)); tl.style.setProperty("--p", p.toFixed(3));
  stops().forEach(e => e.classList.toggle("on", e.getBoundingClientRect().top < line));
}
addEventListener("scroll", drawTL, { passive: true }); addEventListener("resize", drawTL);

document.addEventListener("pointerout", e => { const art = e.target.closest && e.target.closest(".art"); if (art && (!e.relatedTarget || !art.contains(e.relatedTarget))) { const svg = art.querySelector("svg"); if (svg) { svg.style.setProperty("--rx", "0deg"); svg.style.setProperty("--ry", "0deg"); } } });
document.addEventListener("pointermove", e => {
  const c = e.target.closest && e.target.closest("[data-spot]");
  if (c) { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px"); }
  const art = e.target.closest && e.target.closest(".art");
  if (art) { const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; const svg = art.querySelector("svg"); if (svg) { svg.style.setProperty("--rx", (-y * 9).toFixed(2) + "deg"); svg.style.setProperty("--ry", (x * 11).toFixed(2) + "deg"); } }
  if (cur() === "about" && e.clientY < innerHeight) { const r = ah.getBoundingClientRect(); ah.style.setProperty("--gx", (e.clientX - r.left) + "px"); ah.style.setProperty("--gy", (e.clientY - r.top) + "px"); }
}, { passive: true });

const clk = () => { const c = $("#clock"); if (c) c.textContent = new Intl.DateTimeFormat("en-AU", { timeZone: "Australia/Adelaide", hour: "numeric", minute: "2-digit" }).format(new Date()) + " local time"; };
clk(); setInterval(clk, 30000);

addEventListener("gp:route", () => { mark(); replay(); nav.classList.toggle("sc", scrollY > 8); setTimeout(drawTL, 60); });
document.addEventListener("click", e => { const b = e.target.closest(".askb"); if (b) { GP.go("chat"); setTimeout(() => GP.ask(b.dataset.q), 80); } });
mark(); replay(); drawTL();

/* ---- Search ---- */
const spot = $("#spot"), sq = $("#spq"), sl = $("#sl"); let rows = [], sel = 0;
const copy = (t, m) => navigator.clipboard.writeText(t).then(() => GP.toast(m)).catch(() => {});
const ask = t => { GP.go("chat"); setTimeout(() => GP.ask(t), 80); };
const dl = () => { const a = document.createElement("a"); a.href = "asset/resume.pdf"; a.download = ""; a.click(); GP.toast("Resume downloading"); };
const all = () => [
  ...PAGES.map(p => ({ g: "Pages", t: p[0] === "chat" ? "Ask the assistant" : p[1], i: p[2], f: () => GP.go(p[0]) })),
  ...[["bio", "About"], ["do", "What I do"], ["stack", "Daily drivers"], ["path", "Path"], ["certs", "Credentials"]].map(s => ({ g: "About sections", t: s[1], i: "us", f: () => GP.go("about", s[0]) })),
  ...KB.filter(c => c.m).map(c => ({ g: "Work", t: c.t, s: c.m.g, i: "ch", f: () => GP.go("about", c.id) })),
  { g: "Actions", t: "Download resume", i: "dl", f: dl },
  { g: "Actions", t: "Copy email address", i: "cp", f: () => copy("girishpawar.connect@gmail.com", "Email copied") },
  { g: "Actions", t: "Switch theme", i: "moon", f: () => GP.theme() },
  { g: "Actions", t: "Open GitHub", i: "ex", f: () => open("https://github.com/GirishPawar1999", "_blank", "noopener") },
  { g: "Actions", t: "Open LinkedIn", i: "ex", f: () => open("https://www.linkedin.com/in/girish-pawar-1026a9129/", "_blank", "noopener") },
  ...[...SUGG.map(s => s.q), "Tell me about NEXUS", "Where did you study?"].map(t => ({ g: "Ask", t, i: "ch", f: () => ask(t) }))
];
function draw() {
  const q = sq.value.trim().toLowerCase(), w = q.split(/\s+/).filter(Boolean);
  rows = all().filter(r => w.every(x => (r.t + " " + (r.s || "") + " " + r.g).toLowerCase().includes(x)));
  if (q) rows.push({ g: "Ask", t: `Ask: ${sq.value.trim()}`, i: "ch", f: () => ask(sq.value.trim()) });
  sel = 0; paint();
}
function paint() {
  let g = ""; sl.innerHTML = rows.length ? rows.map((r, n) => { const h = r.g !== g ? `<p class="gh">${g = r.g}</p>` : ""; return `${h}<div class="r" role="option" data-n="${n}" ${n === sel ? "aria-selected=true" : ""}><span class="ti">${ic(r.i)}</span><span class="rt">${r.t.replace(/</g, "&lt;")}${r.s ? `<small>${r.s}</small>` : ""}</span></div>`; }).join("") : `<p class="gh">No matches. Press Enter to ask the assistant instead.</p>`;
  const s = sl.querySelector("[aria-selected]"); s && s.scrollIntoView({ block: "nearest" });
}
function openSpot() { spot.hidden = false; sq.value = ""; draw(); sq.focus(); requestAnimationFrame(() => sq.focus()); }
// Desktop visitors can discover the command palette simply by hovering the Explore control.
$$(".sp-open").forEach(b => b.addEventListener("mouseenter", () => { if (matchMedia("(hover:hover) and (pointer:fine)").matches && spot.hidden) openSpot(); }));
const close = () => { spot.hidden = true; };
const go = n => { const r = rows[n] || (sq.value.trim() && { f: () => ask(sq.value.trim()) }); if (r) { close(); r.f(); } };
sq.addEventListener("input", draw);
sq.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % Math.max(rows.length, 1); paint(); }
  else if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); go(sel); }
});
sl.addEventListener("click", e => { const r = e.target.closest(".r"); if (r) go(+r.dataset.n); });
spot.addEventListener("mousedown", e => { if (e.target === spot) close(); });
addEventListener("keydown", e => {
  const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); spot.hidden ? openSpot() : close(); }
  else if (e.key === "/" && !typing && spot.hidden) { e.preventDefault(); openSpot(); }
  else if (e.key === "Escape" && !spot.hidden) { e.stopPropagation(); close(); }
}, true);
document.addEventListener("click", e => { if (e.target.closest(".sp-open")) openSpot(); });
})();
