/* Site glue: collects the figure definitions, then mounts one into every [data-fig] element. */
(() => {
const figs = {};
window.hairline = def => { figs[def.name] = def; };
window.mountFigures = (root = document) => {
  HL.inject(document);
  root.querySelectorAll("[data-fig]:not([data-hairline])").forEach(stage => {
    const fig = figs[stage.dataset.fig]; if (!fig) return;
    const out = stage.parentElement.querySelector(".read");
    const read = { set textContent(v) { out.textContent = v === "rest" ? "" : v; } };
    stage.setAttribute("data-hairline", fig.name);
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", fig.means);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    fig.mount({ stage, svg, read }, fig.range[1]);
  });
};
})();

/* agents.js */
{
/** Agents: four agents round a document store. The pointer picks one; it rises and its link to the store lights. */
const { Cam, facing, fit, prism, proj, rings, tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid, flatDot, place, seg } = HL;
const NAMES = ["indexing", "retrieval", "query", "audit"];
const AT = [[15, 15], [105, 15], [15, 105], [105, 105]];

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.6);
  fit(C, [[-8, -8, -7], [128, 128, -7], [128, -8, 0], [-8, 128, 0], [15, 15, 66]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  let lift = value;
  const rr = (x, y, w, r) => rings(x - w, y - w, x + w, y + w, r, 1.3);
  const still = (ring, z0, z1) => put(solid(g), prism(P, front, ring[0], ring[1], z0, z1));
  still(rings(-8, -8, 128, 128, 12, 2), -7, 0);
  const links = AT.map(([x, y]) => mk("path", { class: "nf dash", d: seg(P(x, y, 0), P(60, 60, 0)) }, g));
  const agents = [];
  const make = (n) => {
    const [x, y] = AT[n], dots = [];
    const parts = [{ ring: rr(x, y, 15, 5), z0: 0, z1: 10, el: solid(g) }, { ring: rr(x, y, 11, n % 3 ? 11 : 3), z0: 10, z1: 26, el: solid(g) }];
    for (let k = 0; k <= n; k++) dots.push({ el: flatDot(g, C, 1.6, "dot m"), x: x + (k - n / 2) * 5, y: y - (k - n / 2) * 5 });
    agents[n] = { parts, dots, z: tween(n === 1 ? 10 : 0) };
  };
  make(0); make(1); make(2);
  for (let k = 0; k < 3; k++) still(rr(60, 60, 17 - k, 6), k * 8, k * 8 + 6);
  make(3);
  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const a of agents) {
      const z = tval(a.z, now);
      for (const p of a.parts) put(p.el, prism(P, front, p.ring[0], p.ring[1], p.z0 + z, p.z1 + z));
      for (const d of a.dots) place(d.el, P(d.x, d.y, 26 + z));
      if (!tdone(a.z, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);
  const centres = AT.map(([x, y]) => P(x, y, 18));
  function pick(i) {
    const now = performance.now(), on = i < 0 ? 1 : i;
    agents.forEach((a, n) => {
      tset(a.z, n === on ? (i < 0 ? 10 : lift) : 0, now, Math.abs(n - on) * 50);
      for (const p of a.parts) p.el.sil.classList.toggle("hi", n === on);
      links[n].classList.toggle("hi", n === on);
    });
    read.textContent = i < 0 ? "rest" : NAMES[i];
    B.wake();
  }
  pick(-1);
  bag.add(pointer(stage, {
    move: (p) => { const d = centres.map((c) => Math.hypot(c[0] - p[0], c[1] - p[1])); pick(d.indexOf(Math.min(...d))); },
    leave: () => pick(-1),
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = v; }, destroy: bag.dispose };
}
hairline({ name: "agents", means: "NEXUS: four agents share one document store. Point at one to wake it.", rules: [1, 4, 6], range: [16, 30, 36], tour: [[200, 95], [290, 155], [110, 155], null], mount });
}

/* board.js */
{
/** Board: three trays of tickets. The pointer picks a tray; its tickets fan up, the top one first. */
const { Cam, clamp, facing, fit, prism, proj, rings, unproj, tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid, seg } = HL;
const COUNT = [5, 3, 2], NAMES = ["open", "in progress", "done"], D = 52, H = 46;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.95);
  fit(C, [[0, 0, -5], [3 * D, H, -5], [3 * D, 0, 0], [0, H, 0], [0, 0, 70]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg), cards = [];
  let gap = value;
  for (let t = 0; t < 3; t++) {
    const [a, b] = rings(t * D + 2, 0, t * D + 48, H, 7, 1.5);
    put(solid(g), prism(P, front, a, b, -5, 0));
    for (let i = 0; i < COUNT[t]; i++) {
      const [c, d] = rings(t * D + 8, 7, t * D + 42, H - 7, 4, 1), el = solid(g);
      cards.push({ t, i, c, d, el, line: mk("path", { class: "nf" }, el.g), z: tween(i * 5) });
    }
  }
  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const k of cards) {
      const z = tval(k.z, now), x = k.t * D;
      put(k.el, prism(P, front, k.c, k.d, z, z + 4));
      k.line.setAttribute("d", seg(P(x + 14, 16, z + 4), P(x + 36, 16, z + 4)) + seg(P(x + 14, 24, z + 4), P(x + 28, 24, z + 4)));
      if (!tdone(k.z, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);
  function pick(t) {
    const now = performance.now();
    for (const k of cards) {
      tset(k.z, k.t === t ? k.i * (5 + gap) + 3 : k.i * 5, now, k.t === t ? (COUNT[t] - 1 - k.i) * 45 : 0);
      const on = k.i === COUNT[k.t] - 1 && k.t === (t < 0 ? 0 : t);
      k.el.sil.classList.toggle("hi", on); k.line.classList.toggle("hi", on);
    }
    read.textContent = t < 0 ? "rest" : `${NAMES[t]} · ${COUNT[t]}`;
    B.wake();
  }
  pick(-1);
  bag.add(pointer(stage, { move: (p) => pick(clamp(Math.floor(unproj(C, p[0], p[1], 8)[0] / D), 0, 2)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { gap = v; }, destroy: bag.dispose };
}
hairline({ name: "board", means: "A ticket board: point at a column to fan out what is in it.", rules: [1, 2, 5], range: [3, 7, 10], tour: [[140, 145], [205, 180], [265, 210], null], mount });
}

/* detect.js */
{
/** Detect: bottles and bags on a tray. A bounding box's corners spring to the object nearest the pointer. */
const { Cam, facing, fit, prism, proj, rings, spring, stepS, mk, pointer, put, register, disposer, solid, seg } = HL;
const ITEMS = [["bottle", 25, 25], ["bag", 80, 25], ["bag", 25, 80], ["bottle", 80, 80]];

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.8);
  fit(C, [[-6, -6, -7], [110, 110, -7], [110, -6, 0], [-6, 110, 0], [15, 15, 58]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, z0, z1) => { const [a, b] = rings(x0, y0, x1, y1, r, 1.2); put(solid(g), prism(P, front, a, b, z0, z1)); };
  box(-6, -6, 110, 110, 10, -7, 0);
  const bounds = ITEMS.map(([kind, x, y]) => {
    if (kind === "bottle") {
      box(x - 11, y - 11, x + 11, y + 11, 11, 0, 30); box(x - 8, y - 8, x + 8, y + 8, 8, 30, 34);
      box(x - 4, y - 4, x + 4, y + 4, 4, 34, 44); box(x - 5, y - 5, x + 5, y + 5, 5, 44, 48);
      return [x - 11, y - 11, x + 11, y + 11, 48];
    }
    box(x - 17, y - 12, x + 17, y + 12, 7, 0, 20); box(x - 14, y - 3, x + 14, y + 3, 1.5, 20, 25);
    return [x - 17, y - 12, x + 17, y + 12, 25];
  });
  const sp = bounds[0].map((v) => spring(v, { eps: 0.05 }));
  const marks = mk("path", { class: "nf hi" }, g);
  let pad = value, act = 0;
  function draw() {
    const [x0, y0, x1, y1, h] = sp.map((s) => s.x), xs = [x0 - pad, x1 + pad], ys = [y0 - pad, y1 + pad], zs = [0, h + pad];
    let d = "";
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) {
      const o = P(xs[a], ys[b], zs[c]);
      d += seg(o, P(xs[a] + (a ? -8 : 8), ys[b], zs[c])) + seg(o, P(xs[a], ys[b] + (b ? -8 : 8), zs[c])) + seg(o, P(xs[a], ys[b], zs[c] + (c ? -8 : 8)));
    }
    marks.setAttribute("d", d);
  }
  const B = register(stage, (dt) => { let m = false; for (const s of sp) if (stepS(s, dt)) m = true; draw(); return m; });
  bag.add(B.unregister);
  const centres = bounds.map((b) => P((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, b[4] / 2));
  function pick(i) {
    act = i < 0 ? 0 : i;
    bounds[act].forEach((v, n) => { sp[n].t = v; });
    read.textContent = i < 0 ? "rest" : ITEMS[i][0];
    B.wake();
  }
  bag.add(pointer(stage, {
    move: (p) => { const d = centres.map((c) => Math.hypot(c[0] - p[0], c[1] - p[1])); pick(d.indexOf(Math.min(...d))); },
    leave: () => pick(-1),
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { pad = v; draw(); }, destroy: bag.dispose };
}
hairline({ name: "detect", means: "Edge vision: a bounding box snaps to whichever bottle or bag you point at.", rules: [1, 4, 8], range: [2, 5, 9], tour: [[200, 105], [265, 170], [200, 210], null], mount });
}

/* inbox.js */
{
/** Inbox: a stack of envelopes. The pointer's height picks one; it slides out and those above lift off it. */
const { Cam, clamp, facing, fit, prism, proj, rings, tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid, seg } = HL;
const N = 6, W = 90, H = 62, T = 9;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.85);
  fit(C, [[0, 0, 0], [W, H + 44, 0], [W, 0, 0], [0, H + 44, 0], [0, 0, N * T + 18]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg), mails = [];
  let out = value;
  for (let i = 0; i < N; i++) {
    const el = solid(g);
    mails.push({ i, el, flap: mk("path", { class: "nf" }, el.g), y: tween(i === 3 ? 14 : (i % 2) * 3), z: tween(i * T) });
  }
  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const e of mails) {
      const y = tval(e.y, now), z = tval(e.z, now), [a, b] = rings(0, y, W, y + H, 5, 1.3), top = z + T - 2;
      put(e.el, prism(P, front, a, b, z, top));
      e.flap.setAttribute("d", seg(P(4, y + 4, top), P(W / 2, y + H * 0.55, top)) + seg(P(W / 2, y + H * 0.55, top), P(W - 4, y + 4, top)));
      if (!tdone(e.y, now) || !tdone(e.z, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);
  function pick(a) {
    const now = performance.now();
    for (const e of mails) {
      const d = a < 0 ? 0 : Math.abs(e.i - a) * 40;
      tset(e.y, a < 0 ? (e.i === 3 ? 14 : (e.i % 2) * 3) : e.i === a ? out : (e.i % 2) * 3, now, d);
      tset(e.z, e.i * T + (a >= 0 && e.i > a ? 16 : 0), now, d);
      const on = e.i === (a < 0 ? 3 : a);
      e.el.sil.classList.toggle("hi", on); e.flap.classList.toggle("hi", on);
    }
    read.textContent = a < 0 ? "rest" : `mail ${N - a}`;
    B.wake();
  }
  pick(-1);
  const lo = P(W, H, T / 2)[1], step = lo - P(W, H, T * 1.5)[1];
  bag.add(pointer(stage, { move: (p) => pick(clamp(Math.round((lo - p[1]) / step), 0, N - 1)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { out = v; }, destroy: bag.dispose };
}
hairline({ name: "inbox", means: "An inbox: pull one envelope out of the stack to read its summary.", rules: [1, 2, 8], range: [18, 32, 44], tour: [[220, 215], [220, 175], [220, 130], null], mount });
}

/* inspect.js */
{
/** Inspect: bags on a belt under a camera. The pointer's x runs the belt; the bag under the lens lights. */
const { Cam, clamp, facing, fit, prism, proj, rings, spring, stepS, mk, pointer, put, register, disposer, solid, seg } = HL;
const N = 4, GAP = 46, LEN = 190, W = 52, GATE = 95;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.38);
  fit(C, [[-8, -12, -10], [LEN + 8, W + 12, -10], [LEN + 8, -12, 0], [-8, W + 12, 0], [GATE, -12, 78]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, z0, z1, parent = g) => { const s = solid(parent), [a, b] = rings(x0, y0, x1, y1, r, 1.2); put(s, prism(P, front, a, b, z0, z1)); return s; };
  box(-8, -4, LEN + 8, W + 4, 8, -10, 0);
  mk("path", { class: "nf lo", d: seg(P(0, 4, 0), P(LEN, 4, 0)) + seg(P(0, W - 4, 0), P(LEN, W - 4, 0)) }, g);
  box(GATE - 4, -12, GATE + 4, -6, 2, -10, 60);
  const belt = mk("g", {}, g);
  const bags = Array.from({ length: N }, () => { const gr = mk("g", {}, belt); return { gr, body: solid(gr), seam: solid(gr) }; });
  box(GATE - 4, W + 6, GATE + 4, W + 12, 2, -10, 60);
  box(GATE - 5, -12, GATE + 5, W + 12, 3, 60, 66);
  box(GATE - 11, W / 2 - 11, GATE + 11, W / 2 + 11, 6, 48, 60);
  const lens = box(GATE - 6, W / 2 - 6, GATE + 6, W / 2 + 6, 6, 43, 48);
  const sp = spring(0, { eps: 0.1 });
  let travel = value, over = false;
  function draw() {
    let hit = -1;
    for (let k = 0; k < N; k++) {
      const x = 4 + ((((k * GAP + sp.x + 14) % (N * GAP)) + N * GAP) % (N * GAP)), b = bags[k];
      const [a, i] = rings(x, 9, x + 30, W - 9, 7, 1.3), [c, d] = rings(x + 3, W / 2 - 3, x + 27, W / 2 + 3, 1.5, 0.8);
      put(b.body, prism(P, front, a, i, 0, 17)); put(b.seam, prism(P, front, c, d, 17, 22));
      const under = Math.abs(x + 15 - GATE) < GAP / 2;
      b.body.sil.classList.toggle("hi", under);
      if (under) hit = k;
    }
    bags.map((b, k) => [b, (k * GAP + sp.x + 14 + 8 * N * GAP) % (N * GAP)]).sort((a, b) => a[1] - b[1]).forEach(([b]) => belt.appendChild(b.gr));
    lens.sil.classList.toggle("hi", hit >= 0);
    read.textContent = over && hit >= 0 ? `bag ${hit + 1}` : "rest";
  }
  const B = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(B.unregister);
  bag.add(pointer(stage, {
    move: (p) => { over = true; sp.t = clamp((p[0] - 200) / 160, -1, 1) * travel; B.wake(); },
    leave: () => { over = false; sp.t = 0; B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { travel = v; }, destroy: bag.dispose };
}
hairline({ name: "inspect", means: "Edge inspection: run the belt and the camera picks out each bag as it passes.", rules: [3, 4, 6], range: [50, 110, 180], tour: [[110, 180], [230, 160], [320, 140], null], mount });
}

/* log.js */
{
/** Log: three partitions of records. The pointer picks a lane and an offset; records up to it stand up in turn. */
const { Cam, clamp, facing, fit, prism, proj, rings, unproj, tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid } = HL;
const N = 7, L = 3, DX = 20, DY = 30, REST = [4, 6, 2];

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.55);
  fit(C, [[-8, -8, -6], [N * DX + 8, L * DY + 8, -6], [N * DX + 8, -8, 0], [-8, L * DY + 8, 0], [0, 0, 30]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg), items = [];
  let stag = value;
  const box = (x0, y0, x1, y1, r, z0, z1) => { const s = solid(g), [a, b] = rings(x0, y0, x1, y1, r, 1.2); put(s, prism(P, front, a, b, z0, z1)); return s; };
  box(-8, -8, N * DX + 8, L * DY + 8, 8, -6, 0);
  for (let j = 0; j < L; j++) for (let i = 0; i < N; i++) {
    const h = i <= REST[j] ? 14 : 5, [a, b] = rings(i * DX + 3, j * DY + 6, i * DX + 17, j * DY + 24, 3, 1.2);
    items.push({ i, j, a, b, h, z: tween(h), el: solid(g) });
  }
  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const it of items) { put(it.el, prism(P, front, it.a, it.b, 0, tval(it.z, now))); if (!tdone(it.z, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);
  function pick(lane, off) {
    const now = performance.now();
    for (const it of items) {
      const on = it.j === lane && it.i <= off;
      tset(it.z, lane < 0 ? it.h : on ? 24 : 5, now, Math.abs(it.i - off) * stag);
      it.el.sil.classList.toggle("hi", lane < 0 ? it.j === 1 && it.i === REST[1] : it.j === lane && it.i === off);
    }
    read.textContent = lane < 0 ? "rest" : `p${lane} · ${off}`;
    B.wake();
  }
  pick(-1, 3);
  bag.add(pointer(stage, {
    move: (p) => { const [x, y] = unproj(C, p[0], p[1], 10); pick(clamp(Math.floor(y / DY), 0, L - 1), clamp(Math.floor(x / DX), 0, N - 1)); },
    leave: () => pick(-1, 3),
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}
hairline({ name: "log", means: "Three partitions of an event log: records stand up to the offset under the pointer.", rules: [1, 2, 8], range: [0, 45, 90], tour: [[150, 150], [240, 170], [230, 215], null], mount });
}

/* plants.js */
{
/** Plants: twenty-three plants on one floor. The pointer picks one; it stands tall and its neighbours answer in turn. */
const { Cam, clamp, facing, fit, prism, proj, rings, unproj, tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid, flatDot, place } = HL;
const NX = 6, NY = 4, D = 22;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.62);
  fit(C, [[-6, -6, -6], [NX * D + 6, NY * D + 6, -6], [NX * D + 6, -6, 0], [-6, NY * D + 6, 0], [0, 0, 44]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg), plants = [];
  let stag = value;
  const [pa, pb] = rings(-6, -6, NX * D + 6, NY * D + 6, 8, 1.4);
  put(solid(g), prism(P, front, pa, pb, -6, 0));
  for (let s = 0; s <= NX + NY - 2; s++) for (let i = 0; i < NX; i++) {
    const j = s - i;
    if (j < 0 || j >= NY || (i === NX - 1 && j === NY - 1)) continue;
    const [a, b] = rings(i * D + 3, j * D + 3, i * D + 19, j * D + 19, 3, 1.1), h = 6 + ((i * 7 + j * 11) % 19);
    plants.push({ i, j, n: j * NX + i + 1, a, b, h, z: tween(h), el: solid(g), dot: flatDot(g, C, 1.8, "dot off") });
  }
  const best = plants.reduce((a, b) => (b.h > a.h ? b : a));
  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const p of plants) {
      const z = tval(p.z, now);
      put(p.el, prism(P, front, p.a, p.b, 0, z));
      place(p.dot, P(p.i * D + 11, p.j * D + 11, z));
      if (!tdone(p.z, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);
  function pick(at) {
    const now = performance.now(), c = at || best;
    for (const p of plants) {
      const d = Math.hypot(p.i - c.i, p.j - c.j);
      tset(p.z, !at ? p.h : p === at ? 42 : Math.max(4, 22 - d * 6), now, d * stag);
      p.el.sil.classList.toggle("hi", p === c);
      p.dot.setAttribute("class", p === c ? "dot" : "dot off");
    }
    read.textContent = at ? `plant ${String(at.n).padStart(2, "0")}` : "rest";
    B.wake();
  }
  pick(null);
  bag.add(pointer(stage, {
    move: (p) => {
      const [x, y] = unproj(C, p[0], p[1], 10), i = clamp(Math.floor(x / D), 0, NX - 1), j = clamp(Math.floor(y / D), 0, NY - 1);
      pick(plants.find((q) => q.i === i && q.j === j) || plants.find((q) => q.i === i - 1 && q.j === j));
    },
    leave: () => pick(null),
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}
hairline({ name: "plants", means: "Production Genie: twenty-three plants on one floor, each one a click from its detail.", rules: [1, 2, 5], range: [0, 45, 90], tour: [[150, 165], [215, 140], [265, 200], null], mount });
}

/* retrieve.js */
{
/** Retrieve: a floor of document chunks. The pointer is the query; the k nearest chunks rise. */
const { Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS, mk, pointer, put, register, disposer, solid, seg } = HL;
const N = 5, D = 24;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.7);
  fit(C, [[-6, -6, -6], [N * D + 6, N * D + 6, -6], [N * D + 6, -6, 0], [-6, N * D + 6, 0], [0, 0, 36]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg), docs = [];
  let k = value, q = [38, 70], over = false;
  const [pa, pb] = rings(-6, -6, N * D + 6, N * D + 6, 8, 1.4);
  put(solid(g), prism(P, front, pa, pb, -6, 0));
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const x = i * D + 3, y = j * D + 3, [a, b] = rings(x, y, x + 18, y + 18, 2.5, 1);
    const el = solid(g);
    docs.push({ i, j, x, y, a, b, el, text: mk("path", { class: "nf" }, el.g), sp: spring(3, { eps: 0.05 }) });
  }
  function draw(d) {
    const z = d.sp.x;
    put(d.el, prism(P, front, d.a, d.b, z - 3, z));
    d.text.setAttribute("d", [5, 9, 13].map((v, n) => seg(P(d.x + 4, d.y + v, z), P(d.x + (n === 2 ? 10 : 14), d.y + v, z))).join(""));
  }
  const B = register(stage, (dt) => { let m = false; for (const d of docs) { if (stepS(d.sp, dt)) m = true; draw(d); } return m; });
  bag.add(B.unregister);
  function apply() {
    const near = docs.slice().sort((a, b) => Math.hypot(a.x + 9 - q[0], a.y + 9 - q[1]) - Math.hypot(b.x + 9 - q[0], b.y + 9 - q[1]));
    near.forEach((d, n) => {
      const on = n < Math.round(k);
      d.sp.t = on ? 30 - n * 3.5 : 3;
      d.el.sil.classList.toggle("hi", on);
    });
    read.textContent = over ? `chunk ${near[0].i}·${near[0].j}` : "rest";
    B.wake();
  }
  apply();
  bag.add(pointer(stage, {
    move: (p) => { over = true; const u = unproj(C, p[0], p[1], 0); q = [clamp(u[0], 0, N * D), clamp(u[1], 0, N * D)]; apply(); },
    leave: () => { over = false; q = [38, 70]; apply(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { k = v; apply(); }, destroy: bag.dispose };
}
hairline({ name: "retrieve", means: "Retrieval: the chunks closest to the question rise out of the index.", rules: [1, 3, 5], range: [1, 3, 6], tour: [[150, 160], [200, 115], [265, 175], null], mount });
}

/* rollout.js */
{
/** Rollout: twelve pods on a deck. The pointer's x sets how far the new version has rolled; the pod in flight lifts. */
const { Cam, clamp, facing, fit, prism, proj, rings, tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid, flatDot, place } = HL;
const NX = 4, NY = 3, D = 30;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.75);
  fit(C, [[-8, -8, -7], [NX * D + 8, NY * D + 8, -7], [NX * D + 8, -8, 0], [-8, NY * D + 8, 0], [0, 0, 40]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg), pods = [];
  let lift = value, n = 5, over = false;
  const [pa, pb] = rings(-8, -8, NX * D + 8, NY * D + 8, 9, 1.6);
  put(solid(g), prism(P, front, pa, pb, -7, 0));
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const [a, b] = rings(i * D + 4, j * D + 4, i * D + 26, j * D + 26, 5, 1.4);
    pods.push({ k: j * NX + i, a, b, x: i * D + 15, y: j * D + 15, h: tween(10), z: tween(0), el: solid(g), dot: flatDot(g, C, 2.2, "dot off") });
  }
  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const p of pods) {
      const z = tval(p.z, now), h = tval(p.h, now);
      put(p.el, prism(P, front, p.a, p.b, z, z + h));
      place(p.dot, P(p.x, p.y, z + h));
      if (!tdone(p.z, now) || !tdone(p.h, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);
  function apply() {
    const now = performance.now();
    for (const p of pods) {
      const done = p.k < n, flight = p.k === n;
      tset(p.h, done ? 20 : 10, now, Math.abs(p.k - n) * 35);
      tset(p.z, flight ? lift : 0, now, 0);
      p.el.sil.classList.toggle("hi", flight);
      p.dot.setAttribute("class", done ? "dot m" : "dot off");
    }
    read.textContent = over ? `${n} / ${NX * NY}` : "rest";
    B.wake();
  }
  apply();
  bag.add(pointer(stage, {
    move: (p) => { over = true; n = clamp(Math.round(((p[0] - 80) / 240) * 12), 0, 12); apply(); },
    leave: () => { over = false; n = 5; apply(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = v; apply(); }, destroy: bag.dispose };
}
hairline({ name: "rollout", means: "A rolling update: pods change one at a time while the rest keep serving.", rules: [4, 5, 8], range: [6, 14, 22], tour: [[130, 160], [220, 160], [310, 160], null], mount });
}

/* sensors.js */
{
/** Sensors: devices ringed round one collector. Devices near the pointer rise; the nearest one reports in. */
const { Cam, facing, fit, prism, proj, rings, unproj, spring, stepS, mk, pointer, put, register, disposer, solid, seg, rrect } = HL;
const N = 12, R = 72;

function mount({ stage, svg, read }, value) {
  const bag = disposer(), C = Cam(45, 0.5, 1.7);
  fit(C, [[-92, 0, -6], [92, 0, -6], [0, -92, 0], [0, 92, -6], [-R, 0, 34]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  let reach = value, over = null;
  const round = (x, y, r) => rings(x - r, y - r, x + r, y + r, r, 1.2);
  const still = (ring, z0, z1) => put(solid(g), prism(P, front, ring[0], ring[1], z0, z1));
  still([rrect(-88, -88, 88, 88, 60, 14), rrect(-85.8, -85.8, 85.8, 85.8, 57.8, 14)], -6, 0);
  const link = mk("path", { class: "nf dash" }, g);
  const nodes = Array.from({ length: N }, (_, n) => {
    const a = (n / N) * Math.PI * 2, x = Math.cos(a) * R, y = Math.sin(a) * R, h = 7 + ((n * 5) % 11);
    return { n, x, y, h, sp: spring(h, { eps: 0.05 }) };
  });
  const order = nodes.slice().sort((a, b) => a.x + a.y - (b.x + b.y));
  const make = (d) => { d.stem = solid(g); d.cap = solid(g); d.sr = round(d.x, d.y, 4.5); d.cr = round(d.x, d.y, 8); };
  order.filter((d) => d.x + d.y < 0).forEach(make);
  still(round(0, 0, 24), 0, 8); still(round(0, 0, 17), 8, 20); still(round(0, 0, 10), 20, 30);
  order.filter((d) => d.x + d.y >= 0).forEach(make);
  function draw(d) {
    const z = d.sp.x;
    put(d.stem, prism(P, front, d.sr[0], d.sr[1], 0, z));
    put(d.cap, prism(P, front, d.cr[0], d.cr[1], z, z + 6));
  }
  const B = register(stage, (dt) => { let m = false; for (const d of nodes) { if (stepS(d.sp, dt)) m = true; draw(d); } return m; });
  bag.add(B.unregister);
  function apply() {
    let best = nodes[2], min = Infinity;
    for (const d of nodes) {
      const dist = over ? Math.hypot(d.x - over[0], d.y - over[1]) : Infinity;
      if (dist < min) { min = dist; best = d; }
      d.sp.t = dist < reach ? d.h + (1 - dist / reach) * 24 : d.h;
    }
    for (const d of nodes) d.cap.sil.classList.toggle("hi", d === best);
    link.setAttribute("d", seg(P(best.x, best.y, 0), P(0, 0, 0)));
    read.textContent = over ? `node ${String(best.n + 1).padStart(2, "0")}` : "rest";
    B.wake();
  }
  apply();
  bag.add(pointer(stage, { move: (p) => { over = unproj(C, p[0], p[1], 0); apply(); }, leave: () => { over = null; apply(); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { reach = v; apply(); }, destroy: bag.dispose };
}
hairline({ name: "sensors", means: "AGS Cloud: a ring of devices feeding one collector. Point to poll them.", rules: [1, 3, 6], range: [35, 65, 100], tour: [[110, 160], [200, 100], [290, 175], null], mount });
}
