// Profil im Windkanal: Flügelstück mit Vorflügel und Klappe, Rauchlinien aus dem Panelverfahren, Grenzschicht als farbiges Band (5-fach
// vergrössert), Ablösegebiet als Rauch, Druckfarben, Wollfäden, Wirbelerzeuger, Druckpunkt und Lupe mit dem Geschwindigkeitsprofil.
const SEC = group(scene), WG = group(SEC);        // WG dreht mit dem Anstellwinkel
const CH = 6, MAG = 5;
const TX = p => (p[0] - BL.PIV) * CH, TY = p => p[1] * CH;
let FL = null;                                      // gerechnete Lage (BL.flow)
const flowOpt = () => ({ foil: S.foil, aoa: S.aoa, V: S.V, rough: S.rough, vg: S.vg, slat: S.slat, flap: S.flap });

/* ---------- Flügelstück ---------- */
const NX = 120, NZ = 30, WX = [...Array(NX + 1)].map((_, i) => 0.5 - 0.5 * Math.cos(i / NX * Math.PI));
const secMat = new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color('#c4c4c4'), envMapIntensity: 0.6, roughness: 0.4, metalness: 0.05, side: T.DoubleSide });
const capM = new T.MeshStandardMaterial({ color: new T.Color('#64748b'), metalness: 0.6, roughness: 0.34, side: T.DoubleSide });
let WP = [], wkey = '';
function outline(x0, x1) { // Umriss eines Teils: oben x0→x1, unten zurück, runde Nase, wo der Teil nicht an der Profilnase beginnt
  const xs = WX.filter(x => x > x0 + 1e-6 && x < x1 - 1e-6), L = [x0, ...xs, x1], o = { slat: S.slat, flap: S.flap }, up = L.map(x => [...BL.surf(S.foil, x, 1, o), x]), lo = L.map(x => [...BL.surf(S.foil, x, 0, o), x]), nose = [];
  if (x0 > 0) { const a = lo[0], b = up[0], h = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]) / (2 * h), (b[0] - a[0]) / (2 * h)]; for (let k = 1; k < 10; k++) { const q = Math.PI * k / 10; nose.push([m[0] + (a[0] - m[0]) * Math.cos(q) + n[0] * h * 0.9 * Math.sin(q), m[1] + (a[1] - m[1]) * Math.cos(q) + n[1] * h * 0.9 * Math.sin(q), x0]); } }
  return { up, lo, nose };
}
function buildWing() {
  const k = [S.foil, S.slat, S.flap].join(); if (k === wkey) return; wkey = k;
  WP.forEach(p => { WG.remove(p.g); p.g.traverse(o => o.geometry && o.geometry.dispose()); }); WP = [];
  const cuts = []; if (S.slat) cuts.push([0, BL.SLAT.x - 0.02]); cuts.push([S.slat ? BL.SLAT.x + 0.025 : 0, S.flap ? BL.FLAP.x - 0.015 : 1]); if (S.flap) cuts.push([BL.FLAP.x + 0.025, 1]);
  for (const [a, b] of cuts) {
    const O = outline(a, b), g = group(WG), ring = [...O.up.slice().reverse().map(p => [...p, 1]), ...O.nose.slice().reverse().map(p => [...p, 0]), ...O.lo.map(p => [...p, 0])], n = ring.length, pos = [], idx = [], z0 = ZB + 0.05, xf = [], up = [], zz = [];
    for (let j = 0; j <= NZ; j++) { const z = lerp(z0, ZF, j / NZ); ring.forEach(p => { pos.push(TX(p), TY(p), z); xf.push(p[2]); up.push(p[3]); zz.push(j / NZ); }); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < n - 1; i++) { const q = j * n + i; idx.push(q, q + n, q + 1, q + 1, q + n, q + n + 1); }
    if (a > 0 || b < 1) for (let j = 0; j < NZ; j++) { const q = j * n + n - 1, r = j * n; idx.push(q, q + n, r, r, q + n, r + n); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.length).fill(1), 3)); geo.setIndex(idx); geo.computeVertexNormals();
    mesh(geo, secMat, g);
    const sh = new T.Shape(); ring.forEach((p, i) => i ? sh.lineTo(TX(p), TY(p)) : sh.moveTo(TX(p), TY(p))); mesh(new T.ShapeGeometry(sh, 4), capM, g, [0, 0, ZF]);
    const line = tubes(2); tubeGeo([{ p: ring.map(p => V(TX(p), TY(p), ZF + 0.01)), c: '#0b1422', a: 0.9, closed: true }], line.geometry); line.renderOrder = 7; g.add(line);
    WP.push({ g, geo, xf, up, zz });
  }
}
// Oberseite: laminar blau, turbulent orange, abgelöst rot; Umschlag mit Keilen, Ränder leicht verwackelt
const cLam = new T.Color(COL.lam), cTur = new T.Color(COL.turb), cSep = new T.Color(COL.sep), cW = new T.Color('#d3dbe4'), _c = new T.Color();
function paintWing() {
  const xt = FL.bl.xt, fs = FL.f;
  for (const P of WP) {
    const c = P.geo.attributes.color.array;
    for (let i = 0; i < P.xf.length; i++) {
      _c.copy(cW);
      if (P.up[i]) {
        const x = P.xf[i], z = P.zz[i] * 26, tri = Math.abs((z * 0.5) % 1 - 0.5) * 2, wt = S.rough ? 0 : (tri - 0.5) * 0.07 * smooth(xt, 0, 0.1), ws = Math.sin(z * 0.9) * 0.02 + Math.sin(z * 2.3) * 0.012;
        _c.copy(cLam).lerp(cTur, smooth(x, xt + wt - 0.012, xt + wt + 0.012)); if (fs < 0.985) _c.lerp(cSep, smooth(x, fs + ws - 0.02, fs + ws + 0.02)); _c.lerp(cW, 0.22);
      }
      c[i * 3] = _c.r; c[i * 3 + 1] = _c.g; c[i * 3 + 2] = _c.b;
    }
    P.geo.attributes.color.needsUpdate = true;
  }
}
// Drehscheibe an der Rückwand, hält den Flügel
{ const d = group(SEC, [0, 0, ZB]); const m = mesh(new T.CylinderGeometry(3.75, 3.75, 0.06, 72), TM.navy, d, [0, 0, 0.01], [Math.PI / 2, 0, 0]); mesh(new T.TorusGeometry(3.75, 0.07, 10, 90), TM.steel, d, [0, 0, 0.04]); d.userData.m = m; SEC.userData.disc = d;
  for (let k = 0; k < 36; k++) { const a = k / 36 * TAU; mesh(new T.CylinderGeometry(0.05, 0.05, 0.05, 10), TM.steel, d, [3.5 * Math.cos(a), 3.5 * Math.sin(a), 0.06], [Math.PI / 2, 0, 0]); } }

