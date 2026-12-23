// Zeichen im Bild: Spuren der Flügelspitzen, Kräfte beim Schieben, der vergrösserte Kreisel mit Rechner und Leitung zu den Rudern (GY),
// der Flügelschnitt mit Überschallgebiet, Stoss und Druckpunkt (WS), und die Wegansicht mit Geisterbildern (PATH).
const SCALE_T = 14;                                                       // Spuren: 1 Sekunde = 14 m im Bild
const trail = tubes(3.6), trail2 = tubes(2.2); scene.add(trail, trail2);
const _q = new T.Quaternion(), _v = V(0, 0, 0);
function drawTrails(s, on, len) {
  trail.visible = trail2.visible = on; if (!on) return; const H = s.hist, n = H.length, c = SCALE_T / s.V, b = SPANW.yd / 2 - 0.6, L = [[], [], []], ends = [V(-20, 3.4, b), V(-20, 3.4, -b), V(-37, 1, 0)];
  const add = h => { quatE(_q, h.ph, h.ps, h.th); ends.forEach((e, j) => L[j].push(_v.copy(e).applyQuaternion(_q).add(V((h.p[0] - s.pos[0]) * c, 0, (h.p[2] - s.pos[2]) * c)).clone())); };
  for (let i = Math.max(0, n - len * 10); i < n; i++) add(H[i]); add({ ph: s.ph, ps: s.ps, th: s.th, p: s.pos }); if (L[0].length < 3) { trail.visible = trail2.visible = false; return; }
  tubeGeo([{ p: L[0], c: '#12b76a', a: 0.05, a1: 0.95 }, { p: L[1], c: '#f04438', a: 0.05, a1: 0.95 }], trail.geometry); tubeGeo([{ p: L[2], c: '#ffffff', a: 0.0, a1: 0.8 }], trail2.geometry);
}
/* ---------- Warum die Pfeilung giert und rollt: Auftrieb links und rechts, Wind, Kraft am Seitenleitwerk ---------- */
const aLL = arrow('#f04438', 0.42), aLR = arrow('#12b76a', 0.42), aFin = arrow('#f59e0b', 0.36), aWind = arrow('#38bdf8', 0.42); scene.add(aLL, aLR, aFin, aWind);
const TIP = { l: V(0, 0, 0), r: V(0, 0, 0), f: V(0, 0, 0), w: V(0, 0, 0), cp: V(0, 0, 0), cg: V(0, 0, 0), sh: V(0, 0, 0), sup: V(0, 0, 0), rU: V(0, 0, 0), rL: V(0, 0, 0) }, WK = 3;
function drawWhy(s, on) {
  aLL.visible = aLR.visible = aFin.visible = aWind.visible = on; if (!on) return; const G = AP.yd.G, w = (x, y, z) => G.localToWorld(V(x, y, z)), up = V(0, 1, 0).applyQuaternion(G.quaternion), be = s.b + s.gust, d = clamp(-s.f.Lb * be / 0.22, -0.8, 0.8), L = 11;
  // Schieben nach rechts (β +, Wind von rechts): rechter Flügel trägt mehr, das Flugzeug rollt nach links
  const a = w(-6, 2.6, 18), b = w(-6, 2.6, -18), l1 = L * (1 + d), l2 = L * (1 - d); aLR.set(a, up, l1); aLL.set(b, up, l2); TIP.r.copy(a).addScaledVector(up, l1 + 1); TIP.l.copy(b).addScaledVector(up, l2 + 1);
  const f = w(-32, 10, 0), k = -be / (6 * DEG), side = V(0, 0, 1).applyQuaternion(G.quaternion); aFin.set(f, side.clone().multiplyScalar(k < 0 ? -1 : 1), Math.max(0.02, Math.min(20, Math.abs(k) * 14))); aFin.visible = Math.abs(k) > 0.05; TIP.f.copy(f).addScaledVector(side, k * 14).add(V(0, 1.4, 0));
  const an = be * WK, dir = V(-Math.cos(an), 0, -Math.sin(an)).applyQuaternion(G.quaternion), n = w(41, 0, 0); aWind.set(n.clone().addScaledVector(dir, -24), dir, 22); TIP.w.copy(n).addScaledVector(dir, -24).add(V(0, 1.5, 0));
}

