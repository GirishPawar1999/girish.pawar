/* Chat tools. Each runs in the browser against a CORS-enabled public API, no keys. */
window.TOOLS = (() => {
const J = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
const geo = async c => { const d = await J(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(c)}`); if (!d.results) throw new Error("place"); return d.results[0]; };
const WMO = c => c < 1 ? "clear" : c < 4 ? "partly cloudy" : c < 50 ? "foggy" : c < 60 ? "drizzle" : c < 70 ? "rain" : c < 80 ? "snow" : c < 90 ? "showers" : "thunderstorms";
const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const cfg = () => window.GP_CONFIG || {};
const h = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clip = (s, n) => { s = String(s || "").replace(/[#*_`>|]+|\[|\]\([^)]*\)/g, " ").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n).replace(/\s\S*$/, "") + "…" : s; };
let tavilyOff = 0;
const T = {
  tavily: { async run(q) {
    const key = cfg().tavilyKey, ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch("https://api.tavily.com/search", { method: "POST", signal: ctl.signal,
        headers: { "Content-Type": "application/json", ...(key ? { Authorization: "Bearer " + key } : { "X-Tavily-Access-Mode": "keyless" }) },
        body: JSON.stringify({ query: q.slice(0, 380), max_results: 4, search_depth: "basic", include_answer: true }) });
      if (!r.ok) throw new Error(r.status);
      const d = await r.json(), it = (d.results || []).filter(i => /^https?:/i.test(i.url));
      if (!it.length) return null;
      return { res: `Did 1 search · ${it.length} results`, html: `<p>${h(clip(d.answer || it[0].content, 500))}</p><ul>${it.map(i => `<li>${a(h(i.url), h(i.title || i.url))}</li>`).join("")}</ul>`, url: "", site: "" };
    } finally { clearTimeout(timer); }
  } },
  wiki: { label: "Web Search", busy: "Searching the web…", miss: "No web result", async run(q) {
    q = q.replace(/^(search|google|look up|lookup|find)\s+(for\s+)?/i, "").replace(/^(what|who) (is|are|was|were)( a| an| the)?\s+/i, "").replace(/^(explain|define|tell me about)\s+/i, "").replace(/\?$/, "").trim();
    const s = await J(`https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=${encodeURIComponent(q)}`);
    const h = s.query.search[0]; if (!h) return null;
    const p = await J(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title)}`), x = p.extract || "";
    const short = (x.match(/^(?:.*?[.!?](?:\s|$)){1,3}/) || [x])[0].trim();
    return { res: `Did 1 search · ${p.title} (Wikipedia)`, html: `<p>${short}</p>`, ctx: x.slice(0, 1500), url: p.content_urls.desktop.page, site: "Wikipedia" }; } },
  weather: { label: "Weather", busy: "Checking the forecast…", miss: "Couldn’t find that place", async run(arg) {
    const [c, day] = arg.split("|"), i = day ? 1 : 0, g = await geo(c), w = await J(`https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`), n = w.current;
    return { res: `${[g.name, g.admin1, g.country].filter(Boolean).join(", ")}`, html: i ? `<p>${g.name} tomorrow: ${Math.round(w.daily.temperature_2m_min[1])}–${Math.round(w.daily.temperature_2m_max[1])}°C.</p>` : `<p>${g.name}: ${Math.round(n.temperature_2m)}°C and ${WMO(n.weather_code)}, feels like ${Math.round(n.apparent_temperature)}°C, wind ${Math.round(n.wind_speed_10m)} km/h. Today ${Math.round(w.daily.temperature_2m_min[0])}–${Math.round(w.daily.temperature_2m_max[0])}°C.</p>`, url: "https://open-meteo.com", site: "Open-Meteo" }; } },
  time: { label: "Clock", busy: "Looking up the time zone…", miss: "Couldn’t find that place", async run(c) {
    const g = await geo(c), t = new Intl.DateTimeFormat("en-AU", { timeZone: g.timezone, weekday: "long", hour: "numeric", minute: "2-digit" }).format(new Date());
    return { res: g.timezone, html: `<p>It’s ${t} in ${g.name}.</p>`, url: "https://open-meteo.com", site: "Open-Meteo" }; } },
  news: { label: "Fetch", busy: "Reading Hacker News…", miss: "News is unavailable", async run() {
    const d = await J("https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=6");
    return { res: `Received ${d.hits.length} front-page stories`, html: `<p>Top tech stories on the Hacker News front page right now:</p><ul>${d.hits.map(h => `<li>${a(h.url || "https://news.ycombinator.com/item?id=" + h.objectID, h.title.replace(/</g, "&lt;"))} <span class="m">${h.points} points · ${h.num_comments || 0} comments</span></li>`).join("")}</ul>`, url: "https://news.ycombinator.com", site: "Hacker News" }; } },
  github: { label: "GitHub", busy: "Listing repositories…", miss: "GitHub is unavailable", async run() {
    const d = (await J("https://api.github.com/users/GirishPawar1999/repos?sort=updated&per_page=5")).filter(r => !r.fork);
    return { res: `${d.length} recently updated repositories`, html: `<p>My most recently updated repositories:</p><ul>${d.map(r => `<li>${a(r.html_url, r.name)}${r.description ? ": " + r.description.replace(/</g, "&lt;") : ""}</li>`).join("")}</ul>`, url: "https://github.com/GirishPawar1999", site: "GitHub" }; } },
  calc: { label: "Calculator", busy: "Calculating…", miss: "That isn’t a sum I can read", async run(e) {
    const s = e.replace(/[x×]/gi, "*").replace(/÷/g, "/").replace(/\^/g, "**").replace(/,/g, "");
    if (!/^[\d+\-*/().%\s]+$/.test(s)) return null;
    const v = Function(`"use strict";return(${s})`)(); if (!Number.isFinite(v)) return null;
    return { res: `${e.trim()} = ${+v.toPrecision(12)}`, html: `<p>${e.trim()} = <b>${(+v.toPrecision(12)).toLocaleString("en")}</b></p>`, site: "" }; } }
};
const TAIL = /\s+(today|tonight|tomorrow|now|right now|currently|this week|like)$/i;
const place = t => {
  let s = t.replace(/[?!.]+$/, "").trim(), p;
  while (TAIL.test(s)) s = s.replace(TAIL, "");
  p = (s.match(/\b(?:in|for|at)\s+([\p{L}][\p{L} ,.'-]{1,40})$/u) || s.match(/^(?!what|how|the|is |will )([\p{L}][\p{L} '-]{1,30}?)\s+(?:weather|forecast|temperature|time)$/u) || [])[1];
  return (p || "Adelaide").split(",")[0].trim();
};
T.web = { label: "Web Search", busy: "Searching the web…", miss: "No web result. Try different words.", run: async q => {
  const s = q.replace(/^(search|google|look up|lookup|find)\s+(the web\s+)?(for\s+)?/i, "").replace(/\?+$/, "").trim();
  if (Date.now() > tavilyOff) {
    try { const r = await T.tavily.run(s); if (r) return r; }
    catch (e) { tavilyOff = Date.now() + 60000; }   // back off after a failure, then use Wikipedia
  }
  return T.wiki.run(s);
} };
T.match = t => {
  const m = t.replace(/^(calc(ulate)?|what(’|')?s|what is)\s+/, "");
  if (/^[\d\s+\-*/().%^x×÷,]+$/.test(m) && /\d\s*[+\-*/^x×÷%]\s*[\d(]/.test(m)) return ["calc", m];
  if (/\b(weather|temperature|forecast)\b/.test(t)) return ["weather", place(t) + (/\btomorrow\b/.test(t) ? "|1" : "")];
  if (/\btime\b.*\b(in|at)\b/.test(t) || /^(what(’|')?s )?the time\b/.test(t)) return ["time", place(t)];
  if (/\b(your|girish.?s?)\b.*\b(repo|repos|repositories|github)\b|\b(latest|recent) repos\b/.test(t)) return ["github", "github.com/GirishPawar1999"];
  if (/\b(hacker news|trending)\b|\b(tech|technology|dev|developer|programming|software|ai|startup)s? (news|headlines|stories)\b|^(latest |top |today.?s |recent )?(news|headlines)\??$/.test(t)) return ["news", "news.ycombinator.com"];
  if (/^(search|google|look up|lookup|find)\b/.test(t)) return ["web", t];
  return null;
};
return T;
})();