/* ---------- Rauchlinien ---------- */
const SMK = flowTubes(2.6, 1.0); SEC.add(SMK); SMK.renderOrder = 6; SMK.material.uniforms.uB.value = 0.5;
const SEEDS = [-0.62, -0.5, -0.4, -0.31, -0.24, -0.185, -0.14, -0.10, -0.065, -0.03, 0.005, 0.04, 0.075, 0.115, 0.16, 0.215, 0.28, 0.36, 0.45, 0.55, 0.67, 0.8];
function buildSmoke(sol, sx) {
  const L = [];
  SEEDS.forEach((y0, i) => {
    // dichter um den Staupunkt: Linien folgen dem Aufwind vor dem Flügel
    const p = BL.stream(sol, -1.35, y0 - (isSec() ? 0.0035 * S.aoa * 1.6 : 0), 2.45, 0.032); const P = p.map(q => V(TX(q), TY(q), ZF + 0.05)).filter(q => Math.abs(q.y) < 5.1); if (P.length < 4) return;
    let tot = 0; for (let k = 1; k < P.length; k++) tot += P[k].distanceTo(P[k - 1]);
    // Punkte wandern mit der örtlichen Geschwindigkeit nur im Mittel; Abstand 1.7 Einheiten
    L.push({ p: P, c: '#ffffff', a: 0.92, a1: 0.6, dash: tot / 1.7 });
    if (i % 2 === 0) for (const z of [-1.1]) L.push({ p: P.map(q => V(q.x, q.y, z)), c: '#bcd3ee', a: 0.22, a1: 0.08, dash: tot / 1.7 });
  });
  tubeGeo(L, SMK.geometry);
}

