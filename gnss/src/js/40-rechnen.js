// Rechnen: Satelliten in Sicht, DOP, RAIM, Lagefehler, Entfernungskugeln mit Uhrfehler, Linien und Signale.
const G = { th: 0, used: [], nUse: 0, nEff: 0, raim: 'na', dop: null, err: null, capSats: [], capFix: null, capC: [] };
const _r = new T.Vector3();
let needCompute = true, uiDirty = true;

function inv4(A) { // Gauss-Jordan, 4×4
  const M = A.map((r, i) => [...r, ...[0, 1, 2, 3].map(j => i === j ? 1 : 0)]);
  for (let c = 0; c < 4; c++) {
    let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-9) return null;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let j = 0; j < 8; j++) M[c][j] /= d;
    for (let r = 0; r < 4; r++) if (r !== c) { const k = M[r][c]; if (k) for (let j = 0; j < 8; j++) M[r][j] -= k * M[c][j]; }
  }
  return M.map(r => r.slice(4));
}
// Zeilen der Geometriematrix: Richtung zum Satelliten (Ost, Nord, Oben) und 1 für die Empfängeruhr
const gRow = s => [-s.ve, -s.vn, -s.vu, 1];
function dopOf(list) {
  if (list.length < 4) return null;
  const A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (const s of list) { const g = gRow(s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) A[i][j] += g[i] * g[j]; }
  const Q = inv4(A); if (!Q) return null;
  const q = i => Math.max(0, Q[i][i]);
  const d = { g: Math.sqrt(q(0) + q(1) + q(2) + q(3)), p: Math.sqrt(q(0) + q(1) + q(2)), h: Math.sqrt(q(0) + q(1)), v: Math.sqrt(q(2)), t: Math.sqrt(q(3)), Q };
  return d.p > 99 ? null : d;
}
// Lagefehler (m), wenn ein Satellit einen falschen Wert sendet: dx = (GᵀG)⁻¹ Gᵀ dρ
function posErr(list, f, km) {
  const d = dopOf(list); if (!d) return null;
  const g = gRow(f), x = [0, 1, 2].map(i => (d.Q[i][0] * g[0] + d.Q[i][1] * g[1] + d.Q[i][2] * g[2] + d.Q[i][3] * g[3]) * km * 1000);
  return { h: Math.hypot(x[0], x[1]), v: Math.abs(x[2]) };
}
const DOPQ = p => p <= 2 ? { n: 'excellent', c: 'var(--ar-good)' } : p <= 5 ? { n: 'good', c: 'var(--ar-good)' } : p <= 10 ? { n: 'moderate', c: 'var(--ar-warn)' } : { n: 'poor', c: 'var(--ar-bad)' };

function compute() {
  const th = theta(S.t); G.th = th;
  sunDir.copy(SUN_ECI); rotY(sunDir, -th); sunL.position.copy(sunDir).multiplyScalar(300);
  orbG.rotation.y = -th; skyG.rotation.y = -th; if (orbG.visible) buildTrails();
  for (const s of SATS) {
    satPos(s, S.t, th, s.p); s.excl = false;
    _r.subVectors(s.p, R0); s.rho = _r.length(); _r.divideScalar(s.rho);
    s.ve = _r.dot(EAST); s.vn = _r.dot(NORTH); s.vu = _r.dot(UP); // Richtung vom Flugzeug zum Satelliten (Ost, Nord, Oben)
    s.el = Math.asin(clamp(s.vu, -1, 1)) / DEG; s.az = (Math.atan2(s.ve, s.vn) / DEG + 360) % 360;
    s.vis = S.sys[s.sys] && s.el > 0;
    s.inMask = s.vis && s.el >= S.mask;
    s.use = s.inMask && !S.off.has(s.id) && s.sys !== 'sbas'; // EGNOS sendet Korrekturen, keine Entfernungen
  }
  let used = SATS.filter(s => s.use);
  const nEff = used.length + (S.baro ? 1 : 0), f = S.fault ? SAT[S.fault] : null, fUsed = !!(f && f.use);
  let st;
  if (fUsed) {
    if (nEff >= 6) { f.excl = true; used = used.filter(s => s !== f); st = 'excl'; }
    else st = nEff === 5 ? 'alert' : 'undet';
  } else st = nEff >= 6 ? 'ok' : nEff === 5 ? 'fd' : 'na';
  G.used = used; G.nUse = used.length; G.nEff = nEff; G.raim = st;
  G.dop = dopOf(used);
  G.err = fUsed && !f.excl ? posErr(used, f, 0.3) : null; // der fehlerhafte Satellit sendet 300 m zu viel
  if (S.caps) computeCaps(); else G.capFix = null;
  updLines(); uiDirty = true; dirty = true;
}

