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
