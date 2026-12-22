// Profil und drehender Zylinder im Windkanal: Rauchlinien oder Rauchstösse aus der gerechneten Strömung, Druckpfeile, Druckfarben, Sehne und Skelettlinie,
// Stromröhre, Auftrieb am Druckpunkt oder am Neutralpunkt, Staupunkte, Pfeile für die Zirkulation. Die Zirkulation lässt sich von Hand ändern.
const SEC = group(scene), WG = group(SEC), CH = 6;                                    // WG dreht mit dem Anstellwinkel
const TX = p => (p[0] - AU.PIV) * CH, TY = p => p[1] * CH;
let FL = null;                                                                        // gerechnete Lage: AU.flow oder AU.cylinder

/* ---------- Flügelstück ---------- */
const NX = 110, NZ = 6, WX = [...Array(NX + 1)].map((_, i) => 0.5 - 0.5 * Math.cos(i / NX * Math.PI));
const secMat = new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color('#dadada'), envMapIntensity: 0.55, roughness: 0.42, metalness: 0.05, side: T.DoubleSide });
const capM = new T.MeshStandardMaterial({ color: new T.Color('#64748b'), metalness: 0.6, roughness: 0.34, side: T.DoubleSide });
let WP = null, wkey = '';
function buildWing() {
  if (S.foil === wkey) return; wkey = S.foil; if (WP) { WG.remove(WP.g); WP.g.traverse(o => o.geometry && o.geometry.dispose()); }
  const g = group(WG), ring = [...WX.slice().reverse().map(x => [...AU.surf(S.foil, x, 1), x, 1]), ...WX.slice(1).map(x => [...AU.surf(S.foil, x, 0), x, 0])], n = ring.length, pos = [], idx = [], z0 = ZB + 0.05;
  for (let j = 0; j <= NZ; j++) ring.forEach(p => pos.push(TX(p), TY(p), lerp(z0, ZF, j / NZ)));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < n - 1; i++) { const q = j * n + i; idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.length).fill(1), 3)); geo.setIndex(idx); geo.computeVertexNormals(); mesh(geo, secMat, g);
  const sh = new T.Shape(); ring.forEach((p, i) => i ? sh.lineTo(TX(p), TY(p)) : sh.moveTo(TX(p), TY(p))); mesh(new T.ShapeGeometry(sh, 4), capM, g, [0, 0, ZF]);
  const line = tubes(2); tubeGeo([{ p: ring.map(p => V(TX(p), TY(p), ZF + 0.01)), c: '#0b1422', a: 0.9, closed: true }], line.geometry); line.renderOrder = 7; g.add(line);
  WP = { g, geo, ring, n };
}
const _c = new T.Color(), PLAIN = [0.66, 0.70, 0.76];
function lin(P, x) { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / (b[0] - a[0] || 1e-9), 0, 1); } return P[P.length - 1][1]; }
function paintWing() {
  const on = S.press || S.arrows, c = WP.geo.attributes.color.array, col = WP.ring.map(p => { if (!on) return PLAIN; return presRGB(lin(p[3] ? FL.up : FL.lo, p[2])).map(v => v * 0.92); });
  for (let j = 0; j <= NZ; j++) for (let i = 0; i < WP.n; i++) { const o = (j * WP.n + i) * 3; c[o] = col[i][0]; c[o + 1] = col[i][1]; c[o + 2] = col[i][2]; } WP.geo.attributes.color.needsUpdate = true;
}
// Drehscheibe an der Rückwand, hält den Flügel
const DISC = group(SEC, [0, 0, ZB]); mesh(new T.CylinderGeometry(3.9, 3.9, 0.06, 72), TM.navy, DISC, [0, 0, 0.01], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(3.9, 0.07, 10, 90), TM.steel, DISC, [0, 0, 0.04]);
for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; mesh(new T.CylinderGeometry(0.05, 0.05, 0.05, 10), TM.steel, DISC, [3.65 * Math.cos(a), 3.65 * Math.sin(a), 0.06], [Math.PI / 2, 0, 0]); }

