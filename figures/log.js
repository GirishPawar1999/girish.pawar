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