/* ---------- Vier Entfernungskugeln und die Lösung aus nur drei Satelliten ---------- */
function bestSet(list, k) { // Auswahl mit dem kleinsten PDOP
  let best = null, bp = 1e9;
  const pick = (from, cur) => {
    if (cur.length === k) { const d = dopOf(cur); if (d && d.p < bp) { bp = d.p; best = cur.slice(); } return; }
    for (let i = from; i < list.length; i++) { cur.push(list[i]); pick(i + 1, cur); cur.pop(); }
  };
  pick(0, []); return best || [];
}
function solve3(A, y) {
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const D = det(A); if (Math.abs(D) < 1e-12) return null;
  return [0, 1, 2].map(c => det(A.map((row, i) => row.map((v, j) => j === c ? y[i] : v))) / D);
}
function computeCaps() {
  if (G.capSats.length !== 4 || G.capSats.some(s => !s.use)) G.capSats = bestSet(G.used.filter(s => s.el >= 15).sort((a, b) => b.el - a.el).slice(0, 9), 4);
  const cs = G.capSats; if (cs.length !== 4) { G.capFix = null; return; }
  const b = S.clock * 1e-6 * C_KM / 1000; // µs Uhrfehler → Einheiten (1000 km)
  cs.forEach(s => { s.pr = s.rho + b; });
  const x = R0.clone(), d = new T.Vector3();
  for (let it = 0; it < 10; it++) { // Newton: |S_k − x| = Pseudoentfernung für k = 1..3
    const J = [], r = [];
    for (let k = 0; k < 3; k++) { d.subVectors(cs[k].p, x); const L = d.length(); J.push([-d.x / L, -d.y / L, -d.z / L]); r.push(-(L - cs[k].pr)); }
    const dx = solve3(J, r); if (!dx) break;
    x.x += dx[0]; x.y += dx[1]; x.z += dx[2]; if (Math.hypot(...dx) < 1e-8) break;
  }
  G.capFix = b > 0 ? x : null;
}
function drawCaps() {
  capG.visible = S.caps && G.capSats.length === 4;
  if (!capG.visible) { G.capC = []; return; }
  const cs = G.capSats, M = G.capFix ? R0.clone().lerp(G.capFix, 0.5) : R0, ext = Math.max(1.25, G.capFix ? G.capFix.distanceTo(R0) * 0.75 + 0.9 : 0);
  const prm = cs.reduce((a, s) => a + s.pr, 0) / 4, th = Math.min(0.6, ext / prm);
  if (Math.abs(th - capTheta) > capTheta * 0.04) capGeo(th);
  const edges = [];
  G.capC = cs.map((s, k) => {
    const ax = M.clone().sub(s.p).normalize(), m = capMesh[k];
    m.position.copy(s.p); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), ax); m.scale.setScalar(s.pr);
    const a = new T.Vector3().crossVectors(ax, UP); if (a.lengthSq() < 1e-6) a.copy(EAST); a.normalize(); const bb = new T.Vector3().crossVectors(ax, a);
    edges.push({ p: circle(s.p.clone().addScaledVector(ax, s.pr * Math.cos(capTheta)), a, bb, s.pr * Math.sin(capTheta), 120), c: CAPC[k], a: 0.95, closed: true });
    const q = (k * 90 + 35) * DEG; // Beschriftung auf der Fläche, für jede Kugel in eine andere Richtung
    return s.p.clone().addScaledVector(ax, s.pr).addScaledVector(a, Math.cos(q) * ext * 0.62).addScaledVector(bb, Math.sin(q) * ext * 0.62);
  });
  tubeGeo(edges, capEdge.geometry);
  fixDot.visible = fixLine.visible = !!G.capFix;
  if (G.capFix) { fixDot.position.copy(G.capFix); fixDot.scale.setScalar(6 * PX.k * camera.position.distanceTo(G.capFix)); tubeGeo([{ p: seg(G.capFix, R0, 24), c: '#e0364b', a: 1, dash: 14 }], fixLine.geometry); }
}

