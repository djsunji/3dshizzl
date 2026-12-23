// Szene «System»: das Flugzeug durchsichtig, darin die drei Tanks mit ihrem Stand, die Leitung im Flügel und die beiden Düsen.
// Tanks liegen zwischen Vorder- und Hinterholm der 777-9 (Grundriss W aus b777-9/). Der Mitteltank reicht bis in die Flügelwurzeln.
const SYS = new T.Group(); craft.add(SYS); SYS.visible = false;
const NACA5 = f => 5 * (0.2969 * Math.sqrt(f) - 0.1260 * f - 0.3516 * f * f + 0.2843 * f ** 3 - 0.1036 * f ** 4);
const TK = { l: [9.2, 30.6, 1], r: [9.2, 30.6, -1], c: [-8.8, 8.8, 1] };
const tkPt = (s, f, up) => { const W = B.W, a = Math.abs(s), c = W.ch(a), h = c * (0.02 * 4 * f * (1 - f) + up * 0.86 * NACA5(f) * W.tc(a)), dx = (f - 0.25) * c, tw = W.tw(a); return rootPt(W.le(a) + 0.25 * c + dx * Math.cos(tw) + h * Math.sin(tw), W.yr(a) + h * Math.cos(tw) - dx * Math.sin(tw), s); };
function tankGeo([s0, s1, sd], u) {   // u: Füllstand 0 … 1. Der Flügel steigt nach aussen: die Tanks leeren sich von aussen nach innen
  if (u < 0.999) { const f = clamp(1 - Math.pow(1 - clamp(u, 0, 1), 0.6), 0.06, 1); if (s0 < 0) { s0 *= f; s1 *= f; } else s1 = lerp(s0, s1, f); u = clamp(0.45 + u * 0.55, 0, 1); }
  const n = 16, F = [0.15, 0.27, 0.40, 0.52, 0.64], m = F.length, P = [], I = [], id = (i, j, k) => (i * m + j) * 2 + k;
  for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { const s = lerp(s0, s1, i / n) * sd, lo = tkPt(s, F[j], -1), hi = tkPt(s, F[j], 1), t = lo.clone().lerp(hi, clamp(u, 0.015, 1)); P.push(lo.x, lo.y, lo.z, t.x, t.y, t.z); }
  const quad = (a, b, c, d) => I.push(a, b, c, a, c, d);
  for (let i = 0; i < n; i++) { for (let j = 0; j < m - 1; j++) { quad(id(i, j, 1), id(i + 1, j, 1), id(i + 1, j + 1, 1), id(i, j + 1, 1)); quad(id(i, j, 0), id(i, j + 1, 0), id(i + 1, j + 1, 0), id(i + 1, j, 0)); } for (const j of [0, m - 1]) quad(id(i, j, 0), id(i + 1, j, 0), id(i + 1, j, 1), id(i, j, 1)); }
  for (const i of [0, n]) for (let j = 0; j < m - 1; j++) quad(id(i, j, 0), id(i, j + 1, 0), id(i, j + 1, 1), id(i, j, 1));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const q = g.toNonIndexed(); q.computeVertexNormals(); return q;
}
AN.flex.value = 1;   // Tanks und Leitung für den gebogenen Flügel im Flug
const shellM = new T.MeshStandardMaterial({ color: 0x9db4cc, transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false, roughness: 0.4 }), fuelM = k => new T.MeshStandardMaterial({ color: k === 'c' ? 0xb85e00 : 0xd98600, transparent: true, opacity: 0.88, side: T.DoubleSide, roughness: 0.35, metalness: 0, emissive: k === 'c' ? 0x5a2c00 : 0x6a3e00, emissiveIntensity: 0.35 });
const TANKS = {}; for (const k of ['l', 'r', 'c']) { const sh = new T.Mesh(tankGeo(TK[k], 1), shellM), fu = new T.Mesh(tankGeo(TK[k], 1), fuelM(k)); sh.renderOrder = 16; fu.renderOrder = 15; const eg = new T.LineSegments(new T.EdgesGeometry(sh.geometry, 40), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false })); eg.renderOrder = 17; SYS.add(fu, sh, eg); TANKS[k] = { fu, u: -1 }; }
function setTank(k, u) { const o = TANKS[k]; if (Math.abs(o.u - u) < 0.004) return; o.u = u; o.fu.geometry.dispose(); o.fu.geometry = tankGeo(TK[k], u); }
// Leitung: hinter dem Hinterholm von links nach rechts, mit Stichen aus den Tanks; Pfeile laufen zur Düse
const PIPE = [1, -1].map(sd => { const p = []; for (let i = 0; i <= 24; i++) { const s = lerp(0, 25.2, i / 24); p.push(tkPt(s * sd, 0.67, 0.1)); } p.push(nozPt(sd)); return new T.CatmullRomCurve3(p); });
const pipeM = new T.MeshStandardMaterial({ color: 0xf6f7f9, roughness: 0.3, metalness: 0.5, transparent: true, opacity: 0.9 }); for (const c of PIPE) { const m = new T.Mesh(new T.TubeGeometry(c, 60, 0.11, 8), pipeM); m.renderOrder = 18; SYS.add(m); }
const PUMP = { l: [18, 1], r: [18, -1], c: [5.5, 1], c2: [5.5, -1] }, pumpM = {}; for (const k in PUMP) { const [s, sd] = PUMP[k], m = new T.Mesh(new T.CylinderGeometry(0.42, 0.42, 0.7, 20), pumpM[k] = new T.MeshStandardMaterial({ color: 0x5b6777, roughness: 0.4, metalness: 0.4 })); m.position.copy(tkPt(s * sd, 0.61, -0.1)); m.renderOrder = 19; SYS.add(m); const t = new T.Mesh(new T.CylinderGeometry(0.08, 0.08, 1, 8), pipeM), a = m.position, b = tkPt(s * sd, 0.67, 0.1); t.position.copy(a).add(b).multiplyScalar(0.5); t.scale.y = a.distanceTo(b); t.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); SYS.add(t); }
const NARR = 26, ARR = new T.InstancedMesh(new T.ConeGeometry(0.30, 0.95, 12), new T.MeshBasicMaterial({ color: 0xff8a00, toneMapped: false }), NARR * 2); ARR.frustumCulled = false; ARR.renderOrder = 20; SYS.add(ARR);
const VALV = [1, -1].map(sd => { const m = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.24, 20), new T.MeshStandardMaterial({ color: 0x5b6777, roughness: 0.4 })); m.position.copy(PIPE[sd > 0 ? 0 : 1].getPoint(0.94)); m.rotation.z = Math.PI / 2; m.renderOrder = 19; SYS.add(m); return m; });
let arrT = 0; const _am = new T.Matrix4(), _aq = new T.Quaternion(), _as = V(1, 1, 1), UPV = V(0, 1, 0);

