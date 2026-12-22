// Bodenstück eines Frachtraums auf Böcken: Kiste mit Bohlen (Reiter Floor) und Kiste mit Zurrgurten (Reiter Tie-down).
const RIG = group(scene, [13, 0, -14]), RL = 7.2, RW = 4.3, TOP = 1.25, GF = group(RIG), GT = group(RIG);
const BEAMS = [];
{
  const deck = mStd('#7d8794', { roughness: 0.5, metalness: 0.5 }); mesh(new T.BoxGeometry(RL, 0.04, RW), deck, RIG, [0, TOP - 0.02, 0]).receiveShadow = true;
  for (let i = 0; i < 14; i++) { const x = -RL / 2 + 0.135 + i * 0.533, m = mesh(new T.BoxGeometry(0.09, 0.2, RW - 0.1), mStd('#7fa06a', { roughness: 0.55, metalness: 0.2 }), RIG, [x, TOP - 0.15, 0]); m.castShadow = true; BEAMS.push({ m, x }); }
  for (const z of [-1.7, 1.7]) mesh(new T.BoxGeometry(RL, 0.16, 0.12), PM.steel, RIG, [0, TOP - 0.33, z]).castShadow = true;
  for (const x of [-3.1, 0, 3.1]) for (const z of [-1.7, 1.7]) mesh(new T.BoxGeometry(0.16, TOP - 0.4, 0.16), PM.dark, RIG, [x, (TOP - 0.4) / 2, z]).castShadow = true;
  // Schienen und Zurrösen, Pfeil «zur Nase» am Rand
  for (const z of [-1.9, 1.9]) mesh(new T.BoxGeometry(RL, 0.02, 0.09), PM.steel, RIG, [0, TOP + 0.006, z]);
  const t = canvasTex(1024, 96, (g, w, h) => { g.fillStyle = '#0b1a47'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 54px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('◄   F O R W A R D   (nose)', w / 2, h / 2 + 3); }); RIG.userData.board = mesh(new T.PlaneGeometry(3.4, 0.32), new T.MeshBasicMaterial({ map: t.t }), RIG, [1.7, TOP - 0.2, -RW / 2 - 0.012], [0, Math.PI, 0]);
}
const BOARD = RIG.userData.board;
/* ---------- Boden: Kiste, Bohlen, Abdruck, Säule der Streckenlast, Anzeigesäule der Bodenlast ---------- */
const crateT = canvasTex(256, 256, g => { g.fillStyle = '#bf9159'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? 'rgba(255,230,180,.12)' : 'rgba(70,40,10,.10)'; g.fillRect(0, i * 43, 256, 42); g.fillStyle = 'rgba(50,28,8,.55)'; g.fillRect(0, i * 43, 256, 2); } g.fillStyle = '#a87a45'; for (const x of [0, 226]) g.fillRect(x, 0, 30, 256); for (const y of [0, 226]) g.fillRect(0, y, 256, 30); g.fillStyle = 'rgba(40,30,20,.75)'; for (const x of [15, 241]) for (const y of [15, 60, 128, 196, 241]) { g.beginPath(); g.arc(x, y, 3.5, 0, TAU); g.fill(); } }).t;
const crateM = new T.MeshStandardMaterial({ map: crateT, roughness: 0.8 });
const massTex = canvasTex(512, 200); const drawMass = m => { const g = massTex.g; if (massTex.k === m) return; massTex.k = m; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 200); g.fillStyle = '#0b1a47'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 100px ' + FONT; g.fillText(fmt(m) + ' kg', 256, 106); g.strokeStyle = '#0b1a47'; g.lineWidth = 12; g.strokeRect(6, 6, 500, 188); massTex.t.needsUpdate = true; };
const massM = new T.MeshBasicMaterial({ map: massTex.t, color: new T.Color(0.92, 0.92, 0.92) });
const FC = group(GF), CR = mesh(unitBox, crateM, FC), CS = mesh(new T.PlaneGeometry(1, 0.39), massM, FC, [0, 0, 0], [0, Math.PI, 0]); CR.castShadow = CR.receiveShadow = true;
const PLKS = Array.from({ length: 16 }, () => { const m = mesh(unitBox, PM.wood, GF); m.castShadow = m.receiveShadow = true; return m; });
const FOOT = mesh(unitBox, new T.MeshBasicMaterial({ color: lin(C.green), transparent: true, opacity: 0.62, depthWrite: false }), GF); FOOT.renderOrder = 5;
const RZ = RW / 2 + 0.55, RH = 1.7 / CL.LIM.run, RUNB = mesh(unitBox, new T.MeshStandardMaterial({ color: lin(C.green), roughness: 0.5, transparent: true, opacity: 0.9 }), GF); RUNB.castShadow = true;
mesh(new T.BoxGeometry(RL, 0.04, 0.5), PM.dark, GF, [0, TOP, RZ]); mesh(new T.BoxGeometry(RL, 0.05, 0.05), new T.MeshBasicMaterial({ color: lin(C.red) }), GF, [0, TOP + 1.7, RZ]); for (const x of [-RL / 2, RL / 2]) mesh(new T.BoxGeometry(0.06, 1.7 + TOP, 0.06), PM.steel, GF, [x, (1.7 + TOP) / 2, RZ]);
const GX = -RL / 2 - 0.75, AH = 1.7 / CL.LIM.area, GAU = mesh(unitBox, new T.MeshStandardMaterial({ color: lin(C.green), roughness: 0.5 }), GF);
mesh(new T.BoxGeometry(0.7, TOP, 0.7), PM.dark, GF, [GX, TOP / 2, -0.6]).castShadow = true; mesh(new T.CylinderGeometry(0.36, 0.36, 0.05, 32), new T.MeshBasicMaterial({ color: lin(C.red) }), GF, [GX, TOP + 1.7, -0.6]); mesh(new T.CylinderGeometry(0.31, 0.31, 3.0, 28, 1, true), new T.MeshStandardMaterial({ color: lin('#cfe0f2'), transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide }), GF, [GX, TOP + 1.5, -0.6]).renderOrder = 4;
GAU.geometry = new T.CylinderGeometry(0.27, 0.27, 1, 28); GAU.castShadow = true;
const colOf = r => r > 1.0000001 ? C.red : r > 0.9 ? C.amber : C.green;
const FN = { a: 0, r: 0, L: 1, W: 1, cl: 1, cw: 1, h: 1 };                     // weich nachgeführte Werte
function runFloor(dt) {
  const q = CL.floor(S), k = dt < 0 ? 1 : 1 - Math.exp(-dt * 7), to = (n, v) => { FN[n] += (v - FN[n]) * k; if (Math.abs(v - FN[n]) < 1e-3 * Math.max(1, Math.abs(v))) FN[n] = v; };
  to('a', q.area); to('r', q.run); to('L', q.L); to('W', q.W); to('cl', q.cl); to('cw', q.cw); to('h', clamp(0.55 + S.m / 6000 + 0.25 * Math.sqrt(q.L * q.W), 0.7, 1.55));
  const has = S.plk !== 'none', ph = has ? 0.07 : 0, sag = Math.min(0.09, 0.028 * Math.max(q.run / CL.LIM.run, q.area / CL.LIM.area) ** 1.5), y = TOP + 0.005 - 0;
  const ax = S.plk === 'across' ? 0 : 1, N = has ? clamp(Math.round((ax ? FN.cw : FN.cl) / 0.24), 2, 16) : 0;
  PLKS.forEach((m, i) => { m.visible = i < N; if (!m.visible) return; if (ax) { const w = FN.cw / N; m.scale.set(FN.cl, ph, w - 0.015); m.position.set(0, y + ph / 2, -FN.cw / 2 + (i + 0.5) * w); } else { const w = FN.cl / N; m.scale.set(w - 0.015, ph, FN.cw); m.position.set(-FN.cl / 2 + (i + 0.5) * w, y + ph / 2, 0); } });
  CR.scale.set(FN.L, FN.h, FN.W); CR.position.y = y + ph + FN.h / 2; const s = Math.min(FN.L * 0.86, 1.15); CS.scale.setScalar(s); CS.position.set(0, y + ph + FN.h * 0.55, -FN.W / 2 - 0.006); drawMass(S.m);
  FOOT.scale.set(FN.cl + 0.09, 0.012, FN.cw + 0.09); FOOT.position.y = y + 0.004; const ca = colOf(q.area / CL.LIM.area), cr = colOf(q.run / CL.LIM.run); FOOT.material.color.copy(lin(ca));
  const rh = Math.max(0.02, Math.min(3.2, FN.r * RH)); RUNB.scale.set(FN.cl, rh, 0.42); RUNB.position.set(0, TOP + 0.02 + rh / 2, RZ); RUNB.material.color.copy(lin(cr));
  const ah = Math.max(0.02, Math.min(3, FN.a * AH)); GAU.scale.set(1, ah, 1); GAU.position.set(GX, TOP + ah / 2, -0.6); GAU.material.color.copy(lin(ca));
  BEAMS.forEach(b => { const on = Math.abs(b.x) < FN.cl / 2 + 0.2; b.m.material.color.copy(lin(on ? cr : '#7fa06a')); b.m.position.y = TOP - 0.15 - (on ? sag : 0); });
}
/* ---------- Zurren ---------- */
const TC = group(GT), TB = { l: 1.1, w: 1.0, h: 1.0 }, TCR = mesh(unitBox, crateM, TC, [0, TB.h / 2, 0]), TS = mesh(new T.PlaneGeometry(0.85, 0.33), massM, TC, [0, 0.5, -TB.w / 2 - 0.006], [0, Math.PI, 0]); TCR.scale.set(TB.l, TB.h, TB.w); TCR.castShadow = TCR.receiveShadow = true;
{ const k = canvasTex(8, 64, g => { g.fillStyle = '#f2b21c'; g.fillRect(0, 0, 8, 64); g.fillStyle = 'rgba(80,50,0,.35)'; g.fillRect(0, 0, 1, 64); g.fillRect(7, 0, 1, 64); }).t; void k; }
const NS = 8, SIDES4 = ['aft', 'fwd', 'l', 'r'], STR = {}; SIDES4.forEach(sd => { STR[sd] = Array.from({ length: NS }, () => { const o = { s: mesh(unitBox, mStd('#f2b21c', { roughness: 0.7 }), GT), r: mesh(new T.TorusGeometry(0.045, 0.013, 8, 18), PM.steel, GT), b: mesh(new T.BoxGeometry(0.07, 0.04, 0.12), PM.orange, GT) }; o.s.castShadow = true; return o; }); });
// Trägheitskraft als Pfeil
const ARR = group(GT); { const m = new T.MeshBasicMaterial({ color: lin(C.red) }); ARR.userData.sh = mesh(new T.CylinderGeometry(0.055, 0.055, 1, 16), m, ARR); ARR.userData.hd = mesh(new T.ConeGeometry(0.15, 0.32, 20), m, ARR); }
// Vor der Kiste: Trennwand des Frachtraums oder zwei Sitze mit Leuten
const BULKH = group(GT, [RL / 2 - 0.08, TOP, 0]), SEATS = group(GT, [RL / 2 - 0.75, TOP, 0]);
mesh(new T.BoxGeometry(0.08, 1.75, RW), mStd('#e6e8e6', { roughness: 0.7 }), BULKH, [0, 0.87, 0]).castShadow = true; for (const z of [-1.4, 0, 1.4]) mesh(new T.BoxGeometry(0.05, 1.75, 0.08), PM.steel, BULKH, [-0.06, 0.87, z]);
for (const z of [-0.9, 0.9]) { const f = mStd('#27447f', { roughness: 0.8 }); mesh(rbG(0.5, 0.14, 0.5), f, SEATS, [0, 0.42, z]).castShadow = true; mesh(rbG(0.12, 0.72, 0.5), f, SEATS, [-0.27, 0.8, z], [0, 0, 0.1]).castShadow = true; mesh(new T.BoxGeometry(0.36, 0.36, 0.08), PM.steel, SEATS, [0, 0.18, z]); }
const PULL = { fwd: ['aft'], aft: ['fwd'], side: ['l'], up: SIDES4 }, vz = V(0, 0, 1), vq = new T.Quaternion();
function setStrap(o, a, b, col) { const d = b.clone().sub(a), L = d.length(); o.s.position.copy(a).add(b).multiplyScalar(0.5); o.s.quaternion.setFromUnitVectors(vz, d.normalize()); o.s.scale.set(0.04, 0.012, L); o.s.material.color.copy(lin(col)); o.b.position.copy(a).lerp(b, 0.62); o.b.quaternion.copy(o.s.quaternion); o.r.position.copy(b); }
let tieA = 0, tieSh = 0, tieBr = false;
function runTie(t) {
  const th = S.ang * DEG, y0 = TB.h * 0.82, d = y0 / Math.tan(th), b = CL.breakT(S), sh = CL.shift(S, t), a = CL.accel(S, t), q = CL.tie(S).dir[S.dir]; tieA = a; tieSh = sh; tieBr = b !== null && t > b; drawMass(S.tm);
  const dv = S.dir === 'fwd' ? V(1, 0, 0) : S.dir === 'aft' ? V(-1, 0, 0) : S.dir === 'side' ? V(0, 0, 1) : V(0, 1, 0), give = S.dir === 'up' ? 0.012 : 0.02, el = Math.min(1, a / q.gmax) * give, of = dv.clone().multiplyScalar(S.dir === 'side' ? Math.min(sh, 0.95) + el : sh + el);
  TC.position.set(of.x, TOP + of.y, of.z); TC.rotation.set(0, 0, 0); if (S.dir === 'fwd' && sh > 0) TC.rotation.z = -0.05 * Math.min(1, sh); if (S.dir === 'up') TC.rotation.z = 0.12 * Math.min(1, sh); TC.updateMatrixWorld(true);
  for (const sd of SIDES4) for (let i = 0; i < NS; i++) {
    const o = STR[sd][i], on = i < S.n; o.s.visible = o.b.visible = o.r.visible = on; if (!on) continue; const X = sd === 'aft' || sd === 'fwd', sg = sd === 'aft' || sd === 'l' ? -1 : 1, w = (X ? TB.w : TB.l) - 0.12, off = S.n === 1 ? 0 : -w / 2 + w * i / (S.n - 1), spread = 1.12;
    const A = X ? V(sg * TB.l / 2, y0, off) : V(off, y0, sg * TB.w / 2), Bp = X ? V(sg * (TB.l / 2 + d), TOP + 0.03, off * spread) : V(off * spread, TOP + 0.03, sg * (TB.w / 2 + d)); A.applyEuler(TC.rotation).add(TC.position);
    const ld = PULL[S.dir].includes(sd), r = ld ? a / q.gmax : 0, br = tieBr && ld;
    if (br) { const e = Bp.clone().lerp(A, 0.42); e.y = lerp(e.y, TOP + 0.03, Math.min(1, (t - b) * 2.5)); setStrap(o, e, Bp, C.red); } else { const B2 = Bp; if (!ld && sh > 0.05) { const e = B2.clone().lerp(A, 1); setStrap(o, e, B2, '#c9b88a'); } else setStrap(o, A, B2, r > 0.9 ? C.red : r > 0.6 ? '#f2701c' : '#f2b21c'); }
  }
  const L = 0.35 + 0.17 * a; ARR.visible = a > 0.02; if (ARR.visible) { const p = TC.position.clone().add(V(0, 0.6, 0)).add(dv.clone().multiplyScalar((S.dir === 'up' ? 0.45 : S.dir === 'side' ? TB.w / 2 : TB.l / 2) + 0.03)); ARR.position.copy(p); ARR.quaternion.setFromUnitVectors(V(0, 1, 0), dv); ARR.userData.sh.scale.y = L; ARR.userData.sh.position.y = L / 2; ARR.userData.hd.position.y = L + 0.14; }
  BULKH.visible = S.where === 'low'; SEATS.visible = S.where === 'main'; BEAMS.forEach(m => { m.m.material.color.copy(lin('#7fa06a')); m.m.position.y = TOP - 0.15; });
}
