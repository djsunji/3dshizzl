/* PC-12, Teil 12: Flügel mit Winglets, Fowlerklappen, Querruder, Höhenruder, Seitenruder, Wetterradar, Antennen, Sonden und Lichter an der Aussenhaut.
   Klappen 0, 15, 30, 40°: fahren auf Schienen nach hinten und drehen nach unten. setSurfaces(E) stellt alle Flächen ein. */
const P_WING = part('wings', 'airframe'), P_WLET = part('winglets', 'airframe'), P_FFAIR = part('flap-fairings', 'airframe'), P_FLAP = part('flaps', 'ctl'), P_AIL = part('ailerons', 'ctl'), P_ELEV = part('elevators', 'ctl'), P_RUD = part('rudder', 'ctl'), P_BOOT = part('deice-boots', 'ice'), P_RADAR = part('weather-radar', 'airframe'), P_ANT = part('antennas', 'airframe');
const HINGE = { flap: [], ail: [], elev: [], rud: null };
/* Mittellinie des Flügels: gerade mit V-Form, ab wk krümmt sie sich zum Winglet hoch. w = Weg in Spannweitenrichtung */
const WL = (() => { const A = [], dw = 0.01; let z = 0, y = WING.y(0); for (let w = 0; w <= 9.2; w += dw) { const a = lerp(Math.atan(0.104), 32 * D2R, sstep(WING.wk, 8.0, w)); A.push([z, y, a]); z += dw * Math.cos(a) * (w < WING.wk ? 1 / Math.cos(a) : 1); y += dw * Math.sin(a) * (w < WING.wk ? 1 / Math.cos(a) : 1); if (z >= 8.14) { WING.w1 = w; break; } } return A; })();
const wAt = w => { const i = clamp(w / 0.01, 0, WL.length - 1.001), k = Math.floor(i), f = i - k; return [lerp(WL[k][0], WL[k + 1][0], f), lerp(WL[k][1], WL[k + 1][1], f), lerp(WL[k][2], WL[k + 1][2], f)]; };
const wLE = w => w < WING.wk ? WING.le(w) : WING.le(w) + 0.96 * Math.pow((w - WING.wk) / (WING.w1 - WING.wk), 1.55), wTE = w => w < WING.wk ? WING.te(w) : lerp(WING.te(WING.wk), 6.76, Math.pow((w - WING.wk) / (WING.w1 - WING.wk), 1.25));
const wTC = w => lerp(0.17, 0.125, clamp(w / WING.wk, 0, 1)) - 0.035 * sstep(WING.wk, WING.w1, w);
const camb = c => 0.075 * c * (1 - c) + 0.03 * c * c * (1 - c) * 1.6;
const wingT = (w, c) => airfoil(clamp(c, 0, 1)) * (wTE(w) - wLE(w)) * wTC(w) * Math.sqrt(clamp((WING.w1 + 0.01 - w) / 0.05, 0.1, 1));
/* Punkt der Flügelhaut: c = Anteil der Tiefe, side +1 oben, -1 unten */
function wingP(s, w, c, side, off) { const q = wAt(w), a = wLE(w), b = wTE(w), h = camb(c) * (b - a) + side * wingT(w, c) + side * (off || 0) - (c - 0.3) * (b - a) * 0.04; const p = V(X(lerp(a, b, c)), q[1] + h * Math.cos(q[2]), s * (q[0] - h * Math.sin(q[2]))); p.tu = [w / 8.8, 0.5 + side * c * 0.5]; return p; }
function wingSeg(s, w0, w1, c0, c1, n) {
  const R = [], N = 18; for (let i = 0; i <= n; i++) { const w = lerp(w0, w1, i / n), r = [], C = k => lerp(c0, c1, c0 ? k / N : (k / N) * (k / N)); for (let k = 0; k <= N; k++) r.push(wingP(s, w, C(k), 1)); for (let k = N; k >= 0; k--) r.push(wingP(s, w, C(k), -1));
    if (c0) { const t = wingT(w, c0), a = wingP(s, w, c0, 0); [[-0.6, 0.6], [0, 0.85], [0.6, 0.6]].forEach(q => { const p = V(a.x + t * q[1], a.y + t * q[0], a.z); p.tu = [w / 8.8, 0.5 + q[0] * c0 * 0.5]; r.push(p); }); } R.push(r); }
  return loft(R, { solid: true, capA: true, capB: true, uvf: uvP });
}
const wingTex = s => canvasTex(TOUCH ? 2048 : 4096, TOUCH ? 512 : 1024, (g, W, H) => {
  const x = w => w / 8.8 * W, y = (c, sd) => H - (0.5 + sd * c * 0.5) * H, k = W / 4096; g.fillStyle = hexOf(COL.white); g.fillRect(0, 0, W, H);
  g.fillStyle = hexOf(COL.navy); g.fillRect(0, 0, x(0.97), H); g.fillRect(x(7.62), 0, W, H); g.fillStyle = hexOf(COL.red); g.fillRect(x(7.55), 0, x(0.05), H);
  const ln = (w0, c0, w1, c1, sd, a, t) => { g.strokeStyle = 'rgba(38,46,56,' + a + ')'; g.lineWidth = t * k; g.beginPath(); g.moveTo(x(w0), y(c0, sd)); g.lineTo(x(w1), y(c1, sd)); g.stroke(); };
  [1, -1].forEach(sd => { ln(0.7, 0.3, 7.3, 0.3, sd, 0.2, 1.6); ln(0.7, 0.66, 7.3, 0.66, sd, 0.26, 1.8); for (let w = 1.1; w < 7.3; w += 0.62) ln(w, 0.08, w, 0.73, sd, 0.15, 1.5); ln(7.28, 0, 7.28, 1, sd, 0.45, 2.4); ln(WING.ail[0] - 0.02, 0.7, WING.ail[0] - 0.02, 1, sd, 0.5, 3);
    g.fillStyle = 'rgba(40,48,58,.15)'; for (let w = 0.75; w < 7.25; w += 0.03) [0.29, 0.31, 0.65, 0.67].forEach(c => g.fillRect(x(w), y(c, sd), 1.6 * k, 1.6 * k)); for (let w = 1.1; w < 7.3; w += 0.62) for (let c = 0.1; c < 0.73; c += 0.011) g.fillRect(x(w) + 4 * k, y(c, sd), 1.5 * k, 1.5 * k); });
  g.fillStyle = '#c3c9cf'; g.strokeStyle = 'rgba(38,46,56,.7)'; g.lineWidth = 2 * k; g.beginPath(); g.ellipse(x(6.3), y(0.42, 1), 0.055 * W / 8.8, 0.05 / 1.35 * H / 2 , 0, 0, TAU); g.fill(); g.stroke();                                          // Tankdeckel
  if (s < 0) { g.save(); g.translate(x(3.6), y(0.42, -1)); g.scale(-1, 1.0); g.font = '700 ' + 0.40 * H / 2 + 'px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = hexOf(COL.navy); const sx = (0.62 * W / 8.8) / (0.40 * H / 2); g.scale(sx * 0.86, 1); g.fillText('HB-FQQ', 0, 0); g.restore(); }                         // Kennzeichen unten links
  g.fillStyle = 'rgba(70,76,82,.55)'; g.fillRect(x(0.8), y(0.62, 1), x(0.32), y(0.1, 1) - y(0.62, 1));                                                         // Trittfläche an der Wurzel
});
const WMAT = [1, -1].map(s => { const m = paint(0xffffff); m.map = wingTex(s); SKINS.push(m); const c = m.clone(); return [m, c]; }), wmat = (s, ctl) => WMAT[s > 0 ? 0 : 1][ctl ? 1 : 0];
/* Enteisungsmatte: Streifen um die Nase, aufblasbar (vergrössert sich über morphähnliche Verschiebung) */
MAT.iceM = M(0xf4faff, { roughness: 0.35, transparent: true, opacity: 0.93, side: T.DoubleSide, envMapIntensity: 0.8 });
const ICE = [], BOOTS = [], TELEV = trimGroup(P_ELEV.g), TBOOT = trimGroup(P_BOOT.g);
function bootStrip(P, n, nseg, grp, span0, span1) {                 // P(w, u): u -1 unten bis +1 oben, liefert Punkt; Schläuche längs der Spannweite
  const g = surf((u, v) => P(lerp(span0, span1, u), lerp(-1, 1, v)), nseg, n, { out: V(1, 0, 0) }), m = new T.Mesh(g, MAT.boot); m.userData.keep = true; (grp === 2 ? TBOOT : P_BOOT.g).add(m);
  const p = g.attributes.position, nn = g.attributes.normal, w = new Float32Array(p.count); for (let i = 0; i <= nseg; i++) for (let j = 0; j <= n; j++) { const v = j / n, e = Math.min(1, Math.min(v, 1 - v) * 9, Math.min(i, nseg - i) * 0.9); w[i * (n + 1) + j] = e * Math.pow(Math.abs(Math.sin(v * PI * 5)), 0.7); }
  /* Eis auf der Nase: gleiche Fläche, nach aussen gedrückt und rauh; Stärke stellt setBoots ein */
  const ig = g.clone(), im = new T.Mesh(ig, MAT.iceM), iw = new Float32Array(p.count); im.userData.keep = true; im.raycast = function () {}; im.visible = false; (grp === 2 ? TBOOT : P_BOOT.g).add(im);
  for (let i = 0; i <= nseg; i++) for (let j = 0; j <= n; j++) { const u = (j / n) * 2 - 1, r = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1; iw[i * (n + 1) + j] = Math.pow(Math.max(0, 1 - u * u * 1.5), 0.8) * (0.55 + 0.45 * r); }
  ICE.push({ m: im, b: p.array.slice(), n: nn.array.slice(), w: iw, h: -1 });
  BOOTS.push({ m: m, b: p.array.slice(), n: nn.array.slice(), w: w, grp: grp, h: -1 });
}
const FFAIR = [], FLAPH = [1.42, 2.95, 4.62];
[1, -1].forEach(s => {
  const m = wmat(s), mc = wmat(s, 1), F = WING.flap, A = WING.ail, hc = WING.hc;
  P_WING.g.add(new T.Mesh(wingSeg(s, 0.6, 7.28, 0, hc - 0.012, 46), m)); P_WING.g.add(new T.Mesh(wingSeg(s, A[1] + 0.008, 7.28, hc - 0.012, 1, 2), m)); P_WING.g.add(new T.Mesh(wingSeg(s, 0.6, F[0] - 0.008, hc - 0.012, 1, 3), m));
  P_WLET.g.add(new T.Mesh(wingSeg(s, 7.28, WING.w1, 0, 1, 30), m));
  /* Wurzelverkleidung */
  P_WING.g.add(new T.Mesh(surf((u, v) => { const c = lerp(0.0, 1, u), p = wingP(s, 0.98, c, 1), q = wingP(s, 0.74, c, 1), t = v * v, h = lerp(0.17, 0.09, u) * sstep(0, 0.12, u); const y = q.y + h, zz = halfAt(coreC, NX - q.x, y); return V(q.x, lerp(p.y, y, 1 - Math.pow(1 - v, 0.55)) , s * lerp(Math.abs(p.z), zz - 0.004, 1 - Math.pow(1 - v, 1.9))); }, 26, 10, { out: V(0, 1, 0) }), MAT.navy));
  /* Klappe und Querruder */
  { const w0 = F[0], w1 = F[1], a = wingP(s, w0, hc + 0.05, -0.6), b = wingP(s, w1, hc + 0.05, -0.6), h = hinge(a, b, V(1, 0, 0)); h.add(new T.Mesh(wingSeg(s, w0, w1, hc, 1, 26), mc)); const sl = new T.Group(); sl.add(h.g); P_FLAP.g.add(sl); HINGE.flap.push([h.pivot, s, sl]); }
  { const a = wingP(s, A[0], hc + 0.03, 0), b = wingP(s, A[1], hc + 0.03, 0), h = hinge(a, b, V(1, 0, 0)); h.add(new T.Mesh(wingSeg(s, A[0], A[1], hc, 1, 14), mc)); P_AIL.g.add(h.g); HINGE.ail.push([h.pivot, s]);
    h.add(new T.Mesh(surf((u, v) => wingP(s, lerp(5.15, 5.85, u), lerp(0.93, 1, v), 1, 0.003), 4, 2, { out: V(0, 1, 0) }), MAT.navyC)); [5.4, 6.1, 6.8].forEach(w => { const p = wingP(s, w, 1, 0); h.add(rod(p, V(p.x - 0.13, p.y - 0.01, p.z), 0.0032, MAT.black, 5)); }); }
  /* Verkleidungen der Klappenantriebe unter dem Flügel: sie kippen mit der Klappe nach unten */
  FLAPH.forEach((w, i) => { const c = wTE(w) - wLE(w), d0 = wLE(w) + c * 0.42, d1 = wTE(w) + 0.27, R = []; for (let j = 0; j <= 22; j++) { const u = j / 22, d = lerp(d0, d1, u), f = clamp((d - wLE(w)) / c, 0, 1), top = wingP(s, w, f, -1).y + 0.03 - Math.max(0, d - wTE(w)) * 0.12, hh = (0.25 - 0.025 * i) * Math.pow(Math.sin(PI * Math.pow(lerp(0.015, 0.985, u), 0.85)), 0.75) + 0.004, ww = 0.07 * Math.pow(Math.sin(PI * lerp(0.03, 0.97, u)), 0.5), r = []; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; r.push(V(X(d), top - hh / 2 + Math.sin(a) * hh / 2, wingP(s, w, f, -1).z + Math.cos(a) * ww)); } R.push(r); } const q = HINGE.flap[HINGE.flap.length - 1], sl = new T.Group(), g = new T.Group(); g.position.copy(q[0].parent.position); g.quaternion.copy(q[0].parent.quaternion); const pv = new T.Group(); g.add(pv); sl.add(g); P_FFAIR.g.add(sl); const m1 = new T.Mesh(loft(R, { solid: true, capA: true, capB: true }), MAT.skinC); g.updateMatrix(); m1.applyMatrix4(g.matrix.clone().invert()); pv.add(m1); FFAIR.push([pv, s, sl]); });
  /* Matten: innen, aussen und Leitwerk */
  const W = (w, u) => wingP(s, w, Math.pow(Math.abs(u), 2) * (u > 0 ? 0.075 : 0.1), u > 0 ? 1 : -1, 0.0035);
  bootStrip(W, 40, 16, 1, 1.0, 4.1); bootStrip(W, 40, 16, 0, 4.13, 7.24);
  bootStrip((z, u) => { const p = stabP(s, z, Math.pow(Math.abs(u), 2) * 0.085, u > 0 ? 1 : -1); p.y += (u > 0 ? 1 : -1) * 0.003 * Math.abs(u); p.x += 0.003; return p; }, 40, 12, 2, 0.16, 2.44);
  /* Höhenruder mit Hornausgleich */
  { const a = stabP(s, 0.12, STAB.hc + 0.02, 0), b = stabP(s, 2.55, STAB.hc + 0.02, 0), h = hinge(a, b, V(1, 0, 0)); h.add(new T.Mesh(stabSeg(s, 0.11, 2.59, STAB.hc + 0.004, 1, 14), MAT.skinC)); TELEV.add(h.g); HINGE.elev.push([h.pivot, s]); [0.9, 1.7, 2.45].forEach(z => { const p = stabP(s, z, 1, 0); h.add(rod(p, V(p.x - 0.12, p.y, p.z), 0.003, MAT.black, 5)); }); }
});
{ const a = V(X(finH(1.95) + 0.02), 1.95, 0), b = V(X(finH(3.96) + 0.02), 3.96, 0), h = hinge(a, b, V(1, 0, 0)); h.add(new T.Mesh(finSeg(1.84, 3.93, 24, y => finH(y) + 0.004, finTE, 12, false), MAT.finC)); P_RUD.g.add(h.g); HINGE.rud = h.pivot; h.add(new T.Mesh(surf((u, v) => { const y = lerp(2.15, 2.75, u), d = lerp(finTE(y) - 0.09, finTE(y) + 0.004, v); return V(X(d), y, finHalf(d, y) + 0.004); }, 4, 2, { out: V(0, 0, 1) }), MAT.skinC)); [2.4, 3.0, 3.6].forEach(y => h.add(rod(V(X(finTE(y)), y, 0), V(X(finTE(y) + 0.12), y + 0.02, 0), 0.003, MAT.black, 5))); }
/* Wetterradar an der rechten Flügelspitze, Antennen, Staurohre, Anstellwinkelfühler */
const P_PROBE = part('probes', 'ice'), AOA = [];
(function () {
  { const w = 6.95, q = wAt(w), R = []; for (let i = 0; i <= 26; i++) { const u = i / 26, d = lerp(wLE(w) - 0.42, wLE(w) + 0.72, u), r = 0.17 * Math.pow(Math.sin(PI * Math.pow(lerp(0.004, 0.99, u), 0.72)), 0.56), k = []; for (let j = 0; j < 28; j++) { const a = j / 28 * TAU; k.push(V(X(d), q[1] + 0.02 + Math.sin(a) * r * lerp(1, 0.8, u), q[0] + Math.cos(a) * r)); } R.push(k); } P_RADAR.g.add(new T.Mesh(loft(R, { solid: true, capA: true, capB: true }), MAT.skin)); P_RADAR.q = V(X(wLE(w) - 0.42), q[1], q[0]);
    P_RADAR.g.add(mesh(new T.CylinderGeometry(0.125, 0.125, 0.012, 30).rotateZ(PI / 2), MAT.radarG, X(wLE(w) - 0.16), q[1] + 0.02, q[0])); P_RADAR.g.add(box(0.16, 0.12, 0.12, MAT.dark, X(wLE(w) - 0.06), q[1] + 0.02, q[0])); }
  const blade = (d, h, ch, z, up) => { const sg = up ? 1 : -1, y0 = up ? topAt(coreC, d, z || 0) - 0.01 : coreC(d)[1] + 0.01, R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, c = lerp(ch, ch * 0.45, u), x0 = d + h * 0.62 * u, r = []; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; r.push(V(X(x0 + c * (0.5 - 0.5 * Math.cos(a))), y0 + sg * h * u, (z || 0) + Math.sin(a) * 0.011 * (1.1 - 0.5 * Math.cos(a)))); } R.push(r); } P_ANT.g.add(new T.Mesh(loft(R, { solid: true, capA: true, capB: true }), MAT.white)); };
  blade(8.38, 0.24, 0.2, 0, true); blade(9.35, 0.24, 0.2, 0, true); blade(8.55, 0.2, 0.18, 0, false); blade(9.25, 0.08, 0.1, 0.25, true);
  [4.75, 5.35, 6.0].forEach((d, i) => { const g = new T.SphereGeometry(1, 24, 10, 0, TAU, 0, PI / 2); g.scale(0.09, 0.018, 0.055); P_ANT.g.add(mesh(g, MAT.white, X(d), topAt(coreC, d, 0) - 0.003, 0)); });
  [1, -1].forEach(s => { const w = 5.75, p = wingP(s, w, 0.2, -1), m = V(p.x + 0.03, p.y - 0.13, p.z); P_PROBE.g.add(rod(p, m, 0.02, MAT.skin, 10, 0.013)); P_PROBE.g.add(rod(V(m.x - 0.03, m.y, m.z), V(m.x + 0.30, m.y, m.z), 0.012, MAT.polish, 12, 0.008));
    const q = wingP(s, 6.35, 0.012, -1), g = new T.Group(); g.position.copy(q); g.add(mesh(new T.CylinderGeometry(0.03, 0.03, 0.02, 18), MAT.alu, 0, -0.005, 0)); const v = new T.Group(); v.position.set(0.012, -0.006, 0); v.add(rod(V(0, 0, 0), V(0.075, -0.045, 0), 0.0045, MAT.black, 6)); v.add(box(0.05, 0.028, 0.004, MAT.black, 0.09, -0.05, 0)); g.add(v); P_PROBE.g.add(g); AOA.push(v); });          // Fühler an der Nasenkante, links und rechts
})();
const _s1 = V(0, 0, 0);
function setBoots(E) { BOOTS.forEach(b => { const h = Math.round(E.boot[b.grp] * 40) / 40; if (h === b.h) return; b.h = h; const a = b.m.geometry.attributes.position.array; for (let i = 0; i < b.w.length; i++) for (let k = 0; k < 3; k++) a[i * 3 + k] = b.b[i * 3 + k] + b.n[i * 3 + k] * b.w[i] * 0.017 * h; b.m.geometry.attributes.position.needsUpdate = true; if (h === 0 || h === 1) b.m.geometry.computeVertexNormals(); }); }
function setIce(E) { ICE.forEach(b => { const h = Math.round(clamp(E.ice, 0, 1) * 30) / 30; if (h === b.h) return; b.h = h; b.m.visible = h > 0.02; if (!b.m.visible) return; const a = b.m.geometry.attributes.position.array; for (let i = 0; i < b.w.length; i++) for (let k = 0; k < 3; k++) a[i * 3 + k] = b.b[i * 3 + k] + b.n[i * 3 + k] * (b.w[i] * 0.045 * h - 0.004); b.m.geometry.attributes.position.needsUpdate = true; b.m.geometry.computeVertexNormals(); }); }
function setSurfaces(E) {
  setIce(E);
  HINGE.flap.forEach(q => { const k = E.flap / 40, e = Math.pow(k, 0.62); q[0].rotation.z = q[1] * E.flap * 0.95 * D2R; q[2].position.set(-0.30 * e, -0.035 * k - 0.012 * e, 0); });
  FFAIR.forEach(q => { const k = E.flap / 40; q[0].rotation.z = q[1] * E.flap * 0.6 * D2R; q[2].position.set(-0.12 * Math.sqrt(k), -0.03 * k, 0); });
  HINGE.ail.forEach(q => { const a = -q[1] * E.ail; q[0].rotation.z = q[1] * (a > 0 ? a * 0.75 : a) * D2R; }); HINGE.elev.forEach(q => { q[0].rotation.z = q[1] * E.elev * D2R; }); HINGE.rud.rotation.z = E.rud * D2R; AOA.forEach(v => { v.rotation.z = -clamp(E.alpha, -10, 25) * D2R; }); TRIMS.forEach(g => { g.rotation.z = E.trim * D2R; }); setBoots(E); setDoors(E);
}
