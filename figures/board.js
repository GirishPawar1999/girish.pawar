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