/* ---------- Der Weg des Signals: Wendekreisel, Rechner, Leitung, Stellmotoren (im Rahmen der 747) ---------- */
const GY = (() => {
  const g = new T.Group(); g.visible = false; const steel = mStd('#d3d9e0', { metalness: 0.85, roughness: 0.24 }), brass = mStd('#d9a13a', { metalness: 0.65, roughness: 0.32 }), dark = mStd('#27324a', { roughness: 0.5 }), blue = mStd('#1d6fe0', { roughness: 0.4 }), org = mStd('#f59e0b', { roughness: 0.45 }), grn = mStd('#12b76a', { roughness: 0.4 });
  const W = (X, y, z) => V(CG.yd - X, y, z || 0), GP = W(47.5, 10.2, 0), CP = W(56, 10.2, 0), cylX = (r, l, m, par, p) => mesh(new T.CylinderGeometry(r, r, l, 26), m, par, p, [0, 0, Math.PI / 2]), cylZ = (r, l, m, par, p) => mesh(new T.CylinderGeometry(r, r, l, 40), m, par, p, [Math.PI / 2, 0, 0]);
  // Kreisel: Läufer dreht um die Querachse (z), der Rahmen kippt um die Längsachse (x), Federn halten ihn zurück
  const gy = group(g, [GP.x, GP.y, GP.z]); mesh(new T.BoxGeometry(6.6, 0.3, 4.6), dark, gy, [0, -3.1, 0]); for (const q of [-1, 1]) { mesh(new T.BoxGeometry(0.34, 3.2, 0.7), dark, gy, [q * 2.95, -1.4, 0]); cylX(0.34, 0.42, steel, gy, [q * 2.95, 0.1, 0]); }
  const gim = group(gy, [0, 0.1, 0]), ring = new T.Shape(); ring.absellipse(0, 0, 2.55, 2.3, 0, TAU); const ho = new T.Path(); ho.absellipse(0, 0, 2.25, 2.0, 0, TAU); ring.holes.push(ho); const rg = new T.ExtrudeGeometry(ring, { depth: 0.34, bevelEnabled: false, curveSegments: 40 }); rg.translate(0, 0, -0.17); rg.rotateX(Math.PI / 2); mesh(rg, blue, gim);
  for (const q of [-1, 1]) cylX(0.14, 0.7, steel, gim, [q * 2.72, 0, 0]); cylZ(0.12, 4.3, steel, gim, [0, 0, 0]); const rot = group(gim); cylZ(1.62, 0.62, brass, rot, [0, 0, 0]); cylZ(1.25, 0.7, mStd('#b9822a', { metalness: 0.6, roughness: 0.4 }), rot, [0, 0, 0]); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(new T.CylinderGeometry(0.17, 0.17, 0.76, 14), steel, rot, [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0], [Math.PI / 2, 0, 0]); }
  const spr = [-1, 1].map(q => { const m = new T.Mesh(new T.BufferGeometry(), steel); gy.add(m); return { m, q }; });
  function springs(a) { spr.forEach(o => { const z = o.q * 1.7, A = V(1.5, -2.95, z), B = V(1.5, 0.1 + z * -Math.sin(a), z * Math.cos(a)), P = []; for (let i = 0; i <= 84; i++) { const u = i / 84, w = u * 7 * TAU, r = u < 0.05 || u > 0.95 ? 0.02 : 0.2; P.push(A.clone().lerp(B, u).add(V(Math.cos(w) * r, 0, Math.sin(w) * r))); } o.m.geometry.dispose(); o.m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(P), 150, 0.05, 5); }); }
  // Zeiger und Skala vorn am Kreisel
  const arcP = []; for (let i = 0; i <= 24; i++) { const a = -0.7 + 1.4 * i / 24; arcP.push(V(-3.35, Math.cos(a) * 3.3, Math.sin(a) * 3.3)); } mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arcP), 40, 0.07, 6), mStd('#ffffff', { roughness: 0.5 }), gy); for (const a of [-0.6, 0, 0.6]) mesh(new T.BoxGeometry(0.1, 0.5, 0.12), mStd('#ffffff'), gy, [-3.35, Math.cos(a) * 3.55, Math.sin(a) * 3.55], [a, 0, 0]);
  const ptr = group(gy, [0, 0.1, 0]); mesh(new T.BoxGeometry(0.12, 3.1, 0.16), org, ptr, [-3.3, 1.5, 0]);
  // Rechner mit Schirm
  const SCR = canvasTex(512, 320); SCR.t.encoding = T.sRGBEncoding; const cp = group(g, [CP.x, CP.y, CP.z]); mesh(new T.BoxGeometry(6.4, 4.6, 2.6), dark, cp, [0, -0.9, 0]); const pl = mesh(new T.PlaneGeometry(5.9, 3.69), new T.MeshBasicMaterial({ map: SCR.t, toneMapped: false }), cp, [0, -0.72, 1.32]); void pl;
  // Stellmotoren an den beiden Rudern (Drehachsen aus dem Flugzeug), Leitungen mit laufendem Signal
  const acts = [], sig = flowTubes(5.5, 1.1), wire = tubes(2.4); g.add(wire, sig); let built = false, t0 = 0;
  function build() {
    built = true; AP.yd.G.add(g); const R = AP.yd.B.ANIM.rud, mid = p => { const c = p.A.clone().add(p.C || p.A); return c; }; void mid;
    [1, 0].forEach(i => { const p = R[i], a = p.A, h = i ? 3.0 : 2.0, ax = p.ax, H = V(CG.yd - (a.x + ax.x * h), a.y + ax.y * h, 0.0), o = group(g, [H.x + 2.5, H.y, 0.85]); cylX(0.34, 1.5, org, o, [0, 0, 0]); const rod = group(o); cylX(0.13, 1.5, steel, rod, [-1.2, 0, 0]); mesh(new T.SphereGeometry(0.24, 16, 12), steel, rod, [-1.95, 0, 0]); acts[i] = { o, rod, H }; });
    paths();
  }
  const P = { a: [], b: [] }; function paths() {
    const bus = [V(GP.x - 3.3, GP.y - 2.6, 0.6), V(CP.x + 3.2, CP.y - 1.6, 0.6)], fr = V(CP.x - 3.2, CP.y - 1.6, 0.8), mk = i => { const h = acts[i].o.position; return new T.CatmullRomCurve3([fr, V((fr.x + h.x) / 2 + 1, (fr.y * 2 + h.y) / 3, 1.0), V(h.x + 3, h.y, 1.0), V(h.x + 0.8, h.y, 0.9)]).getPoints(40); }; P.a = seg(bus[0], bus[1], 12); P.b = [mk(1), mk(0)];
  }
  let lastK = '';
  function wires(s) {
    const k = [s.up, s.lo, isDark()].join(); if (k === lastK) return; lastK = k; tubeGeo([{ p: P.a, c: '#7dd3fc', a: 0.9 }, { p: P.b[0], c: s.up ? '#ffb020' : '#7b8798', a: 0.9 }, { p: P.b[1], c: s.lo ? '#ffb020' : '#7b8798', a: 0.9 }], wire.geometry);
    const L = [{ p: P.a, c: '#e0f2fe', a: 1 }]; if (s.up) L.push({ p: P.b[0], c: '#ffe08a', a: 1 }); if (s.lo) L.push({ p: P.b[1], c: '#ffe08a', a: 1 }); tubeGeo(L.map(l => Object.assign(l, { dash: 5 })), sig.geometry);
  }
  function screen(s) {
    const c = SCR.g, H = s.hist, W_ = 512, Hh = 320, n = 140; c.fillStyle = '#07101d'; c.fillRect(0, 0, W_, Hh); c.font = '700 26px Inter, Arial'; c.textBaseline = 'middle'; const lane = (y, name, col, f, k) => { c.strokeStyle = '#26364f'; c.lineWidth = 2; c.beginPath(); c.moveTo(16, y); c.lineTo(W_ - 16, y); c.stroke(); c.fillStyle = col; c.textAlign = 'left'; c.fillText(name, 18, y - 58); c.strokeStyle = col; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); const i0 = Math.max(0, H.length - n); for (let i = i0; i < H.length; i++) { const x = W_ - 16 - (H.length - 1 - i) / n * (W_ - 32), v = clamp(f(H[i]) * k, -46, 46); if (i === i0) c.moveTo(x, y - v); else c.lineTo(x, y - v); } c.stroke(); };
    lane(92, 'Yaw rate', '#7dd3fc', h => h.r, 16); lane(246, s.up || s.lo ? 'Rudder command' : 'Dampers OFF', s.up || s.lo ? '#ffb020' : '#ff6b76', h => h.cm, 16); SCR.t.needsUpdate = true;
  }
  return { g, GP, CP, acts, show(v) { if (v && !built) build(); g.visible = v; }, pose(s) {
    if (!g.visible) return; const a = clamp(s.r / DEG * 11, -36, 36) * DEG; gim.rotation.x = a; ptr.rotation.x = a; springs(a); wires(s); const now = performance.now(); if (now - t0 > 90 || now < t0) { t0 = now; screen(s); }
    acts[1].rod.position.x = clamp(s.dU / DEG, -8, 8) * 0.13; acts[0].rod.position.x = clamp(s.dL / DEG, -8, 8) * 0.13;
  }, spin(dt) { if (g.visible) { rot.rotation.z -= dt * 7; sig.material.uniforms.uT.value += dt; } } };
})();

