// Flugzeug, Hubschrauber, Polizeiauto und Personen; jede Szene (05-rechnen.js) nennt ihre Beteiligten, placeAll() setzt sie an ihren Ort.
const AKT = {}, BUILT = {};
const MANN = (() => {                                                  // Personen: Rumpf, Beine, Arme, Kopf aus weichen Körpern; pose: pilot, steh, zeig
  const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 12);
  return (o) => { const b = bau(), glied = (c, A, B, r) => { const a = V(...A), e = V(...B), d = e.clone().sub(a), L = d.length(), g = cap(r, Math.max(0.01, L - r)); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); b.add(g, c, a.add(e).multiplyScalar(0.5).toArray()); }, H = o.hose || '#2f3a4a', J = o.jacke || '#3d6ea8', K = o.haut || '#d9a583', w = o.geh ? 0.16 : 0.03;
    for (const s of [-1, 1]) { glied(H, [s * w, 0.08, s * 0.1], [0.01 + s * w * 0.4, 0.5, s * 0.095], 0.062); glied(H, [0.01 + s * w * 0.4, 0.5, s * 0.095], [0, 0.9, s * 0.085], 0.078); b.add(rumpf([[-0.09, 0.045, 0.035, 0.035, 2.6], [0, 0.05, 0.046, 0.048, 2.8], [0.12, 0.035, 0.043, 0.033, 2.6], [0.17, 0.03, 0.028, 0.022, 2.4]], 12), '#26292d', [s * w, 0, s * 0.1]); }
    const T0 = rumpf([[0.86, 0, 0.165, 0.11, 2.4], [1.0, 0, 0.16, 0.105, 2.4], [1.2, 0, 0.195, 0.12, 2.5], [1.38, 0, 0.205, 0.11, 2.6], [1.47, 0, 0.12, 0.075, 2.3], [1.5, 0, 0.06, 0.055, 2]].map(q => q), 20); T0.rotateZ(PI / 2); T0.scale(-1, 1, 1); { const P = T0.index.array; for (let i = 0; i < P.length; i += 3) { const x = P[i]; P[i] = P[i + 1]; P[i + 1] = x; } T0.computeVertexNormals(); } b.add(T0, J, [0, 0, 0]);
    if (o.weste) { b.box('#e8edf0', 0, 1.08, 0, 0.235, 0.045, 0.37); b.box('#e8edf0', 0, 1.24, 0, 0.245, 0.045, 0.4); }
    b.zyl(K, 0, 1.47, 0, 0.052, 0.1, 12); { const g = new T.SphereGeometry(0.105, 20, 16); g.scale(1.02, 1.22, 0.86); b.add(g, K, [0.012, 1.65, 0]); const n = new T.SphereGeometry(0.02, 8, 6); b.add(n, K, [0.118, 1.64, 0]); const h = new T.SphereGeometry(0.115, 20, 12, 0, TAU, 0, PI * 0.56); h.scale(1.02, 1.16, 0.9); b.add(h, o.haar || '#4a3426', [-0.012, 1.668, 0], [0, 0, 0.22]); if (o.kappe) { b.add(h.clone(), o.kappe, [0, 1.68, 0], [0, 0, 0.04], [1.05, 1, 1.05]); b.box(o.kappe, 0.125, 1.69, 0, 0.12, 0.012, 0.15); } for (const s of [-1, 1]) b.box('#1d2126', 0.108, 1.665, s * 0.036, 0.012, 0.014, 0.024); }
    const arm = (s, E, F) => { glied(J, [0, 1.4, s * 0.21], E, 0.05); glied(o.kurz ? K : J, E, F, 0.042); b.add(new T.SphereGeometry(0.046, 10, 8), K, F); };
    if (o.pose === 'pilot') { arm(-1, [0.04, 1.14, -0.27], [0.27, 1.13, -0.11]); arm(1, [0.04, 1.14, 0.27], [0.27, 1.13, 0.11]); b.add(new T.BoxGeometry(0.1, 0.035, 0.22), '#5b6268', [0.3, 1.15, 0], [0, 0, -0.35]); b.add(new T.BoxGeometry(0.012, 0.085, 0.165), '#14181c', [0.345, 1.205, 0], [0, 0, -0.35]); b.add(new T.BoxGeometry(0.004, 0.072, 0.15), '#4c86b8', [0.338, 1.207, 0], [0, 0, -0.35]); for (const s of [-1, 1]) b.stab('#22272c', [0.27, 1.17, s * 0.075], [0.262, 1.205, s * 0.075], 0.008); }
    else if (o.pose === 'zeig') { arm(-1, [-0.02, 1.13, -0.27], [0.06, 0.9, -0.27]); arm(1, [0.2, 1.52, 0.27], [0.46, 1.68, 0.24]); }
    else { const w2 = o.geh ? 0.14 : 0.02; arm(-1, [-w2 - 0.02, 1.13, -0.27], [0.05 - w2 * 0.3, 0.89, -0.26]); arm(1, [w2 - 0.02, 1.13, 0.27], [0.06 + w2, 0.9, 0.26]); }
    const g = group(null); b.fertig(g, mStd('#ffffff', { vertexColors: true, roughness: 0.85 })); g.scale.setScalar(o.gr || 1); return g; };
})();
const POL = () => { const g = group(null), b = bau(); b.box('#f3f4f5', 0, 0.38, 0, 4.7, 0.62, 1.86); b.box('#e8752a', 0, 0.62, 0, 4.72, 0.2, 1.88); b.box('#1a2026', -0.35, 1.0, 0, 2.9, 0.62, 1.62); b.box('#f3f4f5', -0.4, 1.62, 0, 2.3, 0.06, 1.5); for (const x of [-1.45, 1.5]) for (const s of [-1, 1]) { const w = new T.CylinderGeometry(0.36, 0.36, 0.24, 18); w.rotateX(PI / 2); b.add(w, '#17191c', [x, 0.36, s * 0.86]); } b.box('#2b62d9', -0.2, 1.69, 0, 0.35, 0.13, 1.2); b.fertig(g, MMET); return { g, w: 4.7 }; };
let HUFO = null;
function makeAkt(ty) {
  if (BUILT[ty]) return BUILT[ty];
  if (ty === 'a321') { const A = window.makeA321(T, renderer, { low: COARSE }); A.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; c.raycast = () => {}; if (c.isMesh) c.castShadow = true; }); A.pose({ gear: 1, conf: 3 }); const g = group(null), k = group(g); k.add(A.ROOT); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)); A.ROOT.position.x -= c.x; A.ROOT.position.z -= c.z; A.ROOT.position.y -= b.min.y; let pk = '1|1'; return BUILT[ty] = { g, k, w: 40, yo: 3, pose(ge, fl) { const q = Math.round(ge * 20) + '|' + Math.round(fl * 20); if (q === pk) return; pk = q; A.pose({ gear: Math.round(ge * 20) / 20, conf: Math.round(fl * 20) / 20 * 3 }); }, spin(a) { if (A.fans) for (const f of A.fans) f.set(a); }, gear: 1, flap: 1 }; }
  if (ty === 'h145') { const M = window.makeH145(T, { low: COARSE }), g = group(null), k = group(g, [0, 1.5, 0]); M.ROOT.position.y = -1.5; k.add(M.ROOT);
    const c = canvasTex(256, 256), r = c.g.createRadialGradient(128, 128, 8, 128, 128, 128); r.addColorStop(0, 'rgba(60,64,68,0)'); r.addColorStop(0.15, 'rgba(60,64,68,.42)'); r.addColorStop(0.92, 'rgba(60,64,68,.28)'); r.addColorStop(0.985, 'rgba(240,170,30,.5)'); r.addColorStop(1, 'rgba(240,170,30,0)'); c.g.fillStyle = r; c.g.fillRect(0, 0, 256, 256); c.t.needsUpdate = true;
    const d = mesh(new T.CircleGeometry(5.42, 64), new T.MeshBasicMaterial({ map: c.t, transparent: true, opacity: 0.55, depthWrite: false, side: T.DoubleSide }), M.root, [0, 3.36, 0], [-PI / 2, 0, 0]); d.raycast = () => {}; d.renderOrder = 4; return BUILT[ty] = { g, k, w: 13, yo: 1.8, M, d }; }
  if (ty === 'car') return BUILT[ty] = POL();
  return null;
}
// Halter je Beteiligten: Drohnen einzeln (es können zwei gleiche fliegen), grosse Modelle nur einmal
function akt(a) { const ty = a.ty === 'me' ? S.me.ty : a.ty, dr = !!UA[ty], k = dr ? a.id + ty : ty; if (!AKT[k]) { const M = dr ? makeDrohne(ty) : makeAkt(ty); M.g.rotation.order = 'YXZ'; scene.add(M.g); M.dr = dr; M.hd = 0; M.ty = ty; AKT[k] = M; } return AKT[k]; }
const SCHIRM = makeSchirm(); scene.add(SCHIRM); SCHIRM.visible = false;

