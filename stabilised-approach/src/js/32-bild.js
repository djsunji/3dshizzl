// Was der Anflug braucht, im Raum gezeichnet: der erlaubte Kanal von ± 1 Punkt um den Gleitweg, die beiden Tore bei 1,000 und 500 ft, die
// geflogene Bahn (grün stabil, rot nicht stabil, blau Durchstarten) mit Vorhang bis zum Boden, die Hindernisfläche des Fehlanflugs mit
// seinen drei Abschnitten, der Soll-Weg des Fehlanflugs und die beiden Kräfte, die der Körper spürt.
const XR = x => (x - LOC.x) * 1000 / LOC_THR;                     // Breite wächst mit dem Abstand vom Localizer
const GPY = (x, d) => THR_EL + (x - GS.x) * Math.tan((GPA + d * DOT_GS) * DEG), GPZ = (x, d) => d * 0.0525 * XR(x);
const flat = (c, a, o) => new T.MeshBasicMaterial(Object.assign({ color: new T.Color(c), transparent: true, opacity: a, depthWrite: false, side: T.DoubleSide }, o));
const quads = Q => { const p = []; for (const [a, b, c, d] of Q) for (const v of [a, b, c, a, c, d]) p.push(v.x, v.y, v.z); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g; };

/* ---------- Kanal ---------- */
const TUBE = group(scene);
{ const x0 = THR27.x + 0.15, x1 = THR27.x + 7 * NMK, C_ = [[-1, -1], [-1, 1], [1, 1], [1, -1]], at = (x, c) => V(x, GPY(x, c[1]), GPZ(x, c[0]));
  const L = tubes(1.6); tubeGeo([...C_.map(c => ({ p: seg(at(x0, c), at(x1, c), 80), c: COK, a: 0.75, a1: 0.35 })), { p: seg(V(x0, GPY(x0, 0), 0), V(x1, GPY(x1, 0), 0), 160), c: '#ffffff', a: 0.8, a1: 0.4, dash: 60 }], L.geometry); L.renderOrder = 5; TUBE.add(L);
  const m = new T.Mesh(quads(C_.map((c, i) => [at(x0, c), at(x1, c), at(x1, C_[(i + 1) % 4]), at(x0, C_[(i + 1) % 4])])), flat(COK, 0.07)); m.renderOrder = 3; m.raycast = () => {}; TUBE.add(m); }

/* ---------- Tore ---------- */
const GATES = [1000, 500].map(h => {
  const g = group(scene), x = xAt(h), k = 1.0, P = [[-k, -k], [-k, k], [k, k], [k, -k]].map(c => V(x, GPY(x, c[1]) - 0, GPZ(x, c[0]))), L = tubes(5), f = new T.Mesh(quads([P]), flat('#ffffff', 0.12)); f.renderOrder = 4; L.renderOrder = 6; f.raycast = () => {}; g.add(L, f); return { h, x, g, L, f, P, c: '' };
});
function gateColor(h) { if (!FL || S.t < (FL.P['h' + h] ?? 1e9)) return S.imc || FL.o.imc ? (h === 1000 ? '#ffffff' : '#9fb0c6') : h === 500 ? '#ffffff' : '#9fb0c6'; const f = gate(FL, h); return f && f.length ? CBAD : COK; }
function drawGates() { for (const G of GATES) { G.g.visible = S.gates && S.mode !== 'decide' && !S.quiz && S.view !== 'lev'; const c = gateColor(G.h); if (c === G.c) continue; G.c = c; tubeGeo(G.P.map((p, i) => ({ p: seg(p, G.P[(i + 1) % 4], 6), c })), G.L.geometry); G.f.material.color.set(c); } }
// Entscheidungshöhe: dünner bernsteinfarbener Rahmen
const DAF = tubes(3); DAF.renderOrder = 6; scene.add(DAF); { const x = xAt(DA), w = 0.09, y = GPY(x, 0); tubeGeo([{ p: [V(x, y, -w), V(x, y, w)], c: '#f59e0b' }, { p: [V(x, y - 0.012, -w), V(x, y + 0.012, -w)], c: '#f59e0b' }, { p: [V(x, y - 0.012, w), V(x, y + 0.012, w)], c: '#f59e0b' }], DAF.geometry); }

