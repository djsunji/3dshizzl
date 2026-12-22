// Flug auf einer Druckfläche: Dejans A321neo (aus a321neo/src) folgt dem Tuch, die gestrichelte Linie hält die wahre Höhe des Starts.
const OWN = group(scene), OWN_IN = group(OWN); OWN.rotation.order = 'YXZ';
let A321 = null;
function makeOwn() {
  if (A321) return;
  try {
    A321 = window.makeA321(T, renderer, { srgb: false });
    A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 1 / 44.5; A321.ROOT.scale.setScalar(k); A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0); OWN_IN.add(A321.ROOT);
    // nach den durchscheinenden Flächen zeichnen, sonst liegt das Tuch über dem Flugzeug
    A321.ROOT.traverse(c => { if (!c.isMesh) return; c.renderOrder = 30; for (const m of [].concat(c.material)) if (!m.transparent) { m.transparent = true; m.depthWrite = true; } });
    A321.pose({ gear: 0, conf: 0 });
  } catch (e) { console.error('A321', e); A321 = {}; const m = mStd('#f2f4f7'); mesh(new T.CylinderGeometry(0.045, 0.045, 1, 12), m, OWN_IN, null, [0, 0, Math.PI / 2]); mesh(new T.BoxGeometry(0.14, 0.02, 0.8), m, OWN_IN); }
}
const TAS = 450, RUN = 36;
const FP = tubes(4), FREF = tubes(2.4), FDROP = tubes(3), FCURT = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#d6246e', transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }));
[FP, FREF, FDROP, FCURT].forEach((m, i) => { m.renderOrder = 14 + i; m.frustumCulled = false; scene.add(m); });
let FL = null, flKey = '';
const flY = (z) => Yz(S.lv, z);
function updFlight() {
  const on = S.mode === 'fly'; [FP, FREF, FDROP, FCURT, OWN].forEach(m => { m.visible = on; }); if (!on) return; makeOwn();
  const key = [F.key, S.lv, S.route].join(); if (key === flKey) return; flKey = key; FL = WX.flight(F, S.route, S.lv, TAS);
  const y0 = flY(FL.pts[0].z), a = FL.pts.map(q => V(X3(q.x), flY(q.z) + 0.3, Z3(q.n))), b = FL.pts.map(q => V(X3(q.x), y0 + 0.3, Z3(q.n)));
  FP.geometry = tubeGeo([{ p: a, c: '#d6246e' }], FP.geometry); FREF.geometry = tubeGeo([{ p: b, c: isDark() ? '#ffffff' : '#0e1b2c', a: 0.9, dash: 46 }], FREF.geometry);
  const p = [], ix = []; a.forEach((q, i) => { p.push(q.x, q.y, q.z, b[i].x, b[i].y, b[i].z); if (i) { const o = i * 2 - 2; ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } });
  FCURT.geometry.dispose(); FCURT.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)).setIndex(ix);
}
themeHooks.push(() => { flKey = ''; });
let FN = null;
function placeOwn(dt) {
  if (S.mode !== 'fly' || !FL) return; FN = WX.flightAt(FL, S.t / RUN);
  OWN.position.set(X3(FN.x), flY(FN.z) + 0.3, Z3(FN.n)); const d = camera.position.distanceTo(OWN.position); OWN.scale.setScalar(Math.max(0.6, d * PX.k * 82));
  const hd = Math.atan2(FL.ux, FL.uy) + FN.wca * DEG; OWN.rotation.set(0, Math.PI / 2 - hd, 0);
  if (A321 && A321.fans) { S.fan = (S.fan || 0) + dt * 9; for (const f of A321.fans) f.set(S.fan); }
}