/* ---------- Linien zum Flugzeug, Wege durch die Ionosphäre, EGNOS ---------- */
const SHOW = { lines: true, pulses: true, labels: true, orbits: true, horizon: true };
function layerHit(D, r) { const b = R0.dot(D); return -b + Math.sqrt(b * b - R0.lengthSq() + r * r); }
function updLines() {
  const L = [], ion = [], sb = [], capCol = new Map(S.caps ? G.capSats.map((s, k) => [s, CAPC[k]]) : []);
  for (const s of SATS) {
    if (!s.vis || s.sys === 'sbas' || S.off.has(s.id)) continue;
    let c = capCol.get(s) || colOf(s), a = TH.lineA, dash = 0;
    if (!s.inMask) { c = '#8c9cab'; a = 0.75; dash = 36; }
    else if (s.id === S.fault && s.use) { c = '#e0364b'; if (s.excl) { dash = 40; a = 0.7; } }
    if (SHOW.lines || capCol.has(s)) L.push({ p: seg(s.p, R0), c, a, dash });
    if (S.iono && s.inMask) { const D = s.p.clone().sub(R0).normalize(); ion.push({ p: [R0.clone().addScaledVector(D, layerHit(D, IONO[0])), R0.clone().addScaledVector(D, layerHit(D, IONO[1]))], c: '#9b5cf6', a: 0.9 }); }
  }
  if (S.sys.sbas) {
    const mcc = STATIONS.filter(st => st.g === 'mcc'), geos = SATS.filter(s => s.sys === 'sbas');
    geos.forEach(g => { if (g.vis) sb.push({ p: seg(g.p, R0), c: '#7c5cf0', a: 0.95, dash: 70 }); mcc.forEach(m => sb.push({ p: seg(g.p, m.p), c: '#7c5cf0', a: 0.55, dash: 60 })); });
    rimsPins.forEach(r => { const m = mcc.reduce((a, b) => a.p.distanceTo(r.p) < b.p.distanceTo(r.p) ? a : b); const mid = r.p.clone().add(m.p).normalize().multiplyScalar(RE + 0.12); sb.push({ p: [r.p, mid, m.p], c: '#9b8af0', a: 0.6 }); });
  }
  // Kontrollsegment: jede Bodenantenne (orange) mit dem Satelliten, den sie gerade lädt; reine Überwachungsstation gestrichelt
  const cl = [];
  if (S.ctrl) for (const st of STATIONS) {
    if (st.g !== 'ctrl' || st.c === '#d6246e') continue;
    const up = st.p.clone().normalize(); let best = null, be = 10 * DEG;
    for (const s of SATS) { if (s.sys !== 'gps') continue; const e = Math.asin(clamp(s.p.clone().sub(st.p).normalize().dot(up), -1, 1)); if (e > be) { be = e; best = s; } }
    if (best) cl.push({ p: seg(best.p, st.p, 24), c: st.c, a: 0.95, dash: /antenna/.test(st.n) ? 0 : 40 });
  }
  tubeGeo(L, sigLines.geometry); tubeGeo(ion, ionoLines.geometry); tubeGeo(sb, sbasLines.geometry); tubeGeo(cl, ctrlLines.geometry);
}
// Schlechte Geometrie für die Lektion: 4 Satelliten auf einer Seite des Himmels, mit möglichst hohem PDOP (höchstens 25)
function poorSet(list) {
  const ang = (a, b) => Math.acos(clamp(a.ve * b.ve + a.vn * b.vn + a.vu * b.vu, -1, 1)), n = list.length;
  let best = null, bp = 0;
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) {
    const set = [list[a], list[b], list[c], list[d]]; let m = 0;
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) m = Math.max(m, ang(set[i], set[j]));
    if (m > 100 * DEG) continue;
    const q = dopOf(set); if (q && q.p <= 25 && q.p > bp) { bp = q.p; best = set; }
  }
  return best;
}
let pulseT = 0;
function updPulses(dt) {
  pulseT = (pulseT + dt * 0.5) % 1;
  const pos = pulseGeo.attributes.position.array, col = pulseGeo.attributes.color.array; let n = 0;
  if (SHOW.pulses) for (const s of SATS) {
    if (!(s.use || s.sys === 'sbas' && s.vis)) continue;
    _col.set(s.id === S.fault && !s.excl ? '#e0364b' : colOf(s));
    for (let k = 0; k < PULSE_N; k++) {
      const f = (pulseT + k / PULSE_N + s.idx * 0.137) % 1;
      pos[n * 3] = s.p.x + (R0.x - s.p.x) * f; pos[n * 3 + 1] = s.p.y + (R0.y - s.p.y) * f; pos[n * 3 + 2] = s.p.z + (R0.z - s.p.z) * f;
      col[n * 3] = _col.r; col[n * 3 + 1] = _col.g; col[n * 3 + 2] = _col.b; n++;
    }
  }
  pulseGeo.setDrawRange(0, n); pulseGeo.attributes.position.needsUpdate = true; pulseGeo.attributes.color.needsUpdate = true;
  return n;
}