/* ---------- Zylinder ---------- */
const CYR = AU.CYL.R * CH, CYG = group(SEC, [TX([AU.CYL.x]), 0, 0]), CYS = group(CYG);
{ const L = ZF - ZB, zc = (ZF + ZB) / 2, c = canvasTex(512, 64), g = c.g; g.fillStyle = '#e8edf3'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#d6246e'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 34, 64);
  mesh(new T.CylinderGeometry(CYR, CYR, L, 72, 1, true), new T.MeshStandardMaterial({ map: c.t, roughness: 0.35, metalness: 0.15 }), CYS, [0, 0, zc], [Math.PI / 2, 0, 0]);
  mesh(new T.CircleGeometry(CYR, 72), capM, CYS, [0, 0, ZF]); for (let i = 0; i < 4; i++) { const m = mesh(new T.PlaneGeometry(CYR * 0.62, 0.16), new T.MeshBasicMaterial({ color: 0xd6246e }), CYS, [0, 0, ZF + 0.015]); const a = i * Math.PI / 2; m.position.set(Math.cos(a) * CYR * 0.62, Math.sin(a) * CYR * 0.62, ZF + 0.015); m.rotation.z = a; }
  mesh(new T.CylinderGeometry(0.16, 0.16, 0.2, 20), TM.navy, CYS, [0, 0, ZF + 0.06], [Math.PI / 2, 0, 0]); }

/* ---------- Rauchlinien: Lichtpunkte laufen mit der wahren örtlichen Geschwindigkeit ---------- */
const SMK = flowTubes(2.6, 1); SEC.add(SMK); SMK.renderOrder = 6; SMK.material.uniforms.uB.value = 0.45;
const RATE = 0.42, GAPT = 0.26, X0 = -1.55, X1 = 2.75, SDT = 0.02;                   // Bild: Sehnen je Sekunde bei 50 m/s, Abstand der Lichtpunkte in Sehnen
const OFFS = [0.012, 0.045, 0.085, 0.13, 0.18, 0.24, 0.31, 0.39, 0.48, 0.58, 0.7];
let YD = 0;                                                                           // Höhe weit vorne, die sich am Körper teilt
const toW = (q, z) => V(TX(q), TY(q), z === undefined ? ZF + 0.05 : z);
function closedLoop(sol, x, y, c) { // geschlossene Bahn der reinen Zirkulation
  const p = [V(TX([x]), y * CH, ZF + 0.05)], tm = [0], v = [0, 0], w = [0, 0]; let a = x, b = y, t = 0, ang = 0, pa = Math.atan2(y, x - c); const ds = 0.028;
  for (let k = 0; k < 900 && Math.abs(ang) < TAU; k++) { sol.vel(a, b, v); let s = Math.hypot(v[0], v[1]) || 1e-6; sol.vel(a + v[0] / s * ds / 2, b + v[1] / s * ds / 2, w); s = Math.hypot(w[0], w[1]) || 1e-6; a += w[0] / s * ds; b += w[1] / s * ds; t += ds / s; const n = Math.atan2(b, a - c); let d = n - pa; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; ang += d; pa = n; p.push(V(TX([a]), b * CH, ZF + 0.05)); tm.push(t / GAPT * 0.5); }
  return { p, tm };
}
function buildSmoke() {
  const sol = FL.sol, L = [], swirl = isVortexPart('swirl');
  if (swirl) { for (const r of [0.10, 0.17, 0.25, 0.34, 0.44, 0.55, 0.67]) { const q = closedLoop(sol, 0.35, r, 0.35); L.push({ p: q.p, tm: q.tm, c: '#ffffff', a: 0.95, a1: 0.95 }); } }
  else {
    YD = S.mode === 'vortex' && S.obj === 'cyl' ? cylDivide() : AU.divide(sol, FL.body, X0);
    const seeds = []; for (const o of S.mode === 'vortex' ? [0.0015, 0.005, ...OFFS] : OFFS) seeds.push(YD + o, YD - o);
    seeds.forEach((y, i) => { if (Math.abs(y * CH) > 4.9) return; const q = AU.path(sol, X0, y, X1, SDT, 420, 3); let P = q.map(a => toW(a)); const tm = q.map((_, k) => k * SDT / GAPT), cut = P.findIndex(a => Math.abs(a.y) > 5.1); if (cut > 3) P = P.slice(0, cut); if (P.length < 4) return; L.push({ p: P, tm, c: '#ffffff', a: 0.95, a1: 0.65 }); if (i % 4 < 2) L.push({ p: P.map(a => V(a.x, a.y, -1.2)), tm, c: '#bcd3ee', a: 0.22, a1: 0.08 }); });
  }
  tubeGeo(L, SMK.geometry);
}
const isVortexPart = p => S.mode === 'vortex' && S.obj === 'wing' && S.part === p;
function cylDivide() { let lo = -0.8, hi = 0.8; const v = AU.CYL; if (S.spin >= 2) lo = -1.4; for (let k = 0; k < 15; k++) { const m = (lo + hi) / 2, p = AU.path(FL.sol, X0, m, v.x, 0.03, 500), e = p[p.length - 1]; if (e[1] > (S.spin >= 2 ? FL.stag[0][1] : 0)) hi = m; else lo = m; } return (lo + hi) / 2; }