/* ---------- Flügelschnitt der 737 neben dem Flugzeug: Überschallgebiet, Verdichtungsstoss, Druckpunkt ---------- */
const WS = (() => {
  const g = new T.Group(); g.visible = false; const CH = 9, mat = c => new T.MeshStandardMaterial({ color: lin(c), roughness: 0.45, metalness: 0.1, emissive: lin(c), emissiveIntensity: 0.05, side: T.DoubleSide });
  const th = u => 5 * 0.115 * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u ** 3 - 0.1036 * u ** 4), cam = u => 0.055 * u * (1 - u) * (0.6 + 0.8 * u), X = u => (0.25 - u) * CH, top = u => (cam(u) + th(u)) * CH, bot = u => (cam(u) - th(u)) * CH;
  const sh = new T.Shape(); for (let i = 0; i <= 40; i++) { const u = (i / 40) ** 1.8; if (i) sh.lineTo(X(u), top(u)); else sh.moveTo(X(0), 0); } for (let i = 40; i >= 0; i--) { const u = (i / 40) ** 1.8; sh.lineTo(X(u), bot(u)); } const eg = new T.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: false }); eg.translate(0, 0, -0.55); mesh(eg, mat('#2a5c9c'), g);
  const flow = flowTubes(2.6, 0.85); g.add(flow); const sup = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin('#ff7a45'), transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })), wake = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: lin('#5b6778'), transparent: true, opacity: 0.45, side: T.DoubleSide, depthWrite: false })), shock = tubes(7), shock2 = tubes(3); g.add(sup, wake, shock, shock2);
  const aL = arrow('#1d6fe0', 0.17), aM = arrow('#e0364b', 0.12); g.add(aL, aM); const ball = (() => { const k = canvasTex(64, 64), c = k.g; c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 30, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.moveTo(32, 32); c.arc(32, 32, 26, 0, Math.PI / 2); c.moveTo(32, 32); c.arc(32, 32, 26, Math.PI, Math.PI * 1.5); c.fill(); c.lineWidth = 4; c.strokeStyle = '#111'; c.beginPath(); c.arc(32, 32, 28, 0, TAU); c.stroke(); const m = new T.Sprite(new T.SpriteMaterial({ map: k.t, depthTest: false })); m.scale.setScalar(0.85); m.renderOrder = 20; g.add(m); m.position.set(X(0.22), 0.1, 0.7); return m; })();
  let key = '', att = false;
  const area = (geo, U, f0, f1) => { const P = [], I = []; U.forEach((u, i) => { P.push(X(u), f0(u), 0.62, X(u), f1(u), 0.62); if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setIndex(I); geo.computeBoundingSphere(); };
  return { g, ball, show(v) { if (v && !att) { att = true; g.position.set(0.6, 0.2, 19); AP.mt.G.add(g); } g.visible = v; }, pose(s, cl) {
    if (!g.visible) return; const M = Math.round(s.M * 400) / 400, cp = Math.round(cpOf(s.M, cl) * 500) / 500, k = M + '|' + cp; const w = v => g.localToWorld(v); if (k !== key) {
      key = k; const xs = shockAt(M), on = xs > 0, hh = on ? CH * (0.03 + 0.34 * clamp((M - 0.70) / 0.16, 0, 1)) : 0, x0 = 0.07, dome = u => top(u) + hh * Math.pow(Math.max(0, (u - x0) / (xs - x0)), 0.6) * (1 - 0.12 * Math.pow((u - x0) / (xs - x0), 4));
      sup.visible = shock.visible = shock2.visible = on && hh > 0.35; if (sup.visible) { const U = [...Array(29)].map((_, i) => x0 + (xs - x0) * i / 28); area(sup.geometry, U, top, dome); tubeGeo([{ p: seg(V(X(xs), top(xs), 0.66), V(X(xs) + 0.12 * hh, dome(xs) + hh * 0.12, 0.66), 10), c: '#ffffff', a: 1 }], shock.geometry); tubeGeo([{ p: seg(V(X(xs) - 0.12, top(xs), 0.7), V(X(xs) - 0.12 + 0.12 * hh, dome(xs) + hh * 0.12, 0.7), 10), c: '#e0364b', a: 1 }], shock2.geometry); TIP._sh = [X(xs) + 0.12 * hh, dome(xs) + hh * 0.2]; TIP._su = [X((x0 + xs) / 2 - 0.05), top(0.3) + hh * 0.5]; }
      const sep = clamp((M - 0.80) / 0.08, 0, 1); wake.visible = sep > 0.05; if (wake.visible) { const U = [...Array(21)].map((_, i) => xs + (1.35 - xs) * i / 20); area(wake.geometry, U, u => u < 1 ? top(u) : top(1) - (u - 1) * 0.5, u => (u < 1 ? top(u) : top(1)) + sep * 1.1 * Math.pow((u - xs) / (1.35 - xs), 0.7)); }
      const L = []; for (const y0 of [-3.6, -2.5, -1.5, 0.35, 1.2, 2.1, 3.2, 4.5]) { const p = []; for (let i = 0; i <= 60; i++) { const u = -0.75 + 2.5 * i / 60, uu = clamp(u, 0.0, 1), e = Math.exp(-(((u - 0.42) / 0.62) ** 2)), se = u > xs && on ? sep * 0.5 * ss_(u, xs, 1.1) : 0; const w = ss_(u, -0.45, 0.16) * (u > 1 ? 1 - ss_(u, 1, 1.5) : 1), in_ = u >= 0 && u <= 1; p.push(V(X(u), y0 > 0 ? Math.max(y0 * (1 - 0.18 * e) + top(Math.max(uu, 0.12)) * w + se * Math.exp(-y0 / 3), in_ ? top(uu) + 0.12 : -9) : y0 * (1 - 0.1 * e) + bot(clamp(uu, 0.12, 0.9)) * 0.7 * w, 0)); } L.push({ p, c: '#38bdf8', a: 0.85, dash: 9 }); } tubeGeo(L, flow.geometry);
      aL.set(V(X(cp), top(cp) * 0.6, 0.75), V(0, 1, 0), 4.6); const d = (cp - 0.22) * CH; aM.set(V(X(0.22), -2.1, 0.75), V(-1, 0, 0), Math.max(0.05, d)); aM.visible = d > 0.15; TIP._cp = [X(cp), top(cp) * 0.6 + 4.9];
    }
    TIP.cp.copy(w(V(TIP._cp[0], TIP._cp[1], 0.75))); TIP.cg.copy(w(V(X(0.22), -1.35, 0.7))); if (TIP._sh) { TIP.sh.copy(w(V(TIP._sh[0], TIP._sh[1], 0.7))); TIP.sup.copy(w(V(TIP._su[0], TIP._su[1], 0.7))); }
  }, get shock() { return shock.visible; }, step(dt) { if (g.visible) flow.material.uniforms.uT.value += dt; } };
})();
/* ---------- Pfeile am Leitwerk der 737: Bruchteil des Ruders, das der Mach trim übernimmt ---------- */
const aTail = arrow('#e0364b', 0.13); scene.add(aTail);
function drawTail(s, on) { aTail.visible = on; if (!on) return; const G = AP.mt.G, k = (s.mt + s.de) * 0.9, a = G.localToWorld(V(CG.mt - 28.7, 0.8, 3.4)), up = V(0, 1, 0).applyQuaternion(G.quaternion); aTail.set(a, up.multiplyScalar(k < 0 ? 1 : -1), Math.max(0.02, Math.min(6, Math.abs(k)))); aTail.visible = Math.abs(k) > 0.12; TIP.tl = a.clone().addScaledVector(up, Math.min(6, Math.abs(k)) + 0.6); }

