// Was die Automatik braucht, im Raum gezeichnet: die Leitstrahlen von Localizer und Gleitweg, die geflogene Bahn in den Farben der
// Phasen mit Vorhang und Pfosten an jedem Moduswechsel, Alert height und DH, die Grenzen der AUTOLAND-Warnung, die Radiohöhe unter dem
// Rumpf, die Aufsetzzone mit gestreuten Landungen und der Seitenwind.
const flat = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide, fog: false }, o));
const quads = Q => { const p = []; for (const [a, b, c, d] of Q) for (const v of [a, b, c, a, c, d]) p.push(v.x, v.y, v.z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g; };
const pane = (Q, c, a, ro) => { const m = new T.Mesh(quads(Q), flat(c, a)); m.renderOrder = ro || 3; m.raycast = () => {}; m.frustumCulled = false; return m; };
const GPY = (x, d) => THR_EL + (x - GS.x) * Math.tan((GPA + (d || 0) * DOT_GS) * DEG), GPZ = (x, d) => d * dotM(x) / 1000;

/* ---------- Leitstrahlen ---------- */
const BEAM = group(scene), BX1 = THR27.x + 12.4 * NMK;
{ const L = tubes(1.8), x0 = GS.x + 0.12; L.renderOrder = 5; BEAM.add(L);
  // Localizer: stehende Fläche über der Pistenachse; Gleitweg: geneigte Fläche, ± 1 Punkt breit
  BEAM.add(pane([[V(LOC.x, THR_EL + 0.004, 0), V(BX1, THR_EL + 0.004, 0), V(BX1, GPY(BX1), 0), V(x0, GPY(x0), 0)]], '#a855f7', 0.07), pane([[V(x0, GPY(x0), GPZ(x0, -1)), V(BX1, GPY(BX1), GPZ(BX1, -1)), V(BX1, GPY(BX1), GPZ(BX1, 1)), V(x0, GPY(x0), GPZ(x0, 1))]], CP.ils, 0.09));
  tubeGeo([{ p: seg(V(x0, GPY(x0), 0), V(BX1, GPY(BX1), 0), 200), c: '#ffffff', a: 0.85, a1: 0.45, dash: 90 }, ...[-1, 1].map(s => ({ p: seg(V(x0, GPY(x0), GPZ(x0, s)), V(BX1, GPY(BX1), GPZ(BX1, s)), 160), c: CP.ils, a: 0.6, a1: 0.35 })), { p: seg(V(LOC.x, THR_EL + 0.004, 0), V(x0, THR_EL + 0.004, 0), 60), c: '#a855f7', a: 0.8, dash: 40 }], L.geometry); }

/* ---------- Alert height, DH 50 ft und Grenzen der AUTOLAND-Warnung ---------- */
function hoehe(ft, c, w) { const g = group(scene), x = xAt(ft), y = THR_EL + Y(ft), L = tubes(3), l = 0.13; L.renderOrder = 6; const P = [V(x - l, y, -w), V(x + l, y, -w), V(x + l, y, w), V(x - l, y, w)]; tubeGeo(P.map((p, i) => ({ p: seg(p, P[(i + 1) % 4], 20), c })), L.geometry); g.add(L, pane([P], c, 0.2)); g.userData = { x, y, w }; return g; }
const AHG = hoehe(AH, '#22c55e', 0.06), DHG = hoehe(50, '#f59e0b', 0.05);
const MON = group(scene);
{ const L = tubes(2.6), E_ = [[-0.25, -1], [-0.25, 1], [0.25, 1], [0.25, -1]], x2 = xAt(200), x1 = xAt(100), x0 = xAt(15), at_ = (x, c) => V(x, GPY(x, c[1]), GPZ(x, c[0])), Q = [], l = []; L.renderOrder = 6;
  E_.forEach((c, i) => { const d = E_[(i + 1) % 4]; l.push({ p: seg(at_(x2, c), at_(x1, c), 24), c: CP.lost }); Q.push([at_(x2, c), at_(x1, c), at_(x1, d), at_(x2, d)]); for (const x of [x2, x1]) l.push({ p: seg(at_(x, c), at_(x, d), 12), c: CP.lost }); });
  for (const s of [-0.25, 0.25]) { const a = x => V(x, GPY(x, -1), GPZ(x, s)), b = x => V(x, GPY(x, 1), GPZ(x, s)); l.push({ p: seg(a(x1), a(x0), 20), c: CP.lost, a: 0.7 }, { p: seg(b(x1), b(x0), 20), c: CP.lost, a: 0.7 }, { p: seg(a(x0), b(x0), 6), c: CP.lost, a: 0.7 }); Q.push([a(x1), a(x0), b(x0), b(x1)]); }
  tubeGeo(l, L.geometry); MON.add(L, pane(Q, CP.lost, 0.13)); }

/* ---------- Geflogene Bahn ---------- */
const mkPath = () => { const d = tubes(4), c = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.15, depthWrite: false, side: T.DoubleSide, fog: false })); d.renderOrder = 8; c.renderOrder = 3; c.frustumCulled = false; c.raycast = () => {}; const h = new T.Mesh(d.geometry, lineMat(15, { fragmentShader: 'varying vec4 vCol; void main(){ gl_FragColor = vec4(vCol.rgb, 0.13); }', depthTest: true })); h.renderOrder = 7; h.frustumCulled = false; h.raycast = () => {}; scene.add(d, c, h); return { d, c, h, T: [], K: [] }; };
const PO = mkPath(), PG = mkPath();
const phase = (r, F) => { const P = F.P; if (r.ga) return 'ga'; if (P.fault !== undefined && r.t >= P.fault && (r.ap === 0 && !r.man || (F.o.arch === 'mono' && F.o.f === 'ap1') || (F.o.f === 'roll' && !r.man))) return 'lost'; if (r.ph === 'roll') return 'roll'; if (r.ph === 'flare') return 'flare'; return P.land !== undefined && r.t >= P.land ? 'land' : 'ils'; };
function buildPath(P_, F, col) {
  const L = []; let cur = null, prev = null, idx = 0; P_.T = []; P_.K = []; const cp = [], cc = [], c3 = new T.Color(), n = F.S.length;
  for (let i = 0; i < n; i++) { const r = F.S[i], low = r.ft - THR_FT < 500; if (!low && i % 5 && i !== n - 1) continue; const p = V(r.x, Y(r.ft) + (r.ph === 'roll' ? 0.0012 : GH * 0.4), r.z), c = col || CP[phase(r, F)]; if (prev && p.distanceTo(prev) < 0.0015) continue;
    if (!cur || cur.c !== c) { cur = { p: prev ? [prev.clone(), p] : [p], c }; if (prev) idx++; L.push(cur); } else { cur.p.push(p); idx++; }
    if (prev) { c3.set(c); const g0 = Math.max(hAt(prev.x, prev.z), 0), g1 = Math.max(hAt(p.x, p.z), 0); for (const v of [[prev.x, prev.y, prev.z], [p.x, p.y, p.z], [p.x, g1, p.z], [prev.x, prev.y, prev.z], [p.x, g1, p.z], [prev.x, g0, prev.z]]) { cp.push(...v); cc.push(c3.r, c3.g, c3.b); } }
    P_.T.push(r.t); P_.K.push(idx); prev = p; }
  tubeGeo(L.filter(l => l.p.length > 1), P_.d.geometry); P_.c.geometry.dispose(); const g = P_.c.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
}
let pathN = '';
function drawPaths() {
  const k = FL_N + ''; if (k !== pathN) { pathN = k; buildPath(PO, FL, null); if (FG) buildPath(PG, FG, CGO); }
  const vis = !S.quiz && !inCab(S.view) && S.view !== 'sys' && S.mode !== 'drill';
  for (const [P_, F, on] of [[PO, FL, vis], [PG, FG, vis && !!FG]]) { P_.d.visible = P_.h.visible = on; P_.c.visible = on && S.view !== 'chase' && S.view !== 'top'; if (!on) continue; let lo = 0, hi = P_.T.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P_.T[m] <= S.t) lo = m; else hi = m - 1; } const n = P_.K[lo] || 0; P_.d.geometry.setDrawRange(0, n * SIDES * 6); P_.c.geometry.setDrawRange(0, n * 6); }
}

