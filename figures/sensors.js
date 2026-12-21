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