/* ---------- Rauchstösse: eine senkrechte Reihe startet gleichzeitig, jeder Punkt läuft auf seiner Bahn ---------- */
const NPS = 52, PGAP = 0.42, NPR = 14, PUF = dots(NPS * NPR, 7.4); PUF.renderOrder = 8; SEC.add(PUF);
let PTR = [], pufT = 0;
const cUp = new T.Color('#37c6ff'), cLo = new T.Color('#ffa63a');
function buildPuffs() {
  if (S.look !== 'puffs') return; const sol = FL.sol; PTR = [];
  if (!isCyl()) YD = AU.divide(sol, FL.body, X0); else YD = cylDivide();
  for (let i = 0; i < NPS; i++) { const o = (i - NPS / 2 + 0.5) * 0.0295, y = YD + o; PTR.push({ up: o > 0, p: Math.abs(y * CH) > 5 ? null : AU.path(sol, X0, y, X1 + 0.3, 0.04, 190, 4) }); }
}
function stepPuffs(dt) {
  PUF.visible = S.look === 'puffs' && !isVortexPart('swirl') && !isTank(); if (!PUF.visible) return; pufT += dt * RATE * (isWing() ? S.V / 50 : 1);
  const p = PUF.geometry.attributes.position, c = PUF.geometry.attributes.color, z = PUF.geometry.attributes.aS, base = pufT % PGAP;
  for (let r = 0; r < NPR; r++) { const t = (base + r * PGAP) / 0.04, i = Math.floor(t), u = t - i; for (let k = 0; k < NPS; k++) { const id = r * NPS + k, q = PTR[k]; if (!q || !q.p || i + 1 >= q.p.length) { z.setX(id, 0); p.setXYZ(id, 0, 0, -100); continue; } const a = q.p[i], b = q.p[i + 1], x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u); if (Math.abs(y * CH) > 5.1) { z.setX(id, 0); p.setXYZ(id, 0, 0, -100); continue; } p.setXYZ(id, TX([x]), y * CH, ZF + 0.08); const cc = q.up ? cUp : cLo; c.setXYZ(id, cc.r, cc.g, cc.b); z.setX(id, 1); } }
  p.needsUpdate = c.needsUpdate = z.needsUpdate = true;
}

/* ---------- Druckfarben ---------- */
const PW = 132, PH = 76, prTex = canvasTex(PW, PH), PB = { x0: -1.25, x1: 2.05, y0: -0.85, y1: 0.85 };
const PRM = mesh(new T.PlaneGeometry((PB.x1 - PB.x0) * CH, (PB.y1 - PB.y0) * CH), new T.MeshBasicMaterial({ map: prTex.t, transparent: true, depthWrite: false }), SEC, [((PB.x0 + PB.x1) / 2 - AU.PIV) * CH, 0, ZF - 0.02]); PRM.renderOrder = 3; prTex.t.minFilter = T.LinearFilter; prTex.t.generateMipmaps = false;
let prKey = null;
function buildPres() {
  PRM.visible = S.press && !isTank() && !isVortexPart('swirl'); if (!PRM.visible || prKey === FL) return; prKey = FL;
  const im = prTex.g.createImageData(PW, PH), v = [0, 0], P = FL.body, C = new Float32Array(PW * PH);
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const x = lerp(PB.x0, PB.x1, (i + 0.5) / PW), y = lerp(PB.y1, PB.y0, (j + 0.5) / PH); if (AU.inside(P, x, y)) C[j * PW + i] = NaN; else { FL.sol.vel(x, y, v); C[j * PW + i] = Math.max(-8, 1 - v[0] * v[0] - v[1] * v[1]); } }
  for (let i = 0; i < PW; i++) for (let j = 1, a = -1; j < PH; j++) { const n = Number.isNaN(C[j * PW + i]); if (n && a < 0) a = j; if (!n && a >= 0) { for (let k = a; k < j; k++) C[k * PW + i] = C[(k - a < (j - a) / 2 ? a - 1 : j) * PW + i]; a = -1; } }
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const o = (j * PW + i) * 4, cp = C[j * PW + i], c = presRGB(cp), e = smooth(Math.min(i, PW - 1 - i) / PW, 0, 0.1) * smooth(Math.min(j, PH - 1 - j) / PH, 0, 0.12); im.data[o] = c[0] * 255; im.data[o + 1] = c[1] * 255; im.data[o + 2] = c[2] * 255; im.data[o + 3] = 215 * e * clamp(Math.abs(cp) * 5, 0, 1); }
  prTex.g.putImageData(im, 0, 0); prTex.t.needsUpdate = true;
}