/* ---------- Pfosten an den Moduswechseln ---------- */
const POSTS = tubes(2.4); POSTS.renderOrder = 9; scene.add(POSTS); let postK = '', POSTL = [];
const MCOL = { locs: '#a855f7', gss: CP.ils, land: CP.land, flare: CP.flare, idle: CP.flare, rollout: CP.roll };
function drawPosts() {
  const k = FL_N + ''; if (k !== postK) { postK = k; POSTL = MODES.concat([['fault', 'Failure'], ['light', 'AUTOLAND light'], ['ga', 'Go-around']]).filter(m => FL.P[m[0]] !== undefined).map(([id, n]) => { const r = at(FL, FL.P[id]); return { id, n, t: FL.P[id], c: id === 'fault' || id === 'light' ? CP.lost : id === 'ga' ? CP.ga : MCOL[id], x: r.x, z: r.z, y: Y(r.ft) + GH * 0.4 }; }); }
  const on = S.marks && !S.quiz && !inCab(S.view) && S.view !== 'sys' && S.view !== 'chase' && S.mode !== 'drill', L = on ? POSTL.filter(p => p.t <= S.t) : []; POSTS.visible = L.length > 0; const kk = k + L.length + S.view; if (POSTS.userData.k === kk) return; POSTS.userData.k = kk;
  tubeGeo(L.map(p => { const h = p.y - THR_EL, up = h > 0.2 ? 0.12 : 0.012; return { p: seg(V(p.x, h > 0.2 ? p.y - 0.1 : THR_EL + 0.001, p.z), V(p.x, p.y + up, p.z), 24), c: p.c }; }), POSTS.geometry);
}

