// Acht gläserne Menschen (gemeinsam/glasmensch.js) auf den Sitzen der H145: angeschnallt, beim Ausstieg unter Wasser, an der Oberfläche, beim Umsteigen in die Inseln.
// Jede Bewegung ist eine Reihe von Schritten [Beginn, Ende, Ziel]; ein Ziel steht im Rahmen des Rumpfs (b), der Insel (r) oder des Wassers (w).
const PK = 0.93, GMX = makeGlasmensch(T, { low: true, linear: true }), LEUTE = SEATS.map((s, i) => { const p = GMX.person({ tint: i === ME ? '#ff7db4' : i < 2 ? '#8fbcf2' : '#ffab6b', belt: true }); p.scale.setScalar(PK); p.userData.mat.u.uA.value = 0.42; scene.add(p); return { p, i, s, w: weste(p), a: atemgeraet(p), q: new T.Quaternion(), pos: V(0, 0, 0) }; });
/* ---------- Haltungen als Gelenkwinkel ---------- */
const HAL = (() => {
  const m = GMX.person({}), u = m.userData, P = (x, y, z) => ({ x, y, z }), lies = () => ({ lean: u.up.rotation.z, hd: u.hd.rotation.z, sh: u.arms.map(a => a.sh.quaternion.clone()), el: u.arms.map(a => a.el.rotation.z), hip: u.legs.map(l => [l.hip.rotation.y, l.hip.rotation.z]), kn: u.legs.map(l => l.kn.rotation.z) });
  const mk = (o, L) => { GMX.pose(m, Object.assign({ lean: 0, head: [0, 0, 0], feet: [P(0.44, -0.44, -0.1), P(0.44, -0.44, 0.1)] }, o)); const r = lies(); if (L) { r.hip = L.map(l => [l[2] || 0, l[0]]); r.kn = L.map(l => l[1]); } return r; }, G2 = -PI / 2;
  const ru = P(0.3, 0.16, 0), H = {
    sit: mk({ hands: [P(0.34, 0.13, -0.12), P(0.34, 0.13, 0.12)] }), brace: mk({ hands: [P(0.2, 0.42, 0.1), P(0.2, 0.45, -0.1)], head: [0, 0, -0.5], lean: 0.06 }),
    reachR: mk({ hands: [P(0.17, 0.14, 0.02), P(0.3, 0.42, 0.42)] }), reachL: mk({ hands: [P(0.3, 0.42, -0.42), P(0.17, 0.14, -0.02)] }),
    swim: mk({ hands: [P(0.12, 1.05, -0.2), P(0.12, 1.05, 0.2)], out: 0.2 }, [[G2 + 0.25, 1.2], [G2 - 0.1, 1.45]]), tread: mk({ hands: [P(0.36, 0.42, -0.36), P(0.36, 0.42, 0.36)], head: [0, 0, 0.15] }, [[-0.9, 0.7], [-1.2, 0.9]]),
    duck: mk({ hands: [P(0.4, 0.55, -0.3), P(0.4, 0.55, 0.3)], lean: 0.35 }, [[-0.75, 0.75], [-1.05, 1.0]]), step: mk({ hands: [P(0.42, 0.5, -0.25), P(0.42, 0.5, 0.25)], lean: 0.2 }, [[-0.7, 0.6], [-1.45, 1.2]]),
    raft: mk({ hands: [P(0.34, 0.2, -0.22), P(0.34, 0.2, 0.22)], lean: -0.12, feet: [P(0.62, -0.02, -0.12), P(0.62, -0.02, 0.12)] }) }; return H;
})();
const _q0 = new T.Quaternion(), _m4 = new T.Matrix4(), _z = V(0, 0, 0), _uu = V(0, 0, 0), _ff = V(0, 0, 0);
function haltung(p, a, b, k, schlag) {
  const u = p.userData, L = (x, y) => x + (y - x) * k; u.up.rotation.z = L(a.lean, b.lean); u.hd.rotation.z = L(a.hd, b.hd); u.arms.forEach((m, i) => { m.sh.quaternion.copy(a.sh[i]).slerp(b.sh[i], k); m.el.rotation.z = L(a.el[i], b.el[i]); }); u.legs.forEach((m, i) => { m.hip.rotation.order = 'YZX'; const w = schlag * (i ? 1 : -1); m.hip.rotation.set(0, L(a.hip[i][0], b.hip[i][0]), L(a.hip[i][1], b.hip[i][1]) + w); m.kn.rotation.z = L(a.kn[i], b.kn[i]) - Math.abs(w) * 0.4; });
}
// Drehung aus Kopfrichtung u und Blickrichtung f
const dreh = (u, f) => { _uu.set(...u).normalize(); _ff.set(...f); _ff.addScaledVector(_uu, -_ff.dot(_uu)).normalize(); _z.crossVectors(_ff, _uu); return new T.Quaternion().setFromRotationMatrix(_m4.makeBasis(_ff, _uu, _z)); };
const ziel = (fr, p, u, f, h) => ({ fr, p, q: dreh(u, f), h });
const sitzPl = s => ziel('b', [s.x - 0.1 * s.d, 1.355, s.z], [0, 1, 0], [s.d, 0, 0], 'sit');
/* ---------- Schritte ---------- */
function schritte(e) {
  const s = e.s, d = s.d, M = [], z0 = sitzPl(s), L = o => Object.assign({}, z0, o); if (S.kind === 'esc') {
    const t0 = FL.t0, sd = s.side, ex = EXIT[s.ex[0]], r = sd * d > 0 ? 'reachR' : 'reachL', T0 = t0, n = [[t0 - 0.9, t0 - 0.2, L({ h: 'brace' })]], boden = ziel('b', [s.x + 0.1, 1.78, s.z * 0.5], [0.25, -1, 0], [d, 0, 0], 'tread'), fen = ziel('b', [ex[0] - 0.1 * d, 1.42, sd * 0.42], [0, 1, 0], [d, 0, 0], r);
    if (!e.nach && s.nach === undefined) n.push([T0 + Math.min(2.2, e.halt === undefined ? 2.2 : e.halt), T0 + 3.4, L({ h: r })]); else n.push([T0 + 2, T0 + 3.4, L({ h: r })]);
    if (e.lost !== undefined) { n.push([T0 + e.belt, T0 + e.belt + 3, boden]); n.push([T0 + e.belt + 4, T0 + e.belt + 7, ziel('b', [s.x + 0.5, 1.7, 0.1], [-0.3, -1, 0.5], [0.4, 0, d], 'swim')]); n.push([T0 + e.belt + 9, T0 + e.belt + 12, ziel('b', [s.x + 0.1, 1.75, -0.2], [0.3, -1, -0.3], [d, 0, 0.4], 'tread')]); n.push([T0 + e.win - 5.5, T0 + e.win - 3.6, fen]); }
    if (e.stuck) n.push([T0 + e.belt + 0.4, T0 + e.belt + 2.6, boden], [T0 + e.out - 5.5, T0 + e.out - 2.8, fen]); if (s.nach !== undefined) n.push([T0 + e.belt + 0.2, T0 + e.over, fen]);
    n.push([T0 + e.out - 3, T0 + e.out - 1.5, ziel('b', [ex[0], ex[1], sd * 0.3], [0, 0, sd], [0, 1, 0], 'swim')], [T0 + e.out - 1.5, T0 + e.out, ziel('b', [ex[0], ex[1], sd * 1.7], [0, 0, sd], [0, 1, 0], 'swim')]);
    const wx = ex[0] + (e.i === 3 || e.i === 6 ? -0.9 : e.i === 5 || e.i === 7 ? 0.1 : 0.4), wz = sd * (s.nach !== undefined ? 3.9 : 3.0 + 0.2 * (e.i % 3)); n.push([T0 + e.out, T0 + e.surf, ziel('w', [wx, -0.42, wz], [0, 1, 0], [0.25, 0, -sd], 'tread')]); return [z0, n];
  }
  if (S.kind === 'evac') { const sd = e.sd, a = (e.k * 0.42 - 0.66 + (e.k > 1 ? 0.2 : 0)) * PI, dx = 0.98; M.push([e.go, e.go + 1.2, ziel('b', [s.x - 0.05, 1.68, s.z * 0.8], [0, 1, 0], [0.3 * Math.sign(dx - s.x || 1), 0, sd], 'duck')], [e.go + 1.2, e.door - 0.6, ziel('b', [dx, 1.68, sd * 0.35], [0, 1, 0], [0, 0, sd], 'duck')], [e.door - 0.4, e.door + 0.9, ziel('b', [dx, 1.72, sd * 1.3], [0, 1, 0], [0, 0, sd], 'step')], [e.door + 0.9, e.door + 2, ziel('r', [0.15, 1.05, -sd * 1.1], [0, 1, 0], [0, 0, sd], 'step')], [e.door + 2, e.in, ziel('r', [0.98 * Math.cos(a), 0.22, 0.98 * Math.sin(a) * sd], [0, 1, 0], [-Math.cos(a), 0, -Math.sin(a) * sd], 'raft')]); return [z0, M]; }
  return [z0, M];
}
const _pa = V(0, 0, 0), _qa = new T.Quaternion(), _qk = new T.Quaternion();
function welt(z, sd, pos, q) {
  if (z.fr === 'w') { pos.set(HP0.x + z.p[0], 0, z.p[2]); pos.y = wasser(pos.x, pos.z) + z.p[1]; q.copy(z.q); return; }
  const o = z.fr === 'r' ? RAFT[sd].G : HM.ROOT; pos.set(...z.p); o.localToWorld(pos); o.getWorldQuaternion(q); q.multiply(z.q);
}
// Eigene Figur nicht zeigen, solange man vom Fenster weg treibt (die Kamera hängt dann neben ihr)
const e0L = () => { const e = FL.P[ME], te = S.t - FL.t0; return e.lost !== undefined && te > e.belt + 0.8 && te < e.win - 1; };
function leuteStep(now) {
  const da = !((S.kind === 'dit' || S.kind === 'flo') && S.cfg === 'none') && !(S.kind === 'flo' && S.leer), t = S.t, eigen = S.view === 'seat', pil = S.view === 'pilot', P = FL.P;
  for (const l of LEUTE) {
    const { p, i, s } = l; p.visible = da && !(pil && i === 0) && !(eigen && i === ME && S.kind === 'esc' && e0L()); if (!p.visible) continue; const e = P ? P[i] : { i, s }, sd = S.kind === 'evac' ? e.sd : s.side, [z0, M] = schritte(e); welt(z0, sd, l.pos, l.q); let ha = z0.h, hb = z0.h, k = 1, ruh = 0; const gew = n => (hb === n ? k : 0) + (ha === n ? 1 - k : 0);
    for (const [a, b, z] of M) { if (t < a) break; const u = sstep(a, b, t); welt(z, sd, _pa, _qa); l.pos.lerp(_pa, u); l.q.slerp(_qa, u); ha = hb; hb = z.h; k = u; ruh = z.h === 'swim' ? 1 : z.h === 'tread' ? 0.45 : 0; }
    l.sw = gew('swim'); l.re = gew('reachR') - gew('reachL'); p.position.copy(l.pos); p.quaternion.copy(l.q); haltung(p, HAL[ha], HAL[hb], k, ruh * 0.28 * Math.sin(now * (ruh > 0.6 ? 7 : 3) + i)); const u = p.userData, te = t - (FL.t0 || 0);
    const esc = S.kind === 'esc', los = esc ? te > e.belt : S.kind === 'evac' ? t > e.go - 0.6 : false; u.belt.visible = !los; p.userData._ebs = esc && FL.o.ebs && !(eigen && i === ME); l.a(!!(esc && !(eigen && i === ME) ? (i === ME && S.hand ? S.hand.ebs && te < e.surf : FL.o.ebs && te > -0.4 && te < e.surf + 0.5) : false));
    const f = esc ? (e.jack !== undefined ? sstep(e.jack, e.jack + 1.2, te) : e.jk !== undefined ? sstep(e.jk, e.jk + 1.2, te) : sstep(e.out + 0.6, e.out + 2.2, te)) : S.kind === 'evac' ? sstep(e.in + 0.5, e.in + 2, t) : 0; l.w(f);
    const aus = esc && te > e.air && te < e.surf && !e.dry, own = eigen && i === ME; if (l._st !== '' + aus + own) { l._st = '' + aus + own; u.state({ brain: aus ? 0.35 : 1, own, shut: false }); }
  }
}
/* ---------- Luftblasen aus der Kabine ---------- */
const BLA = (() => { const n = 150, R = rnd(17), g = new T.BufferGeometry(), P = new Float32Array(n * 3), D = [...Array(n)].map(() => [R() * 2.6 - 0.8, R() - 0.5, R() * 3, 0.6 + 0.7 * R(), R() * 6, R() < 0.5 ? -1 : 1]); g.setAttribute('position', new T.BufferAttribute(P, 3)); const c = canvasTex(64, 64), r = c.g.createRadialGradient(32, 32, 6, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,.12)'); r.addColorStop(0.75, 'rgba(255,255,255,.35)'); r.addColorStop(0.9, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.g.fillStyle = r; c.g.fillRect(0, 0, 64, 64); c.t.needsUpdate = true; const m = new T.Points(g, new T.PointsMaterial({ map: c.t, size: 0.075, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.8 })); m.frustumCulled = false; m.raycast = () => {}; m.renderOrder = 7; scene.add(m);
  return () => { const te = S.kind === 'esc' ? S.t - FL.t0 : -1, k = te > 0.3 ? 1 - sstep(16, 34, te) : 0; m.visible = k > 0.02; if (!m.visible) return; m.material.opacity = 0.8 * k; D.forEach(([x, z, o, v, f, s], i) => { const w = (S.t * v + o) % 3.2, y = HP0.y + 1.0 - 1.2 + w * 0.9, X = HP0.x + x, Z = s * (0.95 + Math.abs(z) * 0.5) + 0.07 * Math.sin(S.t * 5 + f), h = wasser(X, Z); P[i * 3] = X; P[i * 3 + 1] = Math.min(y - 1.2, h - 0.02); P[i * 3 + 2] = Z; }); g.attributes.position.needsUpdate = true; }; })();
