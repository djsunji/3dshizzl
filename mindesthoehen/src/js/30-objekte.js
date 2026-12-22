// Gegenstände im Bild: Dejans A321neo (aus a321neo/src, nach Bildschirmgrösse vergrössert), Flugweg, Lot zum Boden, Höhenmesserfehler,
// Funkfeuer und Punkte der Luftstrassen.
const COL = { moca: '#ffa31a', mea: '#4d9bff', mora: '#c77dff', grid: '#2fd08a', msa: '#ff7aa8', own: '#ff4fa0', red: '#ff3b4a', ok: '#3ddc7f' };
const OWN = group(scene); OWN.rotation.order = 'YXZ'; const OWNL = 0.0445; let A321 = null;
(function makeOwn() {
  try {
    A321 = window.makeA321(T, renderer, { srgb: false }); A321.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    const k = 0.001; A321.ROOT.scale.setScalar(k); A321.ROOT.position.set(-(A321.OX - 21.5) * k, -A321.CY * k, 0); OWN.add(A321.ROOT); A321.pose({ gear: 0, conf: 0 });
  } catch (e) { console.error('A321', e); fail('The aircraft could not be built. Please reload the page.'); }
})();
const headRot = t => (90 - t) * DEG;
let fanA = 0; function spinFans(dt) { if (A321 && A321.fans) { fanA += dt * 9; for (const f of A321.fans) f.set(fanA); } }
const PATHL = tubes(3), PATHI = tubes(2.2), DROP = tubes(1.6), RAY = tubes(2.4), PIN = tubes(3); PATHL.renderOrder = 12; PATHI.renderOrder = 12; DROP.renderOrder = 11; RAY.renderOrder = 13; PIN.renderOrder = 14; scene.add(PATHL, PATHI, DROP, RAY, PIN);
flHooks.push(R => {
  const st = R.n > 60 ? 2 : 1, ok = [1, 0.31, 0.63], bad = [1, 0.23, 0.29], P0 = [], cs = [], Q = []; let err = 0;
  for (let i = 0; i < R.n; i += i + st < R.n ? st : 1) { P0.push(V(R.X[i], Y(R.TRUE[i]), R.Z[i])); cs.push(R.TRUE[i] < lowNeed(R, i) ? bad : ok); Q.push(V(R.X[i], Y(R.IND[i]), R.Z[i])); err = Math.max(err, Math.abs(R.TRUE[i] - R.IND[i])); if (i === R.n - 1) break; }
  tubeGeo(P0.length > 1 ? [{ p: P0, cs }] : [], PATHL.geometry); R.err = err; R.low = cs.includes(bad); tubeGeo(err > 120 ? [{ p: Q, c: '#ffffff', a: 0.95, dash: Math.round(Q.length / 3) }] : [], PATHI.geometry);
});
// Was hier mindestens nötig ist: auf der Luftstrasse die MOCA, sonst die Grid MORA
function lowNeed(R, i) { const m = minsAt(R.r, R.SEG[i], R.X[i], R.Z[i]); return (R.r ? m.moca : m.grid) - 1; }
let dropK = '';
function drawDrop() { const a = S.ac, k = a.x.toFixed(1) + a.z.toFixed(1) + a.ft.toFixed(0) + S.fly; if (k === dropK) return; dropK = k; tubeGeo(S.fly ? [{ p: seg(V(a.x, Y(a.ft), a.z), V(a.x, Y(a.g), a.z), 6), c: '#ffffff', a: 0.75 }] : [], DROP.geometry); }

