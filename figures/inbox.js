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