/* ---------- Druckpfeile: Sog zieht von der Oberfläche weg, Überdruck drückt darauf ---------- */
const NAR = 44, arGeoS = new T.CylinderGeometry(0.036, 0.036, 1, 8), arGeoH = new T.ConeGeometry(0.115, 1, 12), arMat = new T.MeshBasicMaterial({ color: 0xffffff });
const ARS = new T.InstancedMesh(arGeoS, arMat, NAR), ARH = new T.InstancedMesh(arGeoH, arMat, NAR); [ARS, ARH].forEach(m => { m.frustumCulled = false; m.renderOrder = 8; m.setColorAt(0, _c.set('#fff')); SEC.add(m); });
const _q = new T.Quaternion(), _m = new T.Matrix4(), _s = V(1, 1, 1), _up = V(0, 1, 0), _d = V(0, 0, 0), _p = V(0, 0, 0);
const vScale = () => S.mode === 'wing' ? (S.V / 50) ** 2 : 1;
function setAr(i, x, y, nx, ny, cp) { // x, y Oberfläche in Sehnen, n Normale nach aussen
  const L = Math.min(Math.abs(cp) * 0.62 * vScale(), 3.4), hide = L < 0.07, hl = Math.min(0.3, L * 0.5), out = cp < 0, px = TX([x]), py = y * CH, z = ZF + 0.1, sg = out ? 1 : -1, a0 = out ? 0.03 : L + 0.03;
  _d.set(nx * sg, ny * sg, 0); _q.setFromUnitVectors(_up, _d); _c.set(out ? '#2f7bff' : '#ff7a1a');
  const at = t => _p.set(px + nx * (a0 + sg * t), py + ny * (a0 + sg * t), z);
  _s.set(1, hide ? 0 : L - hl, 1); _m.compose(at((L - hl) / 2), _q, _s); ARS.setMatrixAt(i, _m); ARS.setColorAt(i, _c); _s.set(hide ? 0 : 1, hide ? 0 : hl, hide ? 0 : 1); _m.compose(at(L - hl / 2), _q, _s); ARH.setMatrixAt(i, _m); ARH.setColorAt(i, _c);
}
function buildArrows() {
  const on = S.arrows && !isTank() && !isVortexPart('swirl'); ARS.visible = ARH.visible = on; if (!on) return; const so = FL.sol;
  if (isCyl()) for (let i = 0; i < NAR; i++) { const k = Math.floor((i + 0.5) / NAR * so.n), nx = (so.xm[k] - AU.CYL.x) / AU.CYL.R, ny = so.ym[k] / AU.CYL.R; setAr(i, so.xm[k], so.ym[k], nx, ny, FL.cp[k]); }
  else for (let i = 0; i < NAR; i++) { const up = i < NAR / 2, u = (i % (NAR / 2) + 0.35) / (NAR / 2), x = 0.004 + 0.985 * u ** 1.35, k = clamp(Math.round(Math.acos(1 - 2 * x) / Math.PI * AU.NS), 0, AU.NS - 1), id = up ? AU.NS + k : AU.NS - 1 - k; setAr(i, so.xm[id], so.ym[id], -so.st[id], so.ct[id], FL.cp[id]); }
  [ARS, ARH].forEach(m => { m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
}

/* ---------- Bogenpfeil (Drehsinn, Nickmoment, Zirkulation) ---------- */
function arcArrow(color) {
  const mat = new T.MeshStandardMaterial({ color: new T.Color(color), emissive: new T.Color(color), emissiveIntensity: 0.4, roughness: 0.4 }), g = group(null), tb = mesh(new T.BufferGeometry(), mat, g), hd = mesh(new T.ConeGeometry(1, 1, 18), mat, g); tb.renderOrder = hd.renderOrder = 9; let key = '';
  // Mitte (0, 0), Radius R, von a0 bis a1 in Grad (a1 < a0: im Uhrzeigersinn), Dicke r
  g.set = (R, a0, a1, r) => { g.visible = r > 0.004; const k = [R, a0, a1, r].map(v => v.toFixed(3)).join(); if (k === key || !g.visible) return; key = k; const n = 40, s = Math.sign(a1 - a0), ae = a1 - s * r * 5 / R / DEG, P = [...Array(n + 1)].map((_, i) => { const a = lerp(a0, ae, i / n) * DEG; return V(R * Math.cos(a), R * Math.sin(a), 0); }); tb.geometry.dispose(); tb.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(P), 48, r, 8); hd.scale.set(r * 2.7, r * 6.5, r * 2.7); const a = lerp(ae, a1, 0.4) * DEG; hd.position.set(R * Math.cos(a), R * Math.sin(a), 0); hd.rotation.z = a + (s > 0 ? 0 : Math.PI); };
  return g;
}
const liftA = arrow(C.green, 0.1), relA = arrow('#ffffff', 0.07), momA = arcArrow(C.violet), gamA = arcArrow('#22c7b8'); SEC.add(liftA, relA, momA, gamA); liftA.traverse(o => { o.renderOrder = 10; });
const GEO = tubes(3); GEO.renderOrder = 9; SEC.add(GEO);
const STB = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: new T.Color('#37d6ff'), transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false })); STB.frustumCulled = false; STB.renderOrder = 5; SEC.add(STB);
const stagM = new T.MeshBasicMaterial({ color: 0xffe14d }), SG = [0, 1].map(() => { const m = mesh(new T.SphereGeometry(0.13, 18, 12), stagM, SEC); m.renderOrder = 11; return m; });
const LP = { cp: V(0, 0, 0), min: V(0, 0, 0), tubeA: V(0, 0, 0), tubeB: V(0, 0, 0) };
const chordPt = (x, y) => AU.toT([x, y || 0], S.aoa * DEG);
function placeMarks() {
  const w = isWing(), vs = vScale(), z = ZF + 0.16, swirl = isVortexPart('swirl');
  // Auftrieb
  let F = FL.cl, on = w && S.mode === 'wing' && !!S.res; if (S.mode === 'vortex') { on = !swirl; F = isCyl() ? FL.force : FL.cl; }
  const L = Math.min(Math.abs(F) * (isCyl() ? 0.95 : 2) * vs, 4.7), xr = isCyl() ? null : S.mode === 'wing' && S.res === 'cp' ? FL.xcp : AU.XAC, show = on && Math.abs(F) > 0.03 && (xr === null || (xr > -0.1 && xr < 1.05)), p = xr === null ? [AU.CYL.x, 0] : chordPt(xr);
  LP.cp.set(TX(p), TY(p), z); liftA.set(LP.cp, V(0, F >= 0 ? 1 : -1, 0), show ? L : 0); LP.lift = LP.cp.clone().add(V(0, F >= 0 ? L : -L - 0.75, 0));
  // Moment um den Neutralpunkt: kopflastig = Nase (links) nach unten = im Gegenuhrzeigersinn
  const mo = w && S.mode === 'wing' && S.res === 'ac' ? FL.cm * vs : 0; momA.position.copy(LP.cp); momA.set(1.15, mo < 0 ? 60 : 120, mo < 0 ? 60 + 200 : 120 - 200, Math.abs(mo) < 0.012 ? 0 : Math.min(0.12, Math.abs(mo) * 0.75)); LP.mom = LP.cp.clone().add(V(-1.15, 0.3, 0));
  // Zirkulation als Bogenpfeil um den Körper
  const gm = S.mode === 'vortex' && !isVortexPart('stream') ? (isCyl() ? FL.gam : FL.sol.gam) : 0; gamA.position.set(TX([0.4]), isCyl() ? 0 : -0.1, z); gamA.set(isCyl() ? CYR + 0.5 : 3.9, gm > 0 ? 140 : 40, gm > 0 ? 40 : 140, Math.min(0.13, Math.abs(gm) * 0.16));
  LP.gam = V(TX([0.4]), isCyl() ? CYR + 0.55 : 3.85, z);
  // Staupunkte
  const st = swirl ? [] : isCyl() ? FL.stag : FL.stag.map(q => q.p); SG.forEach((m, i) => { m.visible = !!st[i] && !(S.mode === 'wing' && i); if (st[i]) m.position.set(TX(st[i]), TY(st[i]), ZF + 0.12); m.scale.setScalar(S.view === 'tail' ? 0.35 : 1); });
  if (w) { const i = FL.cp.indexOf(FL.cpMin); LP.min.set(TX([FL.sol.xm[i]]), FL.sol.ym[i] * CH + (S.arrows ? Math.min(-FL.cpMin * 0.62 * vs, 3.4) + 0.1 : 0.1), z); }
  // Sehne, Skelettlinie, Anstellwinkel
  GEO.visible = relA.visible = w && S.geo; if (GEO.visible) {
    const le = toW(chordPt(0), z), te = toW(chordPt(1), z), u = le.clone().sub(te).normalize(), a = S.aoa, L2 = [{ p: seg(te, le.clone().addScaledVector(u, 1.5), 20), c: '#ffd23f' }, { p: WX.filter((_, i) => i % 3 === 0).map(x => toW(chordPt(x, AU.camber(S.foil, x)), z)), c: '#ff5fa2' }];
    // Winkel an der Hinterkante gegen die Anströmung (waagrecht), weit genug vorne zum Ablesen
    L2.push({ p: seg(te, te.clone().add(V(-8.2, 0, 0)), 20), c: '#ffffff', a: 0.9, dash: 24 }); if (Math.abs(a) > 0.4) L2.push({ p: [...Array(25)].map((_, i) => { const q = -a * DEG * i / 24; return te.clone().add(V(-7.1 * Math.cos(q), -7.1 * Math.sin(q), 0)); }), c: '#7dffa8' });
    tubeGeo(L2, GEO.geometry); relA.set(V(-7.6, te.y - 1.5, z), V(1, 0, 0), 2.2); LP.aoa = te.clone().add(V(-8.3, 0.15 + 7.1 * Math.sin(a * DEG) * 0.5, 0)); LP.chord = te.clone().lerp(le, 0.3); LP.cam = toW(chordPt(0.45, AU.camber(S.foil, 0.45)), z);
  }
  // Stromröhre: Raum zwischen zwei Stromlinien
  STB.visible = w && S.stube && !swirl; if (STB.visible) {
    // Zwei Stromlinien knapp über dem Profil; die Breite folgt aus dem Abstand senkrecht zur unteren Linie
    const a = AU.path(FL.sol, X0, YD + 0.012, X1, 0.02, 420, 3), b = AU.path(FL.sol, X0, YD + 0.13, X1, 0.02, 420, 3), pos = [], idx = []; let j = 0, m = 9, mi = 0, k = 0;
    a.forEach((q, i) => { let t = i + 1 < a.length ? [a[i + 1][0] - q[0], a[i + 1][1] - q[1]] : [1, 0]; while (j + 1 < b.length && (b[j][0] - q[0]) * t[0] + (b[j][1] - q[1]) * t[1] < 0) j++; const e = b[j]; pos.push(TX(q), TY(q), ZF + 0.03, TX(e), TY(e), ZF + 0.03); const d = Math.hypot(e[0] - q[0], e[1] - q[1]); if (q[0] > 0 && q[0] < 0.8 && d < m) { m = d; LP.tubeB.set(TX([(q[0] + e[0]) / 2]), (q[1] + e[1]) / 2 * CH, z); LP.tw = d; } k++; if (i) idx.push(2 * i - 2, 2 * i, 2 * i - 1, 2 * i - 1, 2 * i, 2 * i + 1); });
    STB.geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); STB.geometry.setIndex(idx); LP.tubeA.set(TX([-1.1]), (AU.path(FL.sol, X0, YD + 0.13, -1.1, 0.03, 60, 2).pop()[1]) * CH, z);
  }
}

