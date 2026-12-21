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