/* ---------- Wegansicht (737): ganzer Flug von der Seite mit Geisterbildern ---------- */
const GHOST_N = 40; let GHOST = null;
function makeGhost() {
  if (GHOST) return; const A = plane('mt'); A.G.position.set(0, 0, 0); A.G.quaternion.identity(); A.G.updateMatrixWorld(true); const P = [], N = [], v = V(0, 0, 0), n3 = new T.Matrix3();
  for (const id of ['rumpf', 'radom', 'verkleidung', 'fluegel', 'sharklet', 'klappen', 'vorfluegel', 'querruder', 'hoehenleitwerk', 'hoehenruder', 'seitenleitwerk', 'seitenruder', 'gondel']) {
    const c = A.B.byId[id]; if (!c) continue; c.g.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.normal) return; const ms = Array.isArray(o.material) ? o.material[0] : o.material; if (ms.transparent && ms.map) return; const g = o.geometry, p = g.attributes.position, q = g.attributes.normal, ix = g.index, cnt = ix ? ix.count : p.count; n3.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < cnt; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, k).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z); v.fromBufferAttribute(q, k).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); GHOST = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0.05, side: T.DoubleSide }), GHOST_N); GHOST.frustumCulled = false; GHOST.count = 0; GHOST.setColorAt(0, new T.Color('#fff')); PATH.G.add(GHOST);
}
const stateCol = h => h.M > AC7.MMO ? '#ff3b47' : h.M > 0.80 ? '#ffb020' : '#19b35b';
const PATH = (() => {
  const G = group(scene), rib = tubes(4.6), aux = tubes(1.8); G.add(rib, aux); G.visible = false; const c = V(0, 3000, 0), YK = 3; let y0_ = 0; const px = p => [p[0], y0_ + (p[1] - y0_) * YK, p[2]], pt = t => Math.atan(YK * Math.tan(t)), box = { x0: 0, x1: 1, y0: 0, y1: 1 }, m4 = new T.Matrix4(), q = new T.Quaternion(), sc = V(1, 1, 1), col = new T.Color(); let t0 = -1e9, dist = 2500; const start = V(0, 0, 0), end = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  function bounds(dt) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const add = q => { const p = px(q); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }; y0_ = SIMS[0].hist[0].p[1]; SIMS.forEach(s => { s.hist.forEach(h => add(h.p)); add(s.pos); }); Object.assign(box, { x0, x1, y0, y1 });
    const k = dt ? 1 - Math.exp(-dt / 0.5) : 1, th = Math.tan(camera.fov * DEG / 2), w = Math.max(x1 - x0, 1600), h = Math.max(y1 - y0, 420), d = Math.max(w * (isPhone() ? 0.6 : 0.72) / (th * camera.aspect), h * 0.95 / th) * 1.1; c.x += ((x0 + x1) / 2 - c.x) * k; c.y += ((y0 + y1) / 2 - c.y) * k; const d1 = dist; dist += (d - dist) * k; return dist / d1;
  }
  return { G, c, start, end, bounds, get dist() { return dist; }, show(v) { if (v) makeGhost(); G.visible = v; }, dirty() { t0 = -1e9; }, draw(now) {
    G.position.set(-c.x, -c.y, -c.z); if (now - t0 < 180 && now >= t0) return; t0 = now; const one = SIMS.length === 1, L = [], A = []; let n = 0; const k = dist * Math.tan(camera.fov * DEG / 2) * 2 * camera.aspect * (isPhone() ? 0.09 : 0.06) / SPANW.mt, put = (h, cc) => { if (n >= GHOST_N) return; quatE(q, 0, 0, pt(h.th)); m4.compose(V(...px(h.p)), q, sc.setScalar(k)); GHOST.setMatrixAt(n, m4); GHOST.setColorAt(n, col.copy(lin(cc))); n++; };
    SIMS.forEach((s, i) => { const H = s.hist; if (H.length < 2) return; let run = [], cc = ''; H.forEach(h => { const cj = one ? stateCol(h) : TC(i), p = V(...px(h.p)); if (cj !== cc && run.length) { run.push(p); L.push({ p: run, c: cc, a: 0.95 }); run = []; } cc = cj; run.push(p); }); run.push(V(...px(s.pos))); if (run.length > 1) L.push({ p: run, c: cc, a: 0.95 });
      const T_ = H[H.length - 1].t - H[0].t, gap = Math.max(one ? 5 : 8, T_ / (one ? 8 : 5)); let nx = H[0].t; H.forEach(h => { if (h.t >= nx && H[H.length - 1].t - h.t > gap * 0.7) { put(h, one ? stateCol(h) : TC(i)); nx = h.t + gap; } }); put({ p: s.pos, th: s.th }, one ? stateCol(H[H.length - 1]) : TC(i)); end[i].set(...px(s.pos)).sub(c).add(V(0, k * (one || s.pos[1] > Math.min(...SIMS.map(q => q.pos[1])) + 1 ? 7 : -16), 0)); });
    const a = SIMS[0].hist[0].p; A.push({ p: seg(V(box.x0 - 60, a[1], a[2]), V(box.x1 + 60, a[1], a[2]), 20), c: '#ffffff', a: 0.75, dash: 46 }); start.set(a[0], a[1], a[2]).sub(c); GHOST.count = n; GHOST.instanceMatrix.needsUpdate = true; if (GHOST.instanceColor) GHOST.instanceColor.needsUpdate = true; tubeGeo(L, rib.geometry); tubeGeo(A, aux.geometry);
  } };
})();
