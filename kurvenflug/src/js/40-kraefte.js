// Kreise, Radien, geflogene Bahnen, Kräfte am Flugzeug (von aussen und aus dem Flugzeug gesehen), Fahrt an den Flügelspitzen,
// Flugrichtung und Nase beim Schieben, Wegpunkt und Bodenkreis.
const KC = { lift: '#22c55e', vert: '#7fd6a0', horz: '#ffb21e', wt: '#ff5a6a', app: '#c084fc', cf: '#38bdf8', side: '#ff8a3d', in: '#ffb21e', out: '#38a3ff' };
const RINGS = tubes(3), SPOKE = tubes(2.2), TRAILS = tubes(3.4), TIPT = tubes(2.2), HELP = tubes(2.4), MARK = tubes(3), DASHF = tubes(2.4);
RINGS.renderOrder = 5; SPOKE.renderOrder = 5; TRAILS.renderOrder = 6; TIPT.renderOrder = 6; HELP.renderOrder = 12; MARK.renderOrder = 5; DASHF.renderOrder = 12; HELP.material.depthTest = false; DASHF.material.depthTest = false; scene.add(RINGS, SPOKE, TRAILS, TIPT, HELP, MARK, DASHF);
const steady = s => S.cmp !== 'spiral' && S.cmp !== 'stall' && S.cmp !== 'lead' && !S.man && Math.abs(s.rate) > 0.25 && !s.stall;
let ringK = '';
function drawRings() {
  const on = S.rings && !inCab(S.view) && !['front', 'above', 'side'].includes(S.view), L = [], M = [], key = []; F.forEach(s => { s.ring = null; if (!on || !steady(s)) return; const c = centre(s); if (c.R > 60) return; s.ring = c; key.push([c.x.toFixed(3), c.z.toFixed(3), c.R.toFixed(3), s.x.toFixed(2), s.z.toFixed(2), Math.round(s.ft / 20)].join()); });
  const k = key.join('|') + fleetId; if (k === ringK) return; ringK = k;
  F.forEach(s => { const c = s.ring; if (!c) return; const y = Y(s.ft); L.push({ p: [...Array(90)].map((_, i) => V(c.x + Math.cos(i / 90 * TAU) * c.R, y, c.z + Math.sin(i / 90 * TAU) * c.R)), c: s.col, a: near(S.view) ? 0.45 : 0.85, closed: true }); if (!near(S.view)) M.push({ p: seg(V(c.x, y, c.z), V(s.x, y, s.z), 40), c: s.col, a: 0.95, dash: 16 }); });
  tubeGeo(L, RINGS.geometry); tubeGeo(M, SPOKE.geometry);
}
/* ---------- geflogene Bahn und Flügelspitzen ---------- */
hooks.push(() => { F.forEach(s => { s.tr = []; s.tl = []; s.tR = []; }); tubeGeo([], TRAILS.geometry); tubeGeo([], TIPT.geometry); ringK = ''; });
let trN = 0;
function trailAdd() {
  let ch = false; for (const s of F) { const l = s.tr[s.tr.length - 1], st = Math.max(0.012, s.V * 0.0004); if (l && Math.hypot(l.x - s.x, l.z - s.z) + Math.abs(l.y - Y(s.ft)) < st) continue; ch = true; s.tr.push(V(s.x, Y(s.ft), s.z)); if (s.tr.length > 500) s.tr.shift(); }
  const s = F[0]; if (near(S.view) && s.ax) { const h = s.T.span / 2000, p = s.g.position, q = s.tl[s.tl.length - 1], a = p.clone().addScaledVector(s.ax.r, -h), b = p.clone().addScaledVector(s.ax.r, h); if (!q || q.distanceTo(a) > h * 0.35) { s.tl.push(a); s.tR.push(b); if (s.tl.length > 130) { s.tl.shift(); s.tR.shift(); } if (s.tl.length > 1) { const o = s.rate >= 0; tubeGeo([{ p: s.tl, c: S.tips ? (o ? KC.out : KC.in) : '#ffffff', a: 0, a1: 0.9 }, { p: s.tR, c: S.tips ? (o ? KC.in : KC.out) : '#ffffff', a: 0, a1: 0.9 }], TIPT.geometry); } } }
  if (ch && ++trN % 2 === 0) tubeGeo(F.filter(s => s.tr.length > 1).map(s => ({ p: s.tr, c: S.cmp === '' || S.man || S.cmp === 'wind' ? '#ffffff' : s.col, a: 0.15, a1: 0.95 })), TRAILS.geometry);
}
/* ---------- Kräfte: Länge 1 = Gewicht ---------- */
const mkA = c => { const a = arrow(c, 0.03); a.userData.mat.color.multiplyScalar(0.62); a.userData.mat.emissiveIntensity = 0.28; a.userData.mat.envMapIntensity = 0.15; a.traverse(o => { if (o.material) { o.material.depthTest = false; o.material.transparent = true; o.renderOrder = 13; } }); a.visible = false; scene.add(a); return a; };
const ARR = {}; for (const k of ['lift', 'vert', 'horz', 'wt', 'app', 'cf', 'side', 'in', 'out', 'path', 'nose']) ARR[k] = mkA(KC[k] || (k === 'path' ? '#ffffff' : '#ffe14a'));
const TIPP = {}; let dashK = '';
function put(k, a, d, L, u, r) { const o = ARR[k]; o.scale.setScalar(u * (r || 1)); o.set(a, d, L / (r || 1)); o.visible = L > 0.02; TIPP[k] = a.clone().addScaledVector(d.clone().normalize(), L * u); return TIPP[k]; }
function drawForces() {
  for (const k in ARR) ARR[k].visible = false; for (const k in TIPP) delete TIPP[k]; const s = F[0], A = s.ax, nah = near(S.view) && s.k < 3; HELP.visible = DASHF.visible = nah; if (!nah) return;
  const L = [], u = Math.max(s.T.len, s.T.span) / 1000 * 0.56 * Math.min(1, 2.3 / Math.max(1, s.n)) * s.k, p = A.p, dn = V(0, -1, 0), up = V(0, 1, 0), b = s.bank * DEG;
  if (S.forces) {
    const lt = put('lift', p, A.u, s.n, u); put('wt', p, dn, 1, u); if (Math.abs(s.y) > 0.015) put('side', p, A.r.clone().multiplyScalar(Math.sign(s.y)), Math.abs(s.y) * 4, u);
    if (S.forces === 'out') { if (Math.abs(b) > 0.03) { const v = put('vert', p, up, s.n * Math.cos(b), u, 0.7), h = put('horz', p, A.h.clone().multiplyScalar(Math.sign(b)), Math.abs(s.n * Math.sin(b)), u); L.push({ p: [v, lt], c: '#ffffff', a: 0.9 }, { p: [h, lt], c: '#ffffff', a: 0.9 }); } }
    else { const cf = s.V * s.rate * DEG / G0; const c = put('cf', p, A.h.clone().multiplyScalar(-Math.sign(cf || 1)), Math.abs(cf), u), w = TIPP.wt, d = dn.clone().addScaledVector(A.h, -cf), q = put('app', p, d, d.length(), u); L.push({ p: [w, q], c: '#ffffff', a: 0.9 }, { p: [c, q], c: '#ffffff', a: 0.9 }); }
  }
  if (S.vec) { const l = s.T.len / 1000 * s.k; put('path', A.p, A.f, 1.15, l, 0.8); put('nose', A.p, A.nose, 1, l, 0.8); }
  if (S.tips && Math.abs(s.rate) > 0.2) { const t = tips(s), h = s.T.span / 2000 * s.k, l = s.T.len / 1000 * 0.62 * s.k, v = tasKt(s), o = s.rate > 0 ? -1 : 1, X = q => Math.max(0.15, 1 + (q / v - 1) * 14); put('out', A.p.clone().addScaledVector(A.r, o * h), A.f, X(t.vo), l, 0.7); put('in', A.p.clone().addScaledVector(A.r, -o * h), A.f, X(t.vi), l, 0.7); }
  tubeGeo(L, DASHF.geometry);
}
/* ---------- Marken: Wegpunkt mit neuem Kurs, Kreis am Boden, Drehrichtung ---------- */
hooks.push(() => {
  const L = []; if (S.cmp === 'lead') { const y = Y(S.ft), h = S.dh * DEG, P = V(LEADP.x, y, LEADP.z); L.push({ p: seg(V(P.x, y, P.z + 9), P, 40), c: '#ffffff', a: 0.75, dash: 40 }, { p: seg(P, V(P.x + Math.sin(h) * 14, y, P.z - Math.cos(h) * 14), 60), c: '#ff4fa0', a: 0.95 }, { p: [...Array(24)].map((_, i) => V(P.x + Math.cos(i / 24 * TAU) * 0.16, y, P.z + Math.sin(i / 24 * TAU) * 0.16)), c: '#fff04a', closed: true }); }
  if (S.cmp === 'wind') { const R = radius(tasOf(S.ias, S.ft), 28) / 1000, at = r => [...Array(80)].map((_, i) => { const x = HOME.x + Math.cos(i / 80 * TAU) * r, z = HOME.z + Math.sin(i / 80 * TAU) * r; return V(x, hAt(x, z) + 0.02, z); }); L.push({ p: at(R), c: '#fff04a', a: 0.9, closed: true }, { p: at(0.03), c: '#fff04a', closed: true }); }
  tubeGeo(L, MARK.geometry);
});
