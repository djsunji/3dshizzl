// Der Gotthardpass aus gebirgsflug/ (echtes Gelände, echte Luftbilder): eine Cessna 172 fliegt von Göschenen nach Süden, die Wolken
// sinken. Das Gelände, die Flugrechnung und der Wald kommen beim Bauen aus gebirgsflug/src/js (Marke GOTTHARD).
let PW = null; const PASSG = group(scene); PASSG.visible = false;
function buildPass() {
  const scene = PASSG, SUN = PSUN, TH = { fog: '#c6d6e6' }, themeHooks = []; let dirty = true;
  /*GOTTHARD*/
  const sky = makeSky(PASSG), deck = makeDeck(PASSG, HI);
  TREES.im.material.color.setScalar(0.32);
  /* ---------- Cessna 172 ---------- */
  const own = group(PASSG); own.rotation.order = 'YXZ'; let prop = null, len = 0.0083;
  { const r = makeC172(T).root; r.rotation.z = 0; const pr = r.getObjectByName('propeller'); prop = pr ? pr.children[0] : null; r.traverse(o => { o.raycast = () => {}; }); r.scale.setScalar(0.001); r.updateMatrixWorld(true); const b = new T.Box3().setFromObject(r), c = b.getCenter(V(0, 0, 0)); r.position.sub(c); len = b.max.x - b.min.x; own.add(r); }
  /* ---------- Flug: ohne Umkehr bis in die Wolke, oder Umkehr ab Sekunde at ---------- */
  const W = { ws: 0, wd: 0, breeze: '' }, Y = ft => ft * FTK, memo = {};
  function run(at) {
    const key = at === undefined ? 'no' : Math.round(at * 2) / 2; if (memo[key]) return memo[key]; let k = -1, back = 0, alt = 8300;
    const F = fly({ way: passWay(45, 'right'), ft0: 8300, dT: 5, W, bank: 28, ias0: 90, tgt: (p, ft) => { k++; alt = Math.max(Math.min(8300, R.baseAt(k * DT) - 500), gFt(p.x, p.z) + 450); return alt; }, ias: () => 90, phase: () => 'go',
      rev: { at: () => key !== 'no' && k * DT >= key, bank: 35, ias: 75, dir: 0, tgt: 8000 }, stop: (p, ft, m, end) => end || (m === 'go' && k > 60 && ft > R.baseAt(k * DT) - 60) || (m === 'back' && ++back > 130) });
    if (F.rev >= 0) { const top = R.baseAt(F.rev * DT) - 250; for (let i = F.rev; i < F.FT.length; i++) F.FT[i] = Math.min(F.FT[i], Math.max(F.FT[F.rev], top)); }
    F.end = F.T[F.T.length - 1]; return memo[key] = F;
  }
  const w1 = (A, i, u) => A[i] + w180(A[i + 1] - A[i]) * u;
  function at(F, t) { const f = clamp(t / DT, 0, F.T.length - 1.001), i = Math.floor(f), u = f - i, m = A => lerp(A[i], A[i + 1], u); return { x: m(F.X), z: m(F.Z), ft: m(F.FT), g: m(F.G), hdg: w1(F.HDG, i, u), trk: w1(F.TRK, i, u), bank: m(F.BANK), gs: m(F.GS), i }; }
  const free = run(), END = free.end;
  /* ---------- Linien: geflogener Weg, Grenze am Taleingang, Passmarke ---------- */
  const trail = tubes(3.4), gate = tubes(3), mark = tubes(5); trail.renderOrder = 7; gate.renderOrder = mark.renderOrder = 6; PASSG.add(trail, gate, mark);
  const GZ = -5.4, gy = Y(R.PASSFT + R.GATE), gx = [-1.25, 2.1], pane = mesh(new T.PlaneGeometry(gx[1] - gx[0], Y(R.GATE)), new T.MeshBasicMaterial({ color: '#16a34a', transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }), PASSG, [(gx[0] + gx[1]) / 2, gy - Y(R.GATE) / 2, GZ]); pane.renderOrder = 5;
  { const a = V(gx[0], gy, GZ), b = V(gx[1], gy, GZ), c = V(gx[1], Y(R.PASSFT), GZ), d = V(gx[0], Y(R.PASSFT), GZ); tubeGeo([{ p: seg(a, b, 20), c: '#3ddc7f' }, { p: seg(b, c, 10), c: '#ffffff', a: 0.7 }, { p: seg(d, c, 20), c: '#ff5a66' }, { p: seg(a, d, 10), c: '#ffffff', a: 0.7 }], gate.geometry); }
  const PP = V(PASS.x, hAt(PASS.x, PASS.z), PASS.z); tubeGeo([{ p: seg(PP, PP.clone().add(V(0, 0.75, 0)), 12), c: '#ff4d9d' }], mark.geometry);
  const SPOTS = [[-1.6, 3.1, 5.6], [2.6, 3.3, -6.6], [-5.4, 3.4, -2.2], [4.6, 3.5, 6.8]];
  let trK = '';
  const o = { own, sky, deck, run, at, END, PP, hAt, len, gate, pane, mark, DT, gy, GZ,
    dist: p => Math.hypot(p.x - PASS.x, p.z - PASS.z),
    // a: Lage aus at(); base in ft (0 = keine Decke); view für die Durchsicht von oben
    place(a, base, view, t, dt) {
      own.position.set(a.x, Y(a.ft), a.z); own.rotation.set(a.bank * DEG, (90 - a.hdg) * DEG, 0.03); own.visible = view !== 'pilot'; if (own.visible) upScale(own, len, view === 'over' ? 60 : 95); if (prop) prop.rotation.x += dt * 40;
      const vis = base ? R.visAt(base) : 45, dk = base ? smooth(R.gapOf(base), 4200, 400) : 0; terrU.uFogD.value = sky ? 0.42 / vis : 0; terrU.uNight.value = 0.3 * dk; const fc = lin3('#c6d6e6', '#aab4bf', dk); terrU.uFog.value.copy(fc); sky.uHazeC.value.copy(fc); sky.uHor.value.copy(fc); sky.uHaze.value = base ? lerp(0.35, 1, dk) : 0;
      if (deck) { deck.mesh.visible = !!base; if (base) { deck.set(Y(base), view === 'over' ? 0.9 : 1); deck.U.uCov.value = lerp(0.56, 1, smooth(base, 11200, 9300)); deck.U.uHole.value.set(a.x, a.z, view === 'over' ? 3.6 : 0); deck.U.uFog.value.copy(fc); deck.U.uFogD.value = terrU.uFogD.value; deck.U.uGrey.value = dk; deck.U.uT.value = t; } }
      terrLod(); TREES.step(camera.position);
    },
    trail(F, t) { const n = Math.floor(t / DT), k = F.rev + '|' + Math.floor(n / 4); if (k === trK) return; trK = k; const p = [], q = []; for (let i = 0; i <= Math.min(n, F.X.length - 1); i += 3) (F.rev >= 0 && i > F.rev ? q : p).push(V(F.X[i], Y(F.FT[i]), F.Z[i])); if (q.length && p.length) q.unshift(p[p.length - 1]); tubeGeo([{ p, c: '#ff4d9d', a: 0.25, a1: 1 }, { p: q, c: '#3ddc7f' }].filter(l => l.p.length > 1), trail.geometry); trail.visible = p.length > 1; },
    // vier Blicke zum Pass für «How far is the pass?»
    spot(i) { const q = SPOTS[i], y = Math.max(q[1], hAt(q[0], q[2]) + 0.35), p = V(q[0], y, q[2]); return { p, d: p.distanceTo(PP) }; },
    lines(g, m, tr) { gate.visible = pane.visible = g; mark.visible = m; if (!tr) trail.visible = false; },
  };
  return o;
}
const _c1 = new T.Color(), _c2 = new T.Color(), lin3 = (a, b, u) => _c1.set(a).lerp(_c2.set(b), u);
