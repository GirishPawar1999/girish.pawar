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