/* ---------- Grenzschicht als Band auf der Stirnseite ---------- */
const blMat = new T.ShaderMaterial({ uniforms: { uT: smokeU.uT }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'attribute vec3 aP; attribute float aTu; varying vec2 vP; varying float vTu; varying float vE; void main(){ vP = aP.xy; vE = aP.z; vTu = aTu; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uT; varying vec2 vP; varying float vTu; varying float vE;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main(){
  float e = vP.y, u = mix(2.0 * e - 2.0 * e * e * e + e * e * e * e, pow(e, 0.143), vTu);
  // laminar: glatte Schichten; turbulent: Wirbel, die mitlaufen
  float lay = 0.5 + 0.5 * sin(e * 22.0), ed = n2(vec2(vP.x * 9.0 - uT * 5.0 * u, e * 5.0 + sin(uT * 3.0 + vP.x * 6.0) * 0.6)), k = mix(lay, ed, vTu);
  vec3 c = mix(vec3(0.13, 0.72, 0.94), vec3(1.0, 0.60, 0.12), vTu); c = mix(c * 0.72, mix(c, vec3(1.0), 0.45), k);
  float edge = 1.0 - smoothstep(mix(0.92, 0.62, vTu), 1.0, e + vTu * (ed - 0.5) * 0.5);
  gl_FragColor = vec4(c, 0.95 * edge * vE);
}` });
const BAND = new T.Mesh(new T.BufferGeometry(), blMat); BAND.frustumCulled = false; BAND.renderOrder = 7; SEC.add(BAND);
// Punkt auf der Oberseite (Kanalachsen) und Normale beim Anteil x der Sehne
function onTop(x) { const o = { slat: S.slat, flap: S.flap }, a = S.aoa * DEG, p = BL.toT(BL.surf(S.foil, x, 1, o), a), q0 = BL.toT(BL.surf(S.foil, Math.max(0, x - 0.006), 1, o), a), q1 = BL.toT(BL.surf(S.foil, Math.min(1, x + 0.006), 1, o), a), t = [q1[0] - q0[0], q1[1] - q0[1]], l = Math.hypot(...t) || 1; return { p, n: [-t[1] / l, t[0] / l], t: [t[0] / l, t[1] / l] }; }
function blAt(x) { const P = FL.bl.p; let b = P[0], ab = null; for (const q of P) { if (q.x <= x) b = q; else { ab = q; break; } } if (!ab || ab.turb !== b.turb) return b; const u = clamp((x - b.x) / (ab.x - b.x || 1), 0, 1); return { turb: b.turb, dv: lerp(b.dv, ab.dv, u), cf: lerp(b.cf, ab.cf, u), H: b.H, x }; }
function buildBand() {
  const pos = [], ap = [], tu = [], idx = [], NV = 8; let n = 0, xt = FL.bl.xt;
  const side = (pts, B, sgn, end) => {
    const st = []; let dl = 0;
    for (let i = 0; i < B.p.length; i++) { const q = B.p[i]; if (q.x > Math.min(end, 0.992)) break; const w = q.x > 0.9 ? 6 : 1, a = pts[Math.max(0, i - w)], b = pts[Math.min(pts.length - 3, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * sgn, ny = (b[0] - a[0]) / l * sgn; if (!q.turb) dl = q.dv; const ds = q.turb && !S.rough ? lerp(dl, q.dv, smooth(q.x, B.xt, B.xt + 0.06)) : q.dv; st.push([pts[i], nx, ny, Math.max(ds, 0.0004) * MAG, q.s, q.turb ? smooth(q.x, B.xt - 0.005, B.xt + 0.03) : 0, q.x]); }
    const b0 = n;
    st.forEach(([p, nx, ny, d, s, t, x]) => { for (let k = 0; k <= NV; k++) { const e = k / NV; pos.push(TX([p[0] + nx * d * e]), (p[1] + ny * d * e) * CH, ZF + 0.03); ap.push(s, e, x > 0.93 ? 1 - 0.85 * smooth(x, 0.93, 0.992) : 1); tu.push(t); n++; } });
    for (let i = 0; i < st.length - 1; i++) for (let k = 0; k < NV; k++) { const a = b0 + i * (NV + 1) + k, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  };
  side(FL.ys, FL.bl, 1, Math.min(1, FL.f)); side(FL.yl, FL.bll, -1, S.flap ? 0.7 : 1);
  const g = BAND.geometry; g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aP', new T.Float32BufferAttribute(ap, 3)); g.setAttribute('aTu', new T.Float32BufferAttribute(tu, 1)); g.setIndex(idx);
}

/* ---------- Ablösegebiet: Rauch und Teilchen, die unten nach vorne laufen ---------- */
const SEPM = new T.Mesh(new T.BufferGeometry(), smokeMat(0.92, 1)), SEPB = new T.Mesh(new T.BufferGeometry(), smokeMat(0.2, 1));
SEPM.frustumCulled = SEPB.frustumCulled = false; SEPM.renderOrder = 5; SEPB.renderOrder = 4; SEC.add(SEPB, SEPM);
let RG = null; // Ablösegebiet: at(u, v) → [x, y]
function sepRegion() {
  RG = null; if (!FL.sep && FL.f >= 0.985) return;
  const yS = x => BL.yAt(FL.U, x);
  if (FL.sep) {
    const T1 = FL.sep.top, B1 = FL.sep.bot, x0 = T1[0][0], x1 = FL.sep.e[0], yT = polyY(T1), yB = polyY(B1);
    RG = { x0, x1, at: (u, v) => { const x = lerp(x0, x1, u), yt = yT(x), ys = x < FL.te[0] ? yS(x) : null, yb = ys === null ? Math.min(yB(x), yt) : Math.min(ys, yt); return [x, lerp(yb, yt, v)]; } };
  } else { const a = onTop(FL.f).p, x0 = a[0], x1 = FL.te[0] + 0.12; RG = { x0, x1, at: (u, v) => { const x = lerp(x0, x1, u), ys = x < FL.te[0] ? yS(x) : FL.te[1]; return [x, (ys === null ? FL.te[1] : ys) + v * 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.05))]; } }; }
}
function polyY(P) { return x => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) { const a = P[i - 1], b = P[i], u = clamp((x - a[0]) / (b[0] - a[0] || 1e-9), 0, 1); return a[1] + (b[1] - a[1]) * u; } return P[P.length - 1][1]; }; }
const NR = 170, RDT = dots(NR, 4.2); SEC.add(RDT); RDT.renderOrder = 8;
function buildSep() {
  sepRegion(); const on = !!RG; SEPM.visible = SEPB.visible = RDT.visible = on; if (!on) return;
  const at = (s, u, v) => { const p = RG.at(u, v); return [TX(p), TY(p), s.z]; }, fade = (u, s) => smooth(u, 0, 0.05) * (1 - smooth(u, 0.6, 1)) * (s.a || 1);
  smokeStrip(SEPM.geometry, [{ n: 44, z: ZF + 0.02 }], 10, at, fade);
  smokeStrip(SEPB.geometry, [...Array(9)].map((_, k) => ({ n: 26, z: ZB + 0.5 + k * 0.72 })), 7, at, fade);
}
const RST = [...Array(NR)].map((_, i) => ({ u: hash(i) * 0.75 + 0.06, a: hash(i + 500) * TAU, r: 0.14 + 0.32 * hash(i + 900), w: 0.7 + 0.8 * hash(i + 77) }));
function stepSep(dt) {
  if (!RG || !isSec()) return; const p = RDT.geometry.attributes.position, c = RDT.geometry.attributes.color, z = RDT.geometry.attributes.aS, big = clamp((RG.x1 - RG.x0) / 1.2, 0.3, 1);
  RST.forEach((q, i) => { q.a += dt * q.w * 2.2 / big; q.u += dt * 0.05; if (q.u > 0.82) q.u = 0.05; const u = clamp(q.u + 0.12 * Math.sin(q.a) * q.r * 2, 0.02, 0.95), v = clamp(0.5 + q.r * Math.cos(q.a) * 1.3, 0.04, 0.93), P = RG.at(u, v); p.setXYZ(i, TX(P), TY(P), ZF + 0.07); const b = v < 0.42; c.setXYZ(i, 1, b ? 0.86 : 0.55, b ? 0.45 : 0.58); z.setX(i, 0.9 * Math.min(1, (0.9 - q.u) * 5)); });
  p.needsUpdate = c.needsUpdate = z.needsUpdate = true;
}

/* ---------- Druckfarben hinter der Stirnseite ---------- */
const PW = 132, PH = 84, prTex = canvasTex(PW, PH), PB = { x0: -1.0, x1: 1.9, y0: -0.82, y1: 0.82 };
const PRM = mesh(new T.PlaneGeometry((PB.x1 - PB.x0) * CH, (PB.y1 - PB.y0) * CH), new T.MeshBasicMaterial({ map: prTex.t, transparent: true, depthWrite: false }), SEC, [((PB.x0 + PB.x1) / 2 - BL.PIV) * CH, 0, ZF - 0.02]); PRM.renderOrder = 3; prTex.t.minFilter = T.LinearFilter; prTex.t.generateMipmaps = false;
let prKey = null;
function buildPres() {
  PRM.visible = S.press && isSec(); if (!PRM.visible || prKey === FL) return; prKey = FL;
  const im = prTex.g.createImageData(PW, PH), v = [0, 0], P = FL.sol.P, CPG = new Float32Array(PW * PH);
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) { const x = lerp(PB.x0, PB.x1, (i + 0.5) / PW), y = lerp(PB.y1, PB.y0, (j + 0.5) / PH); if (BL.inside(P, x, y)) CPG[j * PW + i] = FL.f < 0.93 && !BL.inside(FL.body, x, y) ? -0.55 : NaN; else { FL.sol.vel(x, y, v); CPG[j * PW + i] = Math.max(-6, 1 - v[0] * v[0] - v[1] * v[1]); } }
  // im Profil (von der Stirnfläche verdeckt) den nächsten Wert darüber oder darunter, sonst fransen die Ränder aus
  for (let i = 0; i < PW; i++) for (let j = 1, a = -1; j < PH; j++) { const n = Number.isNaN(CPG[j * PW + i]); if (n && a < 0) a = j; if (!n && a >= 0) { for (let k = a; k < j; k++) CPG[k * PW + i] = CPG[(k - a < (j - a) / 2 ? a - 1 : j) * PW + i]; a = -1; } }
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const o = (j * PW + i) * 4, cp = CPG[j * PW + i];
    const c = presRGB(cp), e = smooth(Math.min(i, PW - 1 - i) / PW, 0, 0.1) * smooth(Math.min(j, PH - 1 - j) / PH, 0, 0.12);
    im.data[o] = c[0] * 255; im.data[o + 1] = c[1] * 255; im.data[o + 2] = c[2] * 255; im.data[o + 3] = 215 * e * clamp(Math.abs(cp) * 5, 0, 1);
  }
  prTex.g.putImageData(im, 0, 0); prTex.t.needsUpdate = true;
}

/* ---------- Wollfäden, Wirbelerzeuger, Rauigkeit ---------- */
const TZ = 9, TXN = 13, TUF = tufts(TZ * TXN, SEC);
let tph = 0;
function stepTufts() {
  TUF.visible = S.tufts && isSec(); if (!TUF.visible || !FL) return;
  const fs = FL.f, xt = FL.bl.xt;
  for (let i = 0; i < TXN; i++) { const x = 0.05 + 0.9 * i / (TXN - 1), o = onTop(x);
    for (let k = 0; k < TZ; k++) { const id = i * TZ + k, z = ZB + 0.7 + (ZF - ZB - 1.1) * k / (TZ - 1), r = hash(id), sp = fs < 0.985 && x > fs + 0.015 * Math.sin(k * 2.1);
      if (sp) { const a = Math.sin(tph * (5 + 3 * r) + r * 40) + 0.7 * Math.sin(tph * (11 + 5 * r) + r * 90), b = Math.sin(tph * (6 + 4 * r) + r * 70); _d.set(-0.5 + 0.8 * a * 0.6, 0.55 + 0.35 * b, 0.9 * b * 0.7); _d.set(_d.x * o.t[0] + _d.y * o.n[0], _d.x * o.t[1] + _d.y * o.n[1], _d.z); }
      else { const w = (x > xt ? 0.12 : 0.02) * Math.sin(tph * (9 + 4 * r) + r * 30); _d.set(o.t[0] + o.n[0] * 0.05, o.t[1] + o.n[1] * 0.05, w); }
      setTuft(TUF, id, _p.set(TX(o.p) + o.n[0] * 0.02, TY(o.p) + o.n[1] * 0.02, z), _d, 0.36, sp ? '#c4001a' : '#12233c'); } }
  TUF.instanceMatrix.needsUpdate = true; TUF.instanceColor.needsUpdate = true;
}
const VGG = group(SEC), GRIT = new T.InstancedMesh(new T.TetrahedronGeometry(0.045), new T.MeshStandardMaterial({ color: 0x5b4630, roughness: 0.9 }), 420); SEC.add(GRIT); GRIT.frustumCulled = false;
{ const g = new T.BoxGeometry(0.34, 0.2, 0.03); for (let k = 0; k < 16; k++) { const m = mesh(g, TM.navy, VGG, [0, 0, ZB + 0.35 + k * (ZF - ZB - 0.6) / 15]); m.rotation.y = (k % 2 ? 1 : -1) * 0.3; } }
function placeExtras() {
  VGG.visible = S.vg; if (S.vg) { const o = onTop(0.12); VGG.position.set(TX(o.p) + o.n[0] * 0.09, TY(o.p) + o.n[1] * 0.09, 0); VGG.rotation.z = Math.atan2(o.t[1], o.t[0]); }
  GRIT.visible = S.rough; if (S.rough) { for (let i = 0; i < 420; i++) { const o = onTop(0.004 + 0.05 * hash(i)); _q.setFromAxisAngle(_d.set(hash(i + 3), hash(i + 5), 1).normalize(), hash(i + 9) * 6); _s.setScalar(0.5 + hash(i + 20)); _m.compose(_p.set(TX(o.p), TY(o.p), lerp(ZB + 0.1, ZF, hash(i + 40))), _q, _s); GRIT.setMatrixAt(i, _m); } GRIT.instanceMatrix.needsUpdate = true; }
}

/* ---------- Druckpunkt (Reiter Stall) ---------- */
const liftA = arrow(C.green, 0.09), dragA = arrow(C.red, 0.08); SEC.add(liftA, dragA); [liftA, dragA].forEach(a => a.traverse(o => { o.renderOrder = 9; }));
const LFT = V(0, 0, 0), SEPP = V(0, 0, 0), TRP = V(0, 0, 0), WAKP = V(0, 0, 0);
function placeForces() {
  const on = S.mode === 'stall'; liftA.visible = dragA.visible = on; const p = onTop(FL.xcp).p, z = ZF + 0.14; LFT.set(TX(p), TY(p), z);
  if (on) { liftA.set(LFT, V(0, FL.cl >= 0 ? 1 : -1, 0), Math.abs(FL.cl) * 1.55 + 0.05); dragA.set(LFT, V(1, 0, 0), FL.cd * 9 + 0.12); }
  const t = onTop(FL.bl.xt).p; TRP.set(TX(t), TY(t) + 0.1, ZF + 0.1); const s = onTop(Math.min(FL.f, 1)).p; SEPP.set(TX(s), TY(s) + 0.1, ZF + 0.1);
  if (RG) { const w = RG.at(0.5, 0.55); WAKP.set(TX(w), TY(w), ZF + 0.1); }
}

/* ---------- Lupe: Geschwindigkeitsprofil an der Messstelle ---------- */
const LENS = group(SEC), LR = 1.3, lt = canvasTex(512, 512), LW = V(0, 0, 0);
mesh(new T.CircleGeometry(LR, 64), new T.MeshBasicMaterial({ map: lt.t, fog: false }), LENS).renderOrder = 10;
mesh(new T.TorusGeometry(LR, 0.07, 12, 72), new T.MeshStandardMaterial({ color: 0xf2f6fb, metalness: 0.5, roughness: 0.3 }), LENS).renderOrder = 11;
const lead = tubes(2.2); lead.renderOrder = 9; SEC.add(lead);
const probeRing = mesh(new T.TorusGeometry(0.13, 0.03, 8, 32), new T.MeshBasicMaterial({ color: 0xffffff }), SEC); probeRing.renderOrder = 11;
let PRB = null;
function probeInfo() {
  const x = clamp(S.probe, 0.02, 0.98), sep = FL.f < 0.985 && x > FL.f, b = blAt(Math.min(x, FL.f)), kind = sep ? 'sep' : b.turb ? 'turb' : 'lam';
  let d = b.dv; if (sep && RG) { const p = onTop(x).p, u = clamp((p[0] - RG.x0) / (RG.x1 - RG.x0), 0, 1); d = Math.max(b.dv, RG.at(u, 1)[1] - RG.at(u, 0)[1]) + b.dv; }
  return { x, sep, kind, d, cf: sep ? 0 : b.cf, near: !sep && FL.f < 0.985 ? smooth(x, FL.f - 0.25, FL.f) : 0 };
}
function placeLens() {
  const on = S.mode === 'layer' && S.obj === 'wing' && S.view !== 'above'; LENS.visible = lead.visible = probeRing.visible = on; if (S.mode === 'layer') PRB = probeInfo(); if (!on) return;
  const o = onTop(PRB.x), x = TX(o.p), y = TY(o.p); probeRing.position.set(x, y, ZF + 0.12);
  LENS.position.set(clamp(x + 0.5, -2.2, 4.4), 2.9, ZF + 0.35); LW.copy(LENS.position);
  const d = V(x, y, ZF + 0.12), e = LENS.position.clone(), u = d.clone().sub(e).normalize(); tubeGeo([{ p: [d.clone().addScaledVector(u, -0.14), e.clone().addScaledVector(u, LR)], c: '#ffffff', a: 0.95 }], lead.geometry);
}
const LP = [...Array(46)].map((_, i) => ({ x: hash(i), e: 0.03 + 1.25 * hash(i + 300), r: hash(i + 600) }));
function profU(e, p) { if (p.kind === 'sep') return BL.prof(e, 1, true); const b = BL.prof(e, p.kind === 'turb'); return p.near ? b * (1 - p.near * 0.75 * Math.pow(1 - clamp(e, 0, 1), 1.6) * (p.kind === 'turb' ? 1 : 0.6)) : b; }
function drawLens(dt) {
  if (!LENS.visible || !PRB) return; const g = lt.g, W = 512, p = PRB, c = COL[p.kind], y0 = 420, ht = 290, Y = e => y0 - e * ht, X0 = 150, U = 235;
  g.fillStyle = '#0d1b31'; g.fillRect(0, 0, W, W);
  const gr = g.createLinearGradient(0, Y(1.02), 0, y0); gr.addColorStop(0, c + '10'); gr.addColorStop(1, c + '66'); g.fillStyle = gr; g.fillRect(0, Y(1), W, ht);
  g.strokeStyle = c; g.setLineDash([12, 9]); g.lineWidth = 3; g.beginPath(); g.moveTo(0, Y(1)); g.lineTo(W, Y(1)); g.stroke(); g.setLineDash([]);
  // Luftteilchen: laminar in Schichten, turbulent mit Wirbeln
  for (const q of LP) {
    const u = profU(q.e, p); if (S.play || dt) { q.x += dt * u * 0.75; if (q.x > 1.05) q.x = -0.05; if (q.x < -0.05) q.x = 1.05; }
    let yy = q.e; if (p.kind !== 'lam' && q.e < 1.05) yy = Math.max(0.03, q.e + (p.kind === 'sep' ? 0.10 : 0.075) * Math.sin(tph * (5 + 4 * q.r) + q.r * 60) + 0.04 * Math.sin(tph * 13 + q.r * 200));
    const x = q.x * W, y = Y(yy); g.strokeStyle = q.e > 1 ? 'rgba(210,228,250,.55)' : c; g.globalAlpha = 0.85; g.lineWidth = 4; g.beginPath(); g.moveTo(x - u * 26, y + (p.kind === 'lam' ? 0 : 7 * Math.sin(tph * 7 + q.r * 80))); g.lineTo(x, y); g.stroke(); g.globalAlpha = 1;
  }
  // Profil mit Pfeilen
  g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 3;
  for (let k = 1; k <= 9; k++) { const e = k / 8, u = profU(e, p) * U, y = Y(e); if (Math.abs(u) < 7) continue; g.beginPath(); g.moveTo(X0, y); g.lineTo(X0 + u, y); g.stroke(); const s = Math.sign(u); g.beginPath(); g.moveTo(X0 + u + s * 5, y); g.lineTo(X0 + u - s * 9, y - 7); g.lineTo(X0 + u - s * 9, y + 7); g.fill(); }
  g.lineWidth = 6; g.strokeStyle = c; g.beginPath(); for (let k = 0; k <= 60; k++) { const e = k / 60 * 1.14, x = X0 + profU(e, p) * U; k ? g.lineTo(x, Y(e)) : g.moveTo(x, Y(e)); } g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(X0, y0); g.lineTo(X0, Y(1.14)); g.stroke();
  g.fillStyle = '#c9d2dd'; g.fillRect(0, y0, W, W - y0); g.fillStyle = '#8d9aab'; g.fillRect(0, y0, W, 5);
  g.textAlign = 'center'; g.fillStyle = c; g.font = `800 34px ${FONT}`; g.fillText({ lam: 'Laminar', turb: 'Turbulent', sep: 'Separated' }[p.kind], 256, 78);
  g.fillStyle = '#0e1b2c'; g.font = `700 30px ${FONT}`; g.fillText((p.sep ? 'wake ' : 'δ ') + mm(p.d), 256, 466);
  lt.t.needsUpdate = true;
}

/* ---------- Kugel: glatt oder Golfball ---------- */
const BALL = group(SEC), BR = 0.22 * CH; let ballM = [null, null], BF = null;
function ballMesh(dim) {
  const i = dim ? 1 : 0; if (ballM[i]) return ballM[i];
  const g = new T.SphereGeometry(BR, dim ? 200 : 64, dim ? 130 : 40);
  if (dim) { const N = 330, D = [], p = g.attributes.position, rd = 0.099; for (let k = 0; k < N; k++) { const y = 1 - 2 * (k + 0.5) / N, r = Math.sqrt(1 - y * y), a = k * 2.399963; D.push([r * Math.cos(a), y, r * Math.sin(a)]); }
    for (let q = 0; q < p.count; q++) { const x = p.getX(q) / BR, y = p.getY(q) / BR, z = p.getZ(q) / BR; let m = -1; for (const d of D) { if (Math.abs(d[1] - y) > 0.12) continue; const v = d[0] * x + d[1] * y + d[2] * z; if (v > m) m = v; } const a = Math.acos(clamp(m, -1, 1)); if (a < rd) { const h = 1 - 0.036 * (1 - (a / rd) ** 2); p.setXYZ(q, x * BR * h, y * BR * h, z * BR * h); } } g.computeVertexNormals(); }
  return ballM[i] = mesh(g, new T.MeshStandardMaterial({ color: 0xf6f8fb, roughness: 0.32, metalness: 0.02 }), BALL);
}
mesh(new T.CylinderGeometry(0.1, 0.16, ZF - ZB, 20), TM.steel, BALL, [0, 0, (ZB - ZF) / 2], [Math.PI / 2, 0, 0]);
BALL.position.set((0.35 - BL.PIV) * CH, 0, ZF);
const BAT = V(0, 0, 0), BWP = V(0, 0, 0);
const BSEP = new T.Mesh(new T.BufferGeometry(), smokeMat(0.95, 1)); BSEP.frustumCulled = false; BSEP.renderOrder = 5; SEC.add(BSEP);
const bArc = tubes(6); bArc.renderOrder = 7; SEC.add(bArc);
function buildBall() {
  BF = BL.ball(S.dimple, S.V); const m = ballMesh(S.dimple); ballM.forEach(q => { if (q) q.visible = q === m; });
  buildSmoke(BF.sol); const yT = polyY(BF.tail), x0 = BF.tail[0][0], x1 = BF.tail[BF.tail.length - 1][0], z = ZF + 0.02;
  smokeStrip(BSEP.geometry, [{ n: 50, z }], 14, (s, u, v) => { const x = lerp(x0, x1, u), h = yT(x); return [TX([x]), (v * 2 - 1) * h * CH, s.z]; }, u => 1 - smooth(u, 0.55, 1));
  // laminar und turbulent als Bogen auf der Kugel
  const arc = (a0, a1, sg) => [...Array(40)].map((_, k) => { const a = lerp(a0, a1, k / 39) * DEG; return V(BALL.position.x - (BR + 0.05) * Math.cos(a), sg * (BR + 0.05) * Math.sin(a), ZF + 0.06); }), L = [], tr = S.dimple ? 28 : BF.turb ? 70 : BF.th;
  for (const sg of [1, -1]) { L.push({ p: arc(1, tr, sg), c: COL.lam }); if (tr < BF.th) L.push({ p: arc(tr, BF.th, sg), c: COL.turb }); }
  tubeGeo(L, bArc.geometry); BAT.set(BALL.position.x - BR * Math.cos(BF.th * DEG), BR * Math.sin(BF.th * DEG) + 0.12, ZF + 0.1); BWP.set(TX([lerp(x0, x1, 0.45)]), 0, ZF + 0.1);
}

/* ---------- Rechnen und Zeichnen ---------- */
function secRebuild() {
  const w = S.mode === 'stall' || S.obj === 'wing';
  WG.visible = BAND.visible = w; SEC.userData.disc.visible = w; BALL.visible = BSEP.visible = bArc.visible = !w;
  if (!w) { buildBall(); SEPM.visible = SEPB.visible = RDT.visible = PRM.visible = VGG.visible = GRIT.visible = TUF.visible = LENS.visible = lead.visible = probeRing.visible = liftA.visible = dragA.visible = false; return; }
  FL = BL.flow(flowOpt()); buildWing();
  WG.rotation.z = -S.aoa * DEG; SEC.userData.disc.rotation.z = -S.aoa * DEG;
  paintWing(); buildSmoke(FL.sol); buildBand(); buildSep(); buildPres(); placeExtras(); placeForces(); placeLens(); stepTufts();
}
let ltT = 0;
function secPlace(dt) {
  tph += dt; SMK.visible = S.flow; SMK.material.uniforms.uSp.value = 0.6 + S.V / 60;
  if (S.mode === 'layer' && S.obj === 'ball') return;
  stepSep(dt); stepTufts(); if ((ltT += dt) > 0.05) { drawLens(ltT); ltT = 0; }
  // Buffeting: der abgelöste Nachlauf schüttelt den Flügel
  const b = FL && S.mode === 'stall' ? smooth(1 - FL.f, 0.2, 0.7) : 0; SEC.position.y = b ? (Math.sin(tph * 41) * 0.02 + Math.sin(tph * 27) * 0.014) * b : 0;
}
const isSec = () => S.mode === 'stall' || (S.mode === 'layer' && S.obj === 'wing'), isBall = () => S.mode === 'layer' && S.obj === 'ball';
const front = () => camera.position.z > ZF + 0.5;
label('Transition point', 'laminar becomes turbulent', COL.turb, () => TRP, () => isSec() && FL && FL.bl.xt < Math.min(0.97, FL.f) && front() && !S.vg, 2);
label('Separation point', 'the flow leaves the surface', COL.sep, () => SEPP, () => isSec() && FL && FL.f < 0.95 && front(), 1);
const lblWake = label('Separated flow', 'slow, turning, flows forward at the surface', COL.sep, () => WAKP, () => isSec() && FL && FL.f < 0.62 && front(), 3);
const lblCp = label('Lift', '', C.green, () => _lv.copy(LFT).add(_lw.set(0, FL ? Math.max(0, FL.cl) * 1.55 + 0.1 : 0, 0)), () => S.mode === 'stall' && front(), 3), _lv = V(0, 0, 0), _lw = V(0, 0, 0);
label('Stagnation point', 'the air stops and divides', '#ffffff', () => { if (!FL) return LFT; const q = FL.ys[0]; return _lv.set(TX(q) - 0.1, TY(q), ZF + 0.1); }, () => isSec() && front() && S.press, 4);
label('Vortex generators', 'mix fast air into the layer', '#8c9cab', () => { const o = onTop(0.12).p; return _lv.set(TX(o), TY(o) + 0.25, 0.6); }, () => isSec() && S.vg, 2);
label('Slat', 'slot at the leading edge', '#8c9cab', () => { const p = BL.toT(BL.surf(S.foil, 0.03, 1, { slat: true }), S.aoa * DEG); return _lv.set(TX(p), TY(p) + 0.15, ZF); }, () => isSec() && S.slat, 3);
label('Flap', 'more camber', '#8c9cab', () => { const p = BL.toT(BL.surf(S.foil, 0.88, 1, { flap: true }), S.aoa * DEG); return _lv.set(TX(p), TY(p) + 0.15, ZF); }, () => isSec() && S.flap, 4);
label('Rough leading edge', 'insects, ice, dirt', '#a07b4f', () => { const o = onTop(0.03).p; return _lv.set(TX(o), TY(o) + 0.1, 0.4); }, () => isSec() && S.rough, 2);
label('Separation', '', COL.sep, () => BAT, () => isBall() && front(), 1);
label('Wake', '', COL.sep, () => BWP, () => isBall() && front(), 2);
