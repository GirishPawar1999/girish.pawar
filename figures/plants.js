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