/* ---------- Rechnen und Zeichnen ---------- */
function secRebuild() {
  const w = isWing(); WG.visible = DISC.visible = w; CYG.visible = !w;
  if (w) { const v = S.mode === 'vortex'; FL = AU.flow({ foil: S.foil, aoa: S.aoa, a: v && S.part === 'swirl' ? 0 : 1, k: v ? (S.part === 'stream' ? 0 : S.part === 'swirl' ? 1 : S.kc) : 1 }); buildWing(); WG.rotation.z = -S.aoa * DEG; DISC.rotation.z = -S.aoa * DEG; paintWing(); }
  else FL = AU.cylinder(S.spin);
  if (S.look === 'smoke' || isVortexPart('swirl')) buildSmoke(); else buildPuffs(); buildPres(); buildArrows(); placeMarks();
}
function secPlace(dt) {
  SMK.visible = S.look === 'smoke' || isVortexPart('swirl'); SMK.material.uniforms.uSp.value = RATE / GAPT * (S.mode === 'wing' ? S.V / 50 : 1); stepPuffs(dt);
  if (isCyl()) CYS.rotation.z -= dt * S.spin * RATE / AU.CYL.R;
}
const inSec = () => (isWing() || isCyl()) && FL && front();
label('Lift', '', C.green, () => LP.lift, () => inSec() && liftA.visible, 2);
// Im Modus «Few» sind Schilder, die nicht zum Schritt gehören, nur Punkte: die sitzen genau auf der Stelle
const isDot = o => o.d.getAttribute('data-ar-f') === 'dot';
const lbStag = label('Stagnation point', 'the air stops and divides', '#ffe14d', () => _lv.copy(SG[0].position).add(isDot(lbStag) ? _d.set(0, 0, 0) : _d.set(-1.75, -0.5, 0)), () => inSec() && SG[0].visible, 3);
const lbRear = label('Rear stagnation point', 'the flow leaves here', '#ffe14d', () => _lv.copy(SG[1].position).add(isDot(lbRear) ? _d.set(0, 0, 0) : S.view === 'tail' ? _d.set(-0.5, 0.35, 0) : _d.set(1.9, 0.1, 0)), () => inSec() && SG[1].visible, 3);
label('Lowest pressure', '', '#2f7bff', () => LP.min, () => inSec() && isWing() && (S.arrows || S.press) && !isVortexPart('swirl'), 2);
label('Chord line', 'nose to trailing edge', '#ffd23f', () => LP.chord, () => inSec() && S.geo && isWing(), 2);
label('Camber line', 'halfway between top and bottom', '#ff5fa2', () => LP.cam, () => inSec() && S.geo && isWing() && S.foil !== 's0', 3);
label('Angle of attack', 'chord line to relative airflow', '#7dffa8', () => LP.aoa, () => inSec() && S.geo && isWing() && Math.abs(S.aoa) > 0.4, 1);
label('Relative airflow', '', '#ffffff', () => _lv.set(-6.4, relA.position.y + 0.1, ZF), () => inSec() && S.geo && isWing(), 4);
label('Stream tube, wide', 'the air is slower', '#37d6ff', () => LP.tubeA, () => inSec() && STB.visible, 2);
label('Stream tube, narrow', 'the air is faster', '#37d6ff', () => LP.tubeB, () => inSec() && STB.visible, 1);
label('Upwash', 'the air rises ahead of the wing', '#ffffff', () => _lv.set(TX([-0.42]), 1.0, ZF), () => inSec() && S.mode === 'wing' && S.look === 'smoke' && !S.geo && !S.arrows && !S.stube && FL.cl > 0.3, 5);
label('Downwash', 'behind the wing it flows down', '#ffffff', () => _lv.set(TX([1.2]), -S.aoa * 0.09 + 0.9, ZF), () => inSec() && S.mode === 'wing' && S.look === 'smoke' && !S.geo && !S.arrows && !S.stube && FL.cl > 0.3, 5);
label('Nose-down moment', 'the same at every angle', C.violet, () => LP.mom, () => inSec() && momA.visible, 3);
const lbGam = label('Circulation', '', '#22c7b8', () => LP.gam, () => inSec() && S.mode === 'vortex' && gamA.visible, 2);