/* ---------- Zustand des Systems: läuft 30-mal schneller als in Wirklichkeit ---------- */
const SM = { k: JM.load(345), q: { main: 0, ctr: 0, q: 0 }, min: 0, imb: 0 }; const SPEED = 30;
const remT = () => S.rem === 'mlw' ? JM.AC.MLW - JM.AC.ZFW : S.rem === '60' ? 60 : 0, floorT = () => Math.max(remT(), 2 * JM.AC.MIN);
function sysReset() { SM.k = S.from === 'low' ? { l: 17, r: 17, c: 3 } : JM.load(345); SM.q = { main: 0, ctr: 0, q: 0 }; SM.min = 0; }
const nozOpen = () => ({ l: S.arm && /l|b/.test(S.noz) ? 1 : 0, r: S.arm && /r|b/.test(S.noz) ? 1 : 0 });
function sysStep(dt) { const n = nozOpen(), m = dt * SPEED / 60, o = { arm: S.arm, l: n.l, r: n.r, tgt: remT(), burn: 10 / 60, one: S.noz === 'one_l' }; if (m > 0) { SM.q = JM.tankStep(SM.k, o, m); SM.min += m; } SM.imb = SM.k.l - SM.k.r; }
const sysDone = () => S.arm && S.noz !== '0' && SM.q.q < 0.01 && SM.min > 0.02;
function drawSys(dt) {
  const n = nozOpen(), on = SM.q.q > 0.01; setTank('l', SM.k.l / JM.AC.MAIN); setTank('r', SM.k.r / JM.AC.MAIN); setTank('c', SM.k.c / JM.AC.CTR);
  arrT += dt * 0.22; for (let i = 0; i < 2; i++) { const go = on && (i ? n.r : n.l); VALV[i].material.color.set((i ? n.r : n.l) ? 0x22c55e : 0x5b6777); for (let j = 0; j < NARR; j++) { const u = (j / NARR + arrT) % 1, a = PIPE[i].getPoint(u), t = PIPE[i].getTangent(u); _as.setScalar(go ? 1.5 : 0.0001); _aq.setFromUnitVectors(UPV, t); ARR.setMatrixAt(i * NARR + j, _am.compose(a, _aq, _as)); } } ARR.instanceMatrix.needsUpdate = true;
  const p = (k, v) => { pumpM[k].color.set(v ? 0x22c55e : 0x5b6777); pumpM[k].emissive.set(v ? 0x0c5a2a : 0x000000); }; p('l', on && SM.q.main > 0.01); p('r', on && SM.q.main > 0.01 && S.noz !== 'one_l'); p('c', on && SM.q.ctr > 0.01); p('c2', on && SM.q.ctr > 0.01);
}