/* ---------- Geflogene Bahn ---------- */
const mkPath = () => { const d = tubes(4), r = tubes(1.6), c = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide })); d.renderOrder = 8; r.renderOrder = 7; c.renderOrder = 3; c.frustumCulled = false; c.raycast = () => {}; scene.add(d, r, c); return { d, r, c, T: [], K: [], key: '', shown: false }; };
const PO = mkPath(), PG = mkPath(), ST_P = 5;
const phaseCol = (r, o) => (r.ga ? CGA : r.ph === 'roll' || r.ph === 'flare' ? '#94a3b8' : r.ft - THR_FT > 1060 ? '#cbd5e1' : S.mode === 'decide' && !S.shown ? '#cbd5e1' : checks(r, o).every(c => c.ok) || r.ft - THR_FT < 90 ? COK : CBAD);
function buildPath(P_, F, col) {
  const L = [], T_ = []; let cur = null, prev = null, idx = 0; P_.T = []; P_.K = []; const cp = [], cc = [], c3 = new T.Color();
  for (let i = 0; i < F.S.length; i += ST_P) { const r = F.S[i], p = V(r.x, Y(r.ft) + GH, r.z), c = col || phaseCol(r, F.o); if (prev && p.distanceTo(prev) < 0.004) continue; if (!cur || cur.c !== c) { const n = { p: prev ? [prev.clone(), p] : [p], c, a: 1 }; if (prev) { idx++; } L.push(n); cur = n; } else { cur.p.push(p); idx++; }
    if (prev) { c3.set(c); const g0 = hAt(prev.x, prev.z), g1 = hAt(p.x, p.z), q = [[prev.x, prev.y, prev.z], [p.x, p.y, p.z], [p.x, g1, p.z], [prev.x, prev.y, prev.z], [p.x, g1, p.z], [prev.x, g0, prev.z]]; for (const v of q) { cp.push(...v); cc.push(c3.r, c3.g, c3.b); } }
    P_.T.push(r.t); P_.K.push(idx); prev = p; }
  const ok = L.filter(l => l.p.length > 1); if (L[0] && L[0].p.length < 2) for (let i = 0; i < P_.K.length; i++) P_.K[i] = P_.K[i];
  tubeGeo(ok, P_.d.geometry); tubeGeo(ok.map(l => ({ p: l.p, c: col || '#ffffff', a: 0.3 })), P_.r.geometry);
  P_.c.geometry.dispose(); const g = P_.c.geometry = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(cp, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cc, 3));
}
const wantPaths = () => !inCab(S.view) && S.view !== 'gate' || S.view === 'gate';
let pathN = -1, pathL = 0;
function drawPaths(now) {
  const live = FL.live, k = FL_N + '|' + (live ? Math.floor(FL.S.length / 10) : 0) + (S.mode === 'decide' ? !!S.shown : ''); if (k !== pathN && (!live || now - pathL > 250 || pathL > now)) { pathL = now; pathN = k; buildPath(PO, FL, null); if (FG) buildPath(PG, FG, CGO); }
  const vis = !S.quiz && !inCab(S.view); for (const [P_, F, on] of [[PO, FL, vis], [PG, FG, vis && !!FG]]) {
    P_.d.visible = P_.c.visible = on; P_.r.visible = on && !live && S.mode === 'show' && S.view !== 'chase'; if (!on) continue; let lo = 0, hi = P_.T.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (P_.T[m] <= S.t) lo = m; else hi = m - 1; }
    const n = P_.K[lo] || 0; P_.d.geometry.setDrawRange(0, n * SIDES * 6); P_.c.geometry.setDrawRange(0, n * 6); P_.c.visible = on && S.view !== 'chase' && S.view !== 'top'; }
}