/* ---------- Personen: Pilot und Beobachterin auf der Wiese, Gruppe, einzelne Person, Pilot des Stadtflugs ---------- */
const LEUTE = { pilot: MANN({ pose: 'pilot', jacke: '#e7d21f', weste: 1, hose: '#2e3947', kappe: '#24476f' }), beob: MANN({ pose: 'zeig', jacke: '#e27a1f', weste: 1, haar: '#8a5a33', gr: 0.96 }), geher: MANN({ geh: 1, jacke: '#a33d4a', hose: '#3a4656', haar: '#2a211c' }), gruppe: group(null), town: MANN({ pose: 'pilot', jacke: '#3a7c6d', kurz: 1 }), foto: MANN({ pose: 'pilot', jacke: '#e7d21f', weste: 1 }) };
[['#4778b5', 0, 0, 0.3, 1], ['#c8bfae', 0.9, 0.5, 2.6, 0.95], ['#7c5a98', 0.4, 1.4, 4.2, 0.98], ['#d06a3a', -0.8, 0.9, -0.5, 0.68], ['#5a8f55', 1.5, -0.6, 3.2, 1.03]].forEach(([j, x, z, a, gr], i) => { const m = MANN({ jacke: j, gr, haar: ['#2a211c', '#8a6a45', '#4a3426', '#c29a5c', '#5a5a5a'][i], haut: ['#d9a583', '#c48a64', '#e3b698', '#d9a583', '#8a5a3e'][i], hose: ['#2f3a4a', '#54493d', '#23303f', '#3d5b80', '#3c3f43'][i], kurz: i % 2 }); m.position.set(x, 0, z); m.rotation.y = a; LEUTE.gruppe.add(m); });
for (const k in LEUTE) { LEUTE[k].visible = false; scene.add(LEUTE[k]); }
const setM = (m, x, z, a, y) => { m.visible = true; m.position.set(x, y === undefined ? hAt(x, z) : y, z); m.rotation.y = a; };
const PILOT = V(0, 0, 0);                                              // Augen des Fernpiloten (Ansicht «Remote pilot»)
function leute() {
  for (const k in LEUTE) LEUTE[k].visible = false; const f = FELD, sc = S.sc; let p = null;
  if (['line', 'sub', 'vlos', 'yield'].includes(sc)) p = [f.x - (sc === 'line' ? 4 : 0), f.z + (sc === 'line' ? 0.4 : 0)]; else if (sc === 'agl') p = S.op === 'top' ? [HUEGEL.x - 3, HUEGEL.z + 3] : [HUEGEL.x - 1143, HUEGEL.z + 3]; else if (sc === 'mast') p = [MAST.x - 38, MAST.z + 30]; else if (sc === 'geo') p = [-556, 246]; else if (sc === 'auth' && !(FL.A.prio && FL.A.c)) p = [FOTO[0] + 3, FOTO[1] + 3]; else if (sc === 'traffic') p = [934, 38, LABOR.h]; else if (sc === 'dar') p = [-364, -326]; else if (sc === 'conf') p = [430, 45]; else if (sc === 'final') p = [FL.xd, RW.z + 60]; else if (sc === 'zones') p = [S.me.x - 6, S.me.z + 6]; else if (['all', 'lost', 'conf'].includes(sc)) p = [STARTP.x - 3.4, STARTP.z - 3, STARTP.h - 0.5]; else if (sc === 'sight') p = [-3957, 2052];
  if (!p) return; const d = FL.act.find(a => UA[a.ty] || a.ty === 'me'), q = d.now || d.f(S.t), y = p[2] === undefined ? hAt(p[0], p[1]) : p[2]; setM(LEUTE.pilot, p[0], p[1], sc === 'line' ? 0.3 : -Math.atan2(q.z - p[1], q.x - p[0]), y); PILOT.set(p[0], y + 1.66, p[1]);
  if (sc === 'vlos') setM(LEUTE.beob, f.x + 0.6, f.z + 1.6, -Math.atan2(q.z - f.z - 1.6, q.x - f.x - 0.6));
  if (sc === 'sub' && S.op === 'a1') { setM(LEUTE.geher, FL.B[0] + 6 - S.t * 0.2, FL.B[1] + 30, PI); setM(LEUTE.gruppe, FL.B[0], FL.B[1], 0); } else if (sc === 'sub' && S.op !== 'a3') setM(LEUTE.gruppe, FL.B[0], FL.B[1], 0);
  if (sc === 'all') setM(LEUTE.town, 584, 742, 0.6);
}