/* ---------- Radiohöhe: Strahl vom Rumpf zum Boden, Skala 100 bis 10 ft neben der Bahn ---------- */
const RAB = tubes(3); RAB.renderOrder = 8; scene.add(RAB); const RASC = tubes(1.4); RASC.renderOrder = 4; scene.add(RASC);
{ const z = -0.034, xa = THR27.x + 0.16, xb = THR27.x - 0.62; tubeGeo([100, 50, 40, 30, 20, 10].map(h => ({ p: seg(V(xa, THR_EL + Y(h), z), V(xb, THR_EL + Y(h), z), 90), c: h === 40 ? CP.flare : '#ffffff', a: h === 40 ? 0.85 : 0.32 })), RASC.geometry); }
let raK = '';
function drawRa() { const a = S.ac, on = S.ra && !S.quiz && !inCab(S.view) && S.view !== 'sys' && a.ft - THR_FT < 2500 && a.ph !== 'roll'; RAB.visible = on; RASC.visible = S.ra && !S.quiz && S.view === 'td'; if (!on) return; const k = S.t.toFixed(2) + OWN.scale.x.toFixed(2); if (k === raK) return; raK = k; const d = dirT(a.hdg), x = a.x - d.x * 0.008, z = a.z - d.z * 0.008, y0 = hAt(x, z) + 0.0008; tubeGeo([{ p: seg(V(x, Y(a.ft) + GH * 0.55 * OWN.scale.x, z), V(x, y0, z), 16), c: '#22d3ee', dash: 0 }, { p: seg(V(x - 0.006, y0, z), V(x + 0.006, y0, z), 4), c: '#22d3ee' }], RAB.geometry); }

/* ---------- Aufsetzzone mit gestreuten Landungen ---------- */
const TDB = group(scene), SCAT = { L: [], key: '', n: 0, N: 240 };
{ const Q = (d0, d1, w, y) => [V(THR27.x - d0 / 1000, y, -w / 1000), V(THR27.x - d1 / 1000, y, -w / 1000), V(THR27.x - d1 / 1000, y, w / 1000), V(THR27.x - d0 / 1000, y, w / 1000)], y = THR_EL + 0.0022, P = Q(BOX.d0, BOX.d1, BOX.y, y), L = tubes(3); tubeGeo(P.map((p, i) => ({ p: seg(p, P[(i + 1) % 4], 60), c: '#22c55e' })), L.geometry); L.renderOrder = 6; const m = pane([P], '#22c55e', 0.16, 3); TDB.add(L, m); }
const dotGeo = new T.CircleGeometry(0.0032, 14); dotGeo.rotateX(-Math.PI / 2); const DOTS = new T.InstancedMesh(dotGeo, new T.MeshBasicMaterial({ color: '#ff2d78', transparent: true, opacity: 0.85, depthWrite: false, fog: false }), SCAT.N); DOTS.count = 0; DOTS.frustumCulled = false; DOTS.renderOrder = 7; DOTS.raycast = () => {}; TDB.add(DOTS);
// Rechnet je Bild ein paar Landungen, damit nichts stockt
function drawScatter() {
  TDB.visible = S.box && !S.quiz && !inCab(S.view) && S.view !== 'sys'; if (!S.box || S.quiz) return; const k = S.hw + ',' + S.cw; if (k !== SCAT.key) { SCAT.key = k; SCAT.L = []; DOTS.count = 0; }
  if (SCAT.L.length >= SCAT.N) return; const L = scatter(8, { hw: S.hw, cw: S.cw }, 77 + SCAT.L.length * 131), m4 = new T.Matrix4(); for (const p of L) { m4.makeTranslation(THR27.x - p.d / 1000, THR_EL + 0.0026, -p.y / 1000); DOTS.setMatrixAt(SCAT.L.length, m4); SCAT.L.push(p); } DOTS.count = SCAT.L.length; DOTS.instanceMatrix.needsUpdate = true;
}
const scatStat = () => { const L = SCAT.L, n = L.length; if (!n) return null; const d = L.map(p => p.d).sort((a, b) => a - b), y = L.map(p => Math.abs(p.y)).sort((a, b) => a - b); return { n, mid: d[n >> 1], lo: d[0], hi: d[n - 1], y: y[n - 1] }; };

/* ---------- Seitenwind ---------- */
const WIND = [0, 1, 2].map(() => { const a = arrow('#38bdf8', 0.0006); scene.add(a); return a; });
function drawWind(now) { const on = Math.abs(S.cw) > 9 && S.mode === 'show' && !S.quiz && (S.view === 'chase' || S.view === 'td') && S.ac.ft - THR_FT < 600, s = Math.sign(FL.o.cw), u = (now / 1600) % 1; WIND.forEach((a, i) => { a.visible = on; if (on) a.set(V(OWN.position.x - 0.03 + i * 0.03, OWN.position.y + 0.012, OWN.position.z - s * (0.075 - 0.02 * ((u + i * 0.33) % 1))), V(0, 0, s), 0.022); }); }

function showFields(now) {
  const q = !!S.quiz, o = !inCab(S.view) && S.view !== 'sys' && !q && S.mode !== 'drill'; BEAM.visible = S.beam && o && S.view !== 'chase' && S.view !== 'td'; AHG.visible = S.ah && o; DHG.visible = S.dh && o; MON.visible = S.mon && o; drawPosts(); drawRa(); drawScatter(); drawWind(now);
}