/* ---------- Fehlanflug: Abschnitte, Fläche mit 2.5 %, Soll-Weg ---------- */
const SOCX = xAt(DA) - 1.18, HL_FT = 150, SOC_FT = THR_FT + DA - HL_FT, FINX = XTURN, oisFt = x => SOC_FT + Math.max(0, SOCX - x) * 0.025 / FTK;
const OIS = group(scene);
{ const wd = x => 0.16 + Math.max(0, xAt(DA) - x) * 0.055, sl = (x0, x1, c) => { const P = [], n = 8; for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); P.push([V(a, Y(oisFt(a)), -wd(a)), V(b, Y(oisFt(b)), -wd(b)), V(b, Y(oisFt(b)), wd(b)), V(a, Y(oisFt(a)), wd(a))]); } const m = new T.Mesh(quads(P), flat(c, 0.3)); m.renderOrder = 3; m.raycast = () => {}; OIS.add(m); return [-1, 0, 1].map(s => ({ p: seg(V(x0, Y(oisFt(x0)), s * wd(x0)), V(x1, Y(oisFt(x1)), s * wd(x1)), 4), c, a: s ? 0.9 : 0.6, dash: s ? 0 : 24 })); };
  const E_ = -12.2, L = [...sl(xAt(DA), SOCX, '#f59e0b'), ...sl(SOCX, FINX, '#f97316'), ...sl(FINX, E_, '#a855f7')]; for (const x of [xAt(DA), SOCX, FINX]) L.push({ p: [V(x, Y(oisFt(x)), -wd(x)), V(x, Y(oisFt(x)), wd(x))], c: '#ffffff' }); const t = tubes(2.4); tubeGeo(L, t.geometry); t.renderOrder = 6; OIS.add(t); }
const MAP_ = tubes(2.6); MAP_.renderOrder = 6; scene.add(MAP_);
const REF = fly({}, { agl: DA, long: 190 }); { const p = REF.S.filter((r, i) => i % 8 === 0 && r.t > REF.P.ga).map(r => V(r.x, Y(r.ft) + GH, r.z)); tubeGeo([{ p, c: '#ffffff', a: 0.95, dash: 70 }], MAP_.geometry); }

/* ---------- Was der Körper spürt: Schwerkraft, Trägheit und Summe ---------- */
const FA = { g: arrow('#94a3b8', 0.0009), a: arrow('#f59e0b', 0.0009), s: arrow('#ff3b5c', 0.0012) }; for (const k in FA) { FA[k].visible = false; scene.add(FA[k]); }
let axS = 0;
function feltPitch() { const a = S.ac, b = at(FL, Math.max(0, S.t - 0.6)), c = at(FL, Math.min(FL.end, S.t + 0.6)); return Math.atan2((c.kt - b.kt) * KT / 1.2 + G0 * Math.sin(a.gam * DEG), G0 * Math.cos(a.gam * DEG)) / DEG; }   // scheinbare Längsneigung aus der Kraft
function drawFelt() {
  const on = S.felt && !inCab(S.view) && !S.quiz; for (const k in FA) FA[k].visible = on; if (!on) return; const a = S.ac, b = at(FL, Math.max(0, S.t - 0.6)), c = at(FL, Math.min(FL.end, S.t + 0.6)), ax = (c.kt - b.kt) * KT / 1.2 / G0; axS = ax; const d = dirT(a.trk), o = OWN.position.clone(), L = 0.036;
  const g = V(0, -L, 0), i = V(-d.x * ax * L, 0, -d.z * ax * L); FA.g.set(o, V(0, -1, 0), L); if (Math.abs(ax) > 0.03) FA.a.set(o, i.clone().normalize(), Math.abs(ax) * L * 1.6); else FA.a.visible = false; const s = g.add(i.multiplyScalar(1.6)); FA.s.set(o, s.clone().normalize(), s.length());
}
function showFields() {
  const q = !!S.quiz, dec = S.mode === 'decide'; TUBE.visible = S.tube && !(S.low && (S.view === 'chase' || S.view === 'pilot')) && !q && !dec && S.view !== 'lev'; drawGates(); DAF.visible = (S.da || !!FL.o.fog) && !q && !dec && !inCab(S.view); OIS.visible = S.ois && !q; MAP_.visible = S.ois && !q && !inCab(S.view); drawFelt();
}