/* ---------- Alle an ihren Ort: Kurs aus der Geschwindigkeit, Neigung in Flugrichtung, aus der Ferne grösser gezeichnet ---------- */
const inCab = v => v === 'cock', eye = v => v === 'eye'; let rotA = 0;
const zoomK = (d, w, px, max) => clamp(d * PX.k * px / w, 1, max);
function placeAll(dt) {
  const seen = new Set(), cp = camera.position; rotA += dt * 26; SCHIRM.visible = false;
  for (const a of FL.act) {
    const M = akt(a), p = a.now = a.f(S.t); seen.add(M); a.M = M; const v = Math.hypot(p.vx, p.vz), ty = M.ty, neu = M.a !== a || dt === 0; M.a = a;
    let hd = p.hd !== undefined ? p.hd : p.look ? Math.atan2(p.look[0] - p.x, -(p.look[1] - p.z)) / DEG : v > 0.7 ? Math.atan2(p.vx, -p.vz) / DEG : neu ? (a.id === 'h145' ? 270 : 90) : M.hd;
    if (neu) M.hd = hd; else { const d = ((hd - M.hd + 540) % 360) - 180; M.hd += clamp(d, -120 * dt * S.rate, 120 * dt * S.rate); }
    const yaw = (90 - M.hd) * DEG, own = inCab(S.view) && a.id === cabId(); M.g.visible = !own; let y = p.h, bank = 0, pitch = 0, k = 1; const d = cp.distanceTo(V3T.set(p.x, p.h, p.z));
    if (M.dr) { const cs = Math.cos(yaw), sn = Math.sin(yaw), f = p.vx * cs - p.vz * sn, r = p.vx * sn + p.vz * cs; pitch = -clamp(f * 0.022, -0.35, 0.35); bank = clamp(r * 0.022, -0.35, 0.35); if (p.tum) { pitch = p.tum * 5; bank = p.tum * 3; } if (p.dead) { pitch = 0.1 * Math.sin(S.t * 2); bank = 0.12 * Math.sin(S.t * 1.6); } k = eye(S.view) || S.view === 'cock' ? 1 : zoomK(d, M.w, phone() ? 32 : 42, 160); const fly = !p.dead && !p.tum && (Math.abs(p.vh) > 0.02 || v > 0.05 || p.h - boden(p) > 0.3); M.spin(fly ? rotA * 1.7 : 0.6, fly); M.gl.visible = isDark() || S.night; M.gl.material.opacity = (performance.now() % 1000) < 500 ? 1 : 0.1;
      if (p.chute) { SCHIRM.visible = true; SCHIRM.position.set(p.x, p.h, p.z); SCHIRM.scale.set(k * p.chute, k, k * p.chute); } }
    else if (ty === 'a321') { const g = Math.atan2(p.vh, Math.max(30, v)); pitch = p.gnd ? 0 : g + (p.vh > 3 ? 0.13 : 0.09); if (neu) { M.gear = p.gear === undefined ? 1 : p.gear; M.flap = p.flap === undefined ? 1 : p.flap; } else { M.gear += clamp((p.gear === undefined ? 1 : p.gear) - M.gear, -dt * S.rate / 8, dt * S.rate / 8); M.flap += clamp((p.flap === undefined ? 1 : p.flap) - M.flap, -dt * S.rate / 14, dt * S.rate / 14); } M.pose(M.gear, M.flap); M.spin(rotA); y -= p.gnd ? 0 : M.yo * 0.5; k = inCab(S.view) || eye(S.view) ? 1 : zoomK(d, M.w, phone() ? 44 : 60, 9); const nx = a.f(S.t + 1), ca = Math.atan2(nx.vx, -nx.vz) - Math.atan2(p.vx, -p.vz); bank = clamp(-Math.atan(v * (((ca + 3 * PI) % TAU) - PI) / 9.81), -0.44, 0.44); bank = -bank; }
    else if (ty === 'h145') { const on = p.h - boden(p) > 0.05 || v > 0.3 || S.sc === 'all' && S.t > 30; const a1 = a.f(S.t + 0.5), a0 = a.f(S.t - 0.5), ac = Math.hypot(a1.vx, a1.vz) - Math.hypot(a0.vx, a0.vz); pitch = clamp(-v * 0.0009 - ac * 0.05, -0.2, 0.16); M.M.rotor(rotA, { nr: on ? 100 : 30, lift: on ? 1 : 0.2, coll: on ? 0.5 : 0.15, lon: clamp(v * 0.01, 0, 0.6) }); M.M.lights(performance.now() / 1000, true, isDark()); M.d.material.opacity = on ? 0.5 : 0.25; k = inCab(S.view) || eye(S.view) ? 1 : zoomK(d, M.w, phone() ? 40 : 54, 10); }
    else k = zoomK(d, M.w, 26, 8);
    M.g.position.set(p.x, y, p.z); M.g.scale.setScalar(k); M.g.rotation.set(0, yaw, 0); const q = M.k || M.g; if (M.k) { M.k.rotation.set(bank, 0, pitch); } M.k0 = k;
  }
  for (const k in AKT) if (!seen.has(AKT[k])) AKT[k].g.visible = false;
}
const V3T = V(0, 0, 0);
// Höhe der Unterlage unter einer Drohne: Dächer der Plätze, sonst Gelände
function boden(p) { const on = (q, r) => Math.hypot(p.x - q.x, p.z - q.z) < r; return on(STARTP, 4) ? STARTP.h : on(LABOR, 22) && Math.abs(p.x - LABOR.x) < 12 ? LABOR.h : on(SPITAL, 14) ? SPITAL.h : hAt(p.x, p.z); }
const cabId = () => (actor('h145') && S.sc !== 'all' ? 'h145' : actor('a321') ? 'a321' : actor('h145') ? 'h145' : null);