/* ---------- Inseln und Treibanker ---------- */
function inselStep() {
  const L = [], ev = S.kind === 'evac', t = S.t; ANK.forEach(a => { a.visible = false; }); const seil = (a, b, dur) => { const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, q = a.clone().lerp(b, u); q.y -= dur * Math.sin(u * PI); P.push(q); } L.push({ p: P, c: '#fff3cf' }); };
  const schirm = (A, a, b) => { A.visible = true; A.position.copy(a); const d = b.clone().sub(a).normalize(); A.quaternion.setFromUnitVectors(V(0, 1, 0), d); const e = a.clone().addScaledVector(d, 1.0); seil(b, e, 0.35); for (let k = 0; k < 4; k++) { const w = k * PI / 2 + 0.4; L.push({ p: [A.localToWorld(V(Math.cos(w) * 0.5, 0, Math.sin(w) * 0.5)), e], c: '#fff3cf' }); } };
  for (const sd of [1, -1]) { const I = RAFT[sd], G = I.G; I.k = ev ? sstep(EVT.raft, EVT.raft + 2.6, t) : 0; G.visible = I.k > 0.01; if (!G.visible) continue; const c = Math.max(0, t - FL.ev.cut), ab = 0.32 * c * sstep(0, 3, c), x = HP0.x + 0.85 - 0.5 * ab, z = sd > 0 ? lerp(1.7, 3.72, I.k) + ab : -lerp(1.7, 3.72, I.k) - ab, w = seaS(FL.W, x, z, t, 1.2, 1.2); G.position.set(x, lerp(0.4, w[0] - 0.03, I.k), z); G.rotation.set(-w[2] * 0.85, 0, w[1] * 0.85); G.scale.set(lerp(0.25, 1, I.k), lerp(0.2, 1, I.k), lerp(0.12, 1, I.k)); I.dach.visible = c > 1; I.dach.scale.y = lerp(0.3, 1, sstep(1, 4, c)); G.updateMatrixWorld(true);
    if (c <= 0) seil(bodyPt([0.2, 0.3, sd * 1.25]), G.localToWorld(V(-0.4, 0.5, -sd * 1.35)), 0.1); else { const a = V(x + 1.5, w[0] - 2.2, z + sd * 7.5); if (c > 3) schirm(ANK[sd > 0 ? 0 : 1], a, G.localToWorld(V(0.3, 0.1, sd * 1.5))); } }
  if (S.anker) { const b = bodyPt([2.9, 0.75, 0]), bea = (S.bea) * DEG, a = V(b.x + 8.6, wasser(b.x + 8.6, 0) - 1.6, -0.6); schirm(ANK[2], a, b); }
  LEINE.visible = L.length > 0; if (L.length) LEINE.geometry = tubeGeo(L, LEINE.geometry);
}
