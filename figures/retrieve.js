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
