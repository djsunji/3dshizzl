// Acht Menschen als Instanzen mit Gelenken (Hüfte, Knie, Schulter, Ellbogen). Kleidung je Ort: Kopftuch, Parka mit Kapuze, Schwimmweste, Regenwald-Hemd.
const NMEN = PAX;
const MEN = (() => {
  const Q = COARSE ? [3, 8] : [4, 12], cap = (r, l, y, sx, sz) => { const g = new T.CapsuleGeometry(r, l, Q[0], Q[1]); g.scale(sx || 1, 1, sz || 1); g.translate(0, y, 0); return g.toNonIndexed ? g : g; };
  const sph = (r, a, b, th) => new T.SphereGeometry(r, a, b, 0, TAU, 0, th || PI);
  const G = {
    torso: mergeGeos([cap(0.135, 0.34, 0.27, 0.86, 1.3), cap(0.128, 0.1, 0.02, 0.98, 1.3), cap(0.07, 0.24, 0, 1, 1).rotateX(PI / 2).translate(0, 0.49, 0)]),
    head: mergeGeos([(() => { const g = sph(0.1, 14, 12); g.scale(1, 1.2, 0.84); g.translate(0.015, 0.765, 0); return g; })(), cap(0.047, 0.07, 0.62), (() => { const g = sph(0.02, 8, 6); g.scale(1.1, 1.3, 0.8); g.translate(0.113, 0.758, 0); return g; })()]),
    hair: (() => { const g = sph(0.113, 16, 10, PI * 0.56); g.scale(1.02, 1.1, 0.92); g.rotateZ(0.45); g.translate(0.004, 0.785, 0); return g; })(),
    cloth: (() => { const g = new T.CylinderGeometry(0.1, 0.17, 0.3, 18, 4, true, PI * 0.24 + PI / 2 - PI * 0.02, PI * 1.56); g.translate(-0.01, 0.66, 0); const c = sph(0.125, 18, 10, PI * 0.55); c.scale(1.02, 1.05, 0.95); c.rotateZ(0.32); c.translate(0, 0.79, 0); return mergeGeos([g, c]); })(),
    hood: (() => { const c = sph(0.142, 20, 14, PI * 0.6); c.rotateZ(1.25); c.scale(1, 1.1, 0.98); c.translate(-0.02, 0.77, 0); const f = new T.TorusGeometry(0.128, 0.024, 8, 24); f.rotateY(PI / 2); f.rotateZ(-0.32); f.scale(1, 1.1, 0.98); f.translate(0.024, 0.756, 0); const n = cap(0.1, 0.06, 0.6); return mergeGeos([c, f, n]); })(),
    vest: mergeGeos([cap(0.15, 0.17, 0.33, 1.2, 1.34), (() => { const g = new T.TorusGeometry(0.108, 0.055, 8, 18); g.rotateX(PI / 2); g.translate(0.03, 0.585, 0); return g; })()]),
    arm: cap(0.05, 0.2, -0.13), fore: cap(0.042, 0.19, -0.13), hand: (() => { const g = sph(0.046, 9, 7); g.scale(0.8, 1.25, 0.6); g.translate(0, -0.3, 0); return g; })(),
    thigh: cap(0.078, 0.29, -0.2), shin: cap(0.057, 0.29, -0.2), shoe: (() => { const g = cap(0.05, 0.15, 0); g.rotateZ(PI / 2); g.translate(0.05, -0.42, 0); return g; })(),
  };
  const two = { arm: 1, fore: 1, hand: 1, thigh: 1, shin: 1, shoe: 1 }, IM = {}, grp = group(scene);
  for (const k in G) { const m = new T.InstancedMesh(G[k], mStd('#ffffff', { roughness: k === 'vest' ? 0.5 : 0.86, side: k === 'cloth' ? T.DoubleSide : T.FrontSide }), NMEN * (two[k] ? 2 : 1)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.raycast = () => {}; m.instanceMatrix.setUsage(T.DynamicDrawUsage); grp.add(m); IM[k] = m; }
  const SK = ['#e0b896', '#c99673', '#a97a58', '#7c4f36', '#d8a884', '#efcdb0', '#8d5b3e', '#cfa07c'], HA = ['#2a1c14', '#5a3d24', '#1a1512', '#17120f', '#8a6a42', '#6d5136', '#201713', '#3a2a1e'];
  const OUT = {
    desert: { s: ['#d8cfb8', '#b9c4cc', '#cbb58d', '#e3ddcf', '#a9b59b', '#c9a98a', '#d9d3c4', '#9fb0bd'], t: ['#7d6e55', '#5c6470', '#8b7a5c', '#6c6557'], extra: 'cloth', c: ['#e9e2d2', '#c8583c', '#d8c48c', '#4e7a93', '#efe9da', '#a8864e', '#dcd2b8', '#7f9466'] },
    arctic: { s: ['#c9342c', '#1f4f86', '#e07b1c', '#2e6b4b', '#7a2f63', '#d2a21b', '#32414f', '#b0392f'], t: ['#22282f', '#303a45', '#2a2f35', '#3c3f44'], extra: 'hood' },
    sea: { s: ['#4c6f9c', '#9b4a55', '#c9c4b6', '#4d7a60', '#6b5f8f', '#2f3b4c', '#b7683f', '#7fa3b8'], t: ['#2b3340', '#3d4048', '#55606e', '#6e5f4b'], extra: 'vest' },
    jungle: { s: ['#8c9a63', '#b8a47a', '#5e7f86', '#a4603f', '#c7bd9d', '#6d7d4c', '#7e8fa0', '#b98d4d'], t: ['#4b4a3a', '#3b4653', '#5f5541', '#35392e'], extra: '' },
  };
  let kit = '';
  function dress(place) { if (kit === place) return; kit = place; const o = OUT[place]; for (let i = 0; i < NMEN; i++) { const c = (k, h) => { const q = lin(h); if (two[k]) { IM[k].setColorAt(2 * i, q); IM[k].setColorAt(2 * i + 1, q); } else IM[k].setColorAt(i, q); }, s = o.s[i % 8], t = o.t[i % 4]; c('torso', s); c('arm', s); c('fore', s); c('head', SK[i]); c('hand', place === 'arctic' ? '#1b1e22' : SK[i]); c('hair', HA[i]); c('thigh', t); c('shin', t); c('shoe', place === 'arctic' ? '#3c3027' : '#26221e'); c('vest', '#f0b400'); c('cloth', (o.c || SK)[i]); c('hood', s); } for (const k in IM) IM[k].instanceColor.needsUpdate = true; }
  const B = new T.Matrix4(), L = new T.Matrix4(), M = new T.Matrix4(), M2 = new T.Matrix4(), Z = new T.Matrix4().makeScale(0, 0, 0), q1 = new T.Quaternion(), e1 = new T.Euler(), one = V(1, 1, 1), pp = V(0, 0, 0), sc = V(1, 1, 1);
  const rot = (x, y, z, ord) => q1.setFromEuler(e1.set(x, y, z, ord || 'YXZ'));
  // o: { y Hüfthöhe, lean vor (Grad), lie zurückgelegt (90 = auf dem Rücken), th, kn, ar, out, el je [links, rechts] in Grad }
  function set(i, x, y, z, yaw, o, F) {
    const lean = o.lean || 0, lie = o.lie || 0, fat = kit === 'arctic' ? 1.2 : 1, h = o.y === undefined ? 0.93 : o.y;
    B.compose(pp.set(x, y + h, z), rot(0, yaw, lie * DEG, 'YZX'), one); if (o.roll) B.multiply(L.makeRotationY(o.roll * DEG)); if (F) B.premultiply(F);
    M.multiplyMatrices(B, L.makeRotationZ(-lean * DEG)); const TO = M.clone(); IM.torso.setMatrixAt(i, M2.multiplyMatrices(TO, L.makeScale(fat, 1.02, fat)));
    IM.head.setMatrixAt(i, TO); const ex = o.bare ? '' : OUT[kit].extra; IM.hair.setMatrixAt(i, ex === 'hood' || ex === 'cloth' ? Z : TO); for (const k of ['hood', 'cloth', 'vest']) IM[k].setMatrixAt(i, ex === k ? TO : Z);
    for (let s = 0; s < 2; s++) { const sd = s ? 1 : -1, j = 2 * i + s, ar = (o.ar || [4, 4])[s], ou = (o.out || [5, 5])[s], el = (o.el || [12, 12])[s], th = (o.th || [0, 0])[s], kn = (o.kn || [0, 0])[s], sp = (o.sp || 3);
      M.multiplyMatrices(TO, L.compose(pp.set(0, 0.485, sd * 0.2 * (fat > 1 ? 1.12 : 1)), rot(-sd * ou * DEG, 0, ar * DEG, 'XYZ'), one)); IM.arm.setMatrixAt(j, M2.multiplyMatrices(M, L.makeScale(fat, 1, fat)));
      M.multiply(L.compose(pp.set(0, -0.27, 0), rot(0, sd * (o.in || 0) * DEG, el * DEG, 'YXZ'), one)); IM.fore.setMatrixAt(j, M2.multiplyMatrices(M, L.makeScale(fat, 1, fat))); IM.hand.setMatrixAt(j, M);
      M.multiplyMatrices(B, L.compose(pp.set(0, 0, sd * 0.09), rot(-sd * sp * DEG, 0, th * DEG, 'XYZ'), one)); IM.thigh.setMatrixAt(j, M2.multiplyMatrices(M, L.makeScale(fat, 1, fat)));
      M.multiply(L.compose(pp.set(0, -0.42, 0), rot(0, 0, -kn * DEG), one)); IM.shin.setMatrixAt(j, M2.multiplyMatrices(M, L.makeScale(fat, 1, fat))); IM.shoe.setMatrixAt(j, M); }
  }
  function hide(i) { for (const k in IM) if (two[k]) { IM[k].setMatrixAt(2 * i, Z); IM[k].setMatrixAt(2 * i + 1, Z); } else IM[k].setMatrixAt(i, Z); }
  const POSE = {
    steh: { ar: [6, 2], el: [14, 10] }, sitz: { y: 0.16, lean: 8, th: [62, 70], kn: [98, 112], ar: [42, 38], el: [38, 46], in: 18, sp: 8 }, lieg: { y: 0.13, lie: 88, th: [6, 34], kn: [4, 62], ar: [-4, 4], out: [16, 8], el: [2, 14], in: 30, sp: 5 }, seite: { y: 0.18, lie: 88, roll: 82, th: [44, 30], kn: [64, 50], ar: [30, 40], el: [70, 60], sp: 0 },
    stuhl: { y: 0.55, lean: -8, th: [80, 80], kn: [82, 82], ar: [28, 28], el: [50, 50], in: 14 }, insel: { y: 0.2, lean: 4, th: [80, 74], kn: [58, 40], ar: [34, 30], el: [62, 70], in: 24, sp: 5 }, knie: { y: 0.48, lean: 34, th: [80, 8], kn: [84, 96], ar: [66, 58], el: [20, 34] }, grab: { lean: 40, y: 0.86, th: [22, -8], kn: [26, 14], ar: [58, 44], el: [28, 40] }, spiegel: { ar: [8, 98], el: [14, 62], out: [6, -2] }, zeig: { ar: [6, 96], el: [10, 4], out: [6, 8] }, stern: { ar: [150, 150], out: [22, 22], el: [10, 10] },
    treib: { y: 0, lie: 34, th: [22, 14], kn: [28, 40], ar: [62, 62], out: [58, 58], el: [28, 28], sp: 8 }, help: { y: 0, lie: 22, th: [100, 100], kn: [112, 112], ar: [12, 18], out: [-4, -4], el: [98, 104], in: 72, sp: 0 }, rund: { y: 0, lie: 4, th: [22, 18], kn: [30, 34], ar: [66, 66], out: [44, 44], el: [18, 18], sp: 2 },
  };
  const walk = (ph, a) => { const s = Math.sin(ph) * a; return { y: 0.92, lean: 5, th: [s * 30, -s * 30], kn: [Math.max(0, -Math.cos(ph)) * 48 * a + 4, Math.max(0, Math.cos(ph)) * 48 * a + 4], ar: [-s * 28, s * 28], el: [22, 22] }; };
  const done = () => { for (const k in IM) IM[k].instanceMatrix.needsUpdate = true; };
  return { set, hide, done, dress, POSE, walk, grp, IM };
})();