/* ---------- Funkfeuer (Sechseck am Boden und Mast) und Luftstrassen (Mittellinie in Höhe der MEA) ---------- */
const NAVG = group(scene), AWY = {};
for (const k in P) {
  const p = P[k], y = Y(p.g); if (!p.vor) continue; const s = 2.6, hex = r => [...Array(6)].map((_, i) => V(p.x + Math.cos(i * TAU / 6) * r, Math.max(y, hY(p.x + Math.cos(i * TAU / 6) * r, p.z + Math.sin(i * TAU / 6) * r)) + 0.35, p.z + Math.sin(i * TAU / 6) * r));
  const m = tubes(2.6, { depthTest: false }); m.renderOrder = 6; tubeGeo([{ p: hex(s), c: '#ffffff', closed: true }, { p: [V(p.x, y, p.z), V(p.x, y + 2.2, p.z)], c: '#ffffff' }], m.geometry); NAVG.add(m); p.mesh = m;
}
for (const k in RT) {
  const R = RT[k], L = [], pts = []; R.seg.forEach(s => pts.push(V(s.a.x, Y(s.mea), s.a.z), V(s.b.x, Y(s.mea), s.b.z)));
  L.push({ p: pts.filter((q, i) => !i || q.distanceTo(pts[i - 1]) > 0.01), c: '#ffffff' });
  R.fx.forEach((f, i) => { const p = P[f], t = Math.max(...[R.seg[i - 1], R.seg[i]].filter(Boolean).map(s => s.mea)); L.push({ p: seg(V(p.x, Y(p.g), p.z), V(p.x, Y(t), p.z), 8), c: '#ffffff', a: 0.55 }); });
  const m = tubes(2.4); m.renderOrder = 10; tubeGeo(L, m.geometry); NAVG.add(m); AWY[k] = m;
}
/* ---------- Höchster Punkt der Auswahl: Lot vom Gipfel bis zur Fläche, unten weiss (Gelände), oben farbig (Abstand) ---------- */
const PEAK = mesh(new T.ConeGeometry(1, 2.4, 4), new T.MeshBasicMaterial({ color: '#ff3b4a' }), scene, null, [Math.PI, 0, 0]); PEAK.renderOrder = 14;
let pinInfo = null;
function drawPin() {
  const i = pinInfo = selInfo(S.sel); PEAK.visible = PIN.visible = !!i; if (!i) return; const h = i.hi, a = V(h.x, Y(h.ft), h.z), b = V(h.x, Y(i.alt), h.z); PEAK.position.copy(a).add(V(0, 0.2, 0));
  tubeGeo([{ p: seg(a, b, 6), c: i.k === 's' ? (i.wide ? COL.mora : COL.moca) : i.k === 'c' ? COL.grid : COL.msa }, { p: [...Array(20)].map((_, q) => V(h.x + Math.cos(q / 20 * TAU) * 1.4, b.y, h.z + Math.sin(q / 20 * TAU) * 1.4)), c: '#ffffff', closed: true }], PIN.geometry);
}
/* ---------- Funkstrahl: Grenze der Sichtlinie vom Funkfeuer über das höchste Hindernis bis unter das Flugzeug ---------- */
let rayK = ''; const RX = { ok: true, v: '', need: 0, blk: null };
function drawRay() {
  RAY.visible = !!S.tune; if (!S.tune) return; const a = S.ac, v = S.tune === 'auto' ? (FL.r ? (a.d <= RT[FL.r].cop ? RT[FL.r].va : RT[FL.r].vb) : 'LOM') : S.tune, k = [v, a.x.toFixed(1), a.z.toFixed(1), a.ft.toFixed(0)].join(); if (k === rayK) return; rayK = k;
  const p = P[v], need = losFt(p, a.x, a.z), L = Math.hypot(a.x - p.x, a.z - p.z); RX.v = v; RX.need = need; RX.ok = a.ft >= need; RX.blk = losBlock(p, a.x, a.z);
  const h0 = p.g + VORMAST, cv2 = s => s * s / (2 * RE43) * 1000 / FTM, m = (a.ft - h0 - cv2(L)) / L, Q = []; for (let i = 0; i <= 40; i++) { const s = L * i / 40; Q.push(V(p.x + (a.x - p.x) * i / 40, Y(h0 + m * s + cv2(s)), p.z + (a.z - p.z) * i / 40)); }
  let cut = 40; if (!RX.ok) { for (let i = 1; i <= 40; i++) if (Q[i].y < hY(Q[i].x, Q[i].z)) { cut = i; break; } }
  const lines = [{ p: Q.slice(0, cut + 1), c: RX.ok ? COL.ok : COL.red }]; if (!RX.ok) { const b = RX.blk, y = hY(b.x, b.z) + 0.3; lines.push({ p: [...Array(16)].map((_, q) => V(b.x + Math.cos(q / 16 * TAU) * 1.6, y, b.z + Math.sin(q / 16 * TAU) * 1.6)), c: COL.red, closed: true }); } tubeGeo(lines, RAY.geometry);
}
