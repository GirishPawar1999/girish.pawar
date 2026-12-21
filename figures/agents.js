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
