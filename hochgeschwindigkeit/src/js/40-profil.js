// Profilschnitt im transsonischen Bereich: ein Stück Flügel (Sehne 6 m) wie im Windkanal. Vorne ein Schnitt durch die Strömung mit den
// Farben der örtlichen Machzahl, die Schalllinie, die Stösse (oben, unten, im Überschall die Kopfwelle), die Luftteilchen, die Druckpfeile
// und der Druckpunkt. Auf der Flügeloberfläche dieselben Farben über die ganze Spannweite.
const SEC = group(scene);
const CH = 6, SPAN = 6.4, ZF = SPAN / 2 + 0.02;  // Sehne, Spannweite, Ebene des Schnitts
const SECR = group(SEC);                          // dreht mit dem Anstellwinkel
// Profilformen (Anteil der Sehne): herkömmlich (NACA 2411) und superkritisch (flache Oberseite, Hohlkehle unten hinten)
const FOILS = {
  conv: { up: x => yc24(x) + yt(x, 0.11), lo: x => yc24(x) - yt(x, 0.11) },
  super: { up: x => 0.074 * (1.2 * Math.sqrt(x) - 0.25 * x - 0.95 * x ** 4), lo: x => -0.118 * Math.sqrt(x) * Math.pow(1 - x, 1.6) + 0.05 * x * x * (1 - x) },
};
function yt(x, t) { return 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4); }
function yc24(x) { const m = 0.02, p = 0.4; return x < p ? m / (p * p) * (2 * p * x - x * x) : m / ((1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x); }
const NXW = 70, FXW = [...Array(NXW + 1)].map((_, i) => 0.5 - 0.5 * Math.cos(i / NXW * Math.PI)), NZW = 16;
const X_ = x => (x - 0.5) * CH; // Sehne → Bild
// Flügelstück: Ober- und Unterseite als Gitter mit Farben, dazu dunkle Schnittflächen an den Enden
const wingGeo = new T.BufferGeometry(), wingCap = [];
// Schnittfläche wie gefrästes Aluminium, dunkler Rand
const capMat = new T.MeshStandardMaterial({ color: new T.Color('#5d6b7e'), metalness: 0.65, roughness: 0.32, side: T.DoubleSide });
const foilLine = tubes(2.4); SECR.add(foilLine); foilLine.renderOrder = 7;
function buildWing() {
  const F = FOILS[S.foil], pos = [], idx = [];
  for (const up of [1, 0]) for (let k = 0; k <= NZW; k++) { const z = -SPAN / 2 + SPAN * k / NZW; for (let i = 0; i <= NXW; i++) { const x = FXW[i]; pos.push(X_(x), (up ? F.up(x) : F.lo(x)) * CH, z); } }
  const row = NXW + 1, half = (NZW + 1) * row;
  for (const up of [1, 0]) for (let k = 0; k < NZW; k++) for (let i = 0; i < NXW; i++) { const o = (up ? 0 : half) + k * row + i, a = o, b = o + 1, c = o + row, d = c + 1; if (up) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
  wingGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); wingGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(pos.length).fill(1), 3));
  wingGeo.setIndex(idx); wingGeo.computeVertexNormals();
  const sh = new T.Shape(); FXW.forEach((x, i) => { const p = [X_(x), F.up(x) * CH]; i ? sh.lineTo(...p) : sh.moveTo(...p); }); for (let i = NXW; i >= 0; i--) sh.lineTo(X_(FXW[i]), F.lo(FXW[i]) * CH);
  const cg = new T.ShapeGeometry(sh, 40);
  for (const [k, z] of [[0, SPAN / 2], [1, -SPAN / 2]]) { if (wingCap[k]) { wingCap[k].geometry.dispose(); wingCap[k].geometry = cg.clone(); } else { wingCap[k] = mesh(cg.clone(), capMat, SECR); } wingCap[k].position.z = z; }
  const ol = FXW.map(x => V(X_(x), F.up(x) * CH, ZF + 0.01)).concat(FXW.slice().reverse().map(x => V(X_(x), F.lo(x) * CH, ZF + 0.01)));
  tubeGeo([{ p: ol, c: '#0b1422', a: 0.95 }], foilLine.geometry);
}
const wingMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.15, side: T.DoubleSide });
const wingMesh = mesh(wingGeo, wingMat, SECR);
buildWing();

/* ---------- Schnitt durch die Strömung (Leinwand vor der Stirnseite) ---------- */
const FLD = { x0: -0.75, x1: 1.95, y0: -0.8, y1: 1.05, w: 760, h: 520 }, PXY = (1.05 + 0.8) / 520;
const fldTex = canvasTex(FLD.w, FLD.h);
const fldMesh = mesh(new T.PlaneGeometry((FLD.x1 - FLD.x0) * CH, (FLD.y1 - FLD.y0) * CH), new T.MeshBasicMaterial({ map: fldTex.t, transparent: true, depthWrite: false, side: T.DoubleSide }), SEC);
fldMesh.position.set(((FLD.x0 + FLD.x1) / 2 - 0.5) * CH, (FLD.y0 + FLD.y1) / 2 * CH, ZF + 0.03); fldMesh.renderOrder = 4;
let SECN = null; // die gerechnete Lage
// Höhe über der Oberfläche, bis zu der eine örtliche Machzahl ms hinauf wirkt
const decayL = ms => 0.16 + 0.34 * clamp(ms - 1, 0, 0.6);
// Tafel der Oberflächen-Machzahl je Seite (auch vor und hinter dem Profil) mit laufender Summe für ein schnelles Mittel
const MSB = { sec: null, x0: -0.9, dx: 0.004, n: 0, cs: [[], []] };
function msSurf(sec, side, x) {
  if (x < 0) return lerp(mlAt(side, 0.01), sec.M, smooth(-x, 0, 0.5));
  if (x > 1) return lerp(mlAt(side, 0.999), sec.M * 0.97, smooth(x, 1, 1.6));
  return mlAt(side, Math.max(x, 0.01));
}
function msBlur(sec, k, x, w) {
  if (MSB.sec !== sec) {
    MSB.sec = sec; MSB.n = Math.ceil((2.2 - MSB.x0) / MSB.dx);
    [sec.U, sec.Lo].forEach((side, j) => { const c = new Float64Array(MSB.n + 1); for (let i = 0; i < MSB.n; i++) c[i + 1] = c[i] + msSurf(sec, side, MSB.x0 + (i + 0.5) * MSB.dx); MSB.cs[j] = c; });
  }
  const c = MSB.cs[k], ia = clamp(Math.round((x - w - MSB.x0) / MSB.dx), 0, MSB.n - 1), ib = clamp(Math.round((x + w - MSB.x0) / MSB.dx), ia + 1, MSB.n);
  return (c[ib] - c[ia]) / (ib - ia);
}
function fieldM(sec, x, y, F) {
  if (sec.M >= 1) return fieldSup(sec, x, y, F);
  const xx = clamp(x, 0, 1), yu = F.up(xx), yl = F.lo(xx), mid = (yu + yl) / 2;
  // hinter und vor dem Profil gehen Ober- und Unterseite weich ineinander über (keine Treppen an der Mittellinie)
  const bw = x < 0 ? 0.004 + 0.06 * Math.min(1, -x) : x > 1 ? 0.004 + 0.06 * Math.min(1, x - 1) : 0, wu = bw ? smooth(y - mid, -bw, bw) : (y >= mid ? 1 : 0);
  let v = wu > 0 ? sideField(sec, sec.U, 0, x, y, yu) * wu : 0;
  if (wu < 1) v += sideField(sec, sec.Lo, 1, x, y, yl) * (1 - wu);
  // Staupunkt an der Nase: kleine Blase mit langsamer Luft
  const r2 = (x * x + y * y) / 0.0022;
  return v * (1 - 0.92 * Math.exp(-r2));
}
function sideField(sec, side, k, x, y, ys) {
  const M = sec.M, d = Math.hypot(x < 0 ? x : x > 1 ? (x - 1) * 0.55 : 0, Math.abs(y - ys));
  // Machzahl an der Oberfläche, mit der Höhe immer breiter gemittelt (so laufen die Farben weich ineinander)
  let ms = msBlur(sec, k, x, 0.012 + 0.7 * d);
  if (side.sep && x > side.xs - 0.02 && x <= 1.9) { const hb = 0.03 + 0.07 * clamp((x - side.xs) / (1.7 - side.xs), 0, 1), w = smooth(hb + 0.035 - Math.abs(y - ys), 0, 0.035) * smooth(x, side.xs - 0.02, side.xs + 0.04) * (1 - smooth(x, 1.5, 1.9)); ms = lerp(ms, Math.min(ms, side.M2 * 0.55 + 0.05 * Math.sin(x * 40 + y * 90 + secPh * 9)), w); }
  return M + (ms - M) * Math.exp(-d / decayL(Math.max(ms, side.M1 || 0)));
}
// Überschall: Kopfwelle vor der Nase (Hyperbel mit dem Machwinkel), dahinter erst langsamer, an der Hinterkante schräge Stösse
function bowX(M, y) { const mu = Math.asin(1 / M), d0 = Math.min(0.9, 0.06 / Math.pow(M - 1 + 0.02, 0.85)); return -d0 - (Math.sqrt(d0 * d0 + (y / Math.tan(mu)) ** 2) - d0); }
function fieldSup(sec, x, y, F) {
  const M = sec.M, xb = bowX(M, y);
  if (x < xb) return M;
  const xx = clamp(x, 0, 1), yu = F.up(xx), yl = F.lo(xx), up = y >= (yu + yl) / 2, side = up ? sec.U : sec.Lo, ys = up ? yu : yl;
  const db = x - xb, near = Math.exp(-Math.hypot(Math.min(0, x), y) / 0.25);
  let m = lerp(M * 0.62, x < 0 ? M * 0.8 : mlAt(side, xx), smooth(db, 0, 0.6)) * (1 - 0.35 * near);
  const mu = Math.asin(1 / M), te = x - 1 - Math.abs(y) / Math.tan(mu * 1.12);
  if (x > 1) m = te > 0 ? M * 0.98 : lerp(m, M * 1.06, 0.5);
  return M + (m - M) * Math.exp(-Math.abs(y - ys) / 0.9);
}
let secPh = 0;
function paintField() {
  const sec = SECN, F = FOILS[S.foil], g = fldTex.g, W = FLD.w, H = FLD.h, img = g.createImageData(W, H), d = img.data;
  const ca = Math.cos(S.aoa * DEG), sa = Math.sin(S.aoa * DEG), xr = 0.5;
  const Mg = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const X = FLD.x0 + (i + 0.5) / W * (FLD.x1 - FLD.x0), Y = FLD.y1 - (j + 0.5) / H * (FLD.y1 - FLD.y0);
    // in das Profil-Koordinatensystem zurückdrehen (Drehpunkt 25 % Sehne)
    const x = xr + (X - xr) * ca - Y * sa, y = (X - xr) * sa + Y * ca;
    const k = j * W + i, o = k * 4;
    // weicher Rand am Profil (sonst Treppen bei flachen Flanken)
    let cov = 1;
    if (x > -0.01 && x < 1.01) { const xx = clamp(x, 0, 1), s = Math.max(y - F.up(xx), F.lo(xx) - y, -x, x - 1); cov = clamp(s / PXY + 0.5, 0, 1); }
    if (cov <= 0) { Mg[k] = -1; d[o + 3] = 0; continue; }
    const m = fieldM(sec, x, y, F); Mg[k] = cov < 1 ? -1 : m; machRGB(m, _rgb);
    const ex = Math.min(i, W - 1 - i) / (W * 0.1), ey = Math.min(j, H - 1 - j) / (H * 0.12), edge = smooth(Math.min(ex, 1), 0, 1) * smooth(Math.min(ey, 1), 0, 1);
    d[o] = _rgb[0] * 255; d[o + 1] = _rgb[1] * 255; d[o + 2] = _rgb[2] * 255; d[o + 3] = 255 * edge * cov;
  }
  // Schalllinie (M = 1) gestrichelt dunkel
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i, m = Mg[k]; if (m < 0) continue;
    const r = Mg[k + 1], b = Mg[k + W];
    if ((r >= 0 && (m - 1) * (r - 1) < 0) || (b >= 0 && (m - 1) * (b - 1) < 0)) { if (((i + j) >> 2) % 2) continue; const o = k * 4; d[o] = 30; d[o + 1] = 25; d[o + 2] = 20; d[o + 3] = 255; }
  }
  g.putImageData(img, 0, 0);
  fldTex.t.needsUpdate = true;
}
// Farben auf dem Flügelstück
function paintWingSec() {
  const col = wingGeo.attributes.color, row = NXW + 1, half = (NZW + 1) * row;
  for (const up of [1, 0]) { const side = up ? SECN.U : SECN.Lo;
    for (let i = 0; i <= NXW; i++) { const m = SECN.M >= 1 ? fieldSup(SECN, FXW[i], (up ? FOILS[S.foil].up : FOILS[S.foil].lo)(FXW[i]), FOILS[S.foil]) : mlAt(side, FXW[i]); machRGB(m, _rgb);
      for (let k = 0; k <= NZW; k++) { const o = ((up ? 0 : half) + k * row + i) * 3; col.array[o] = 0.25 + 0.75 * _rgb[0]; col.array[o + 1] = 0.25 + 0.75 * _rgb[1]; col.array[o + 2] = 0.25 + 0.75 * _rgb[2]; } } }
  col.needsUpdate = true;
}

/* ---------- Stösse als Flächen über die Spannweite ---------- */
const shockMat = new T.ShaderMaterial({ uniforms: { uT: { value: 0 }, uA: { value: 0.75 } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uT; uniform float uA; varying vec2 vU; void main(){ float sh = 0.75 + 0.25 * sin(vU.y * 40.0 - uT * 6.0 + vU.x * 9.0); float a = uA * (1.0 - smoothstep(0.75, 1.0, vU.y)) * sh; gl_FragColor = vec4(mix(vec3(0.85, 0.08, 0.18), vec3(1.0, 0.75, 0.75), 0.25 * sh), a); }' });
const SHOCKS = [0, 1, 2, 3].map(() => { const m = mesh(new T.BufferGeometry(), shockMat, SECR); m.renderOrder = 5; return m; });
// Fläche aus einer Kurve im Schnitt (Punkte x, y in Anteilen der Sehne), über die ganze Spannweite gezogen
function sheetGeo(m, pts) {
  const pos = [], uv = [], idx = [], n = pts.length;
  for (let k = 0; k <= 1; k++) for (let i = 0; i < n; i++) { pos.push(X_(pts[i][0]), pts[i][1] * CH, k ? SPAN / 2 : -SPAN / 2); uv.push(k, i / (n - 1)); }
  for (let i = 0; i < n - 1; i++) idx.push(i, i + 1, n + i, i + 1, n + i + 1, n + i);
  m.geometry.dispose(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); m.geometry = g;
}
// Höhe des senkrechten Stosses: wo die Machzahl vor dem Stoss auf 1 abgefallen ist
const shockH = (side, M) => side.M1 > 1 ? decayL(side.M1) * Math.log(Math.max(1.0001, (side.M1 - M) / Math.max(0.005, 1 - M))) : 0;
const SHK3 = { up: null, lo: null };
const shockLine = tubes(6), shockGlow = tubes(16); SECR.add(shockGlow, shockLine); shockLine.renderOrder = 8; shockGlow.renderOrder = 7;
let SL = [];
function placeShocks() {
  const sec = SECN, F = FOILS[S.foil], sh = SHOCKS;
  sh.forEach(m => { m.visible = false; }); SL = [];
  placeShocks2(sec, F, sh);
  const P = SL.map(pts => pts.map(q => V(X_(q[0]), q[1] * CH, ZF + 0.05)));
  tubeGeo(P.map(p => ({ p, c: '#c8102e', a: 0.95 })), shockLine.geometry);
  tubeGeo(P.map(p => ({ p, c: '#ff5a6e', a: 0.28 })), shockGlow.geometry);
  shockLine.visible = shockGlow.visible = P.length > 0;
}
function placeShocks2(sec, F, sh) {
  if (sec.M < 1) {
    [[sec.U, 1], [sec.Lo, -1]].forEach(([side, sd], k) => {
      if (side.xs === null || side.M1 <= 1.005) { SHK3[k ? 'lo' : 'up'] = null; return; }
      const x = Math.min(0.995, side.xs), y0 = (sd > 0 ? F.up(x) : F.lo(x)), h = Math.min(0.9, shockH(side, sec.M)), pts = [];
      // leicht nach vorne geneigt und gebogen wie auf Schlierenbildern
      for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([x - 0.04 * u * u, y0 + sd * h * u]); }
      sheetGeo(sh[k], pts); sh[k].visible = true; SHK3[k ? 'lo' : 'up'] = { x, y: y0 + sd * h * 0.55 }; SL.push(pts);
    });
  } else {
    const pts = []; for (let i = 0; i <= 30; i++) { const y = -0.75 + 1.75 * i / 30; pts.push([bowX(sec.M, y), y]); }
    sheetGeo(sh[2], pts); sh[2].visible = true; SL.push(pts);
    const mu = Math.asin(1 / sec.M) * 1.12;
    for (const [k, sd] of [[0, 1], [1, -1]]) { const p = []; for (let i = 0; i <= 10; i++) { const u = i / 10 * 0.75; p.push([1 + u / Math.tan(mu), sd * u]); } sheetGeo(sh[k], p); sh[k].visible = true; SL.push(p); }
    SHK3.up = { x: 1.15, y: 0.4 }; SHK3.lo = null;
  }
}

/* ---------- Luftteilchen ---------- */
const NP = 800, PRT = dots(NP, 3.4); SEC.add(PRT); PRT.renderOrder = 6;
const PST = [...Array(NP)].map(() => ({ x: Math.random() * 2.6 - 0.7, y0: (Math.random() - 0.4) * 1.5, z: (Math.random() - 0.5) * SPAN * 0.98, sep: 0 }));
PST.forEach(p => { if (Math.abs(p.y0) < 0.25 && Math.random() < 0.6) p.y0 *= 0.3; });
function streamY(p, F) {
  const up = p.y0 >= 0, x = clamp(p.x, 0, 1), ys = up ? F.up(x) : F.lo(x), o = Math.abs(p.y0) + 0.008;
  const k = Math.exp(-o / 0.45), inside = p.x >= 0 && p.x <= 1 ? 1 : Math.exp(-Math.abs(p.x < 0 ? p.x : p.x - 1) / 0.25);
  return (up ? 1 : -1) * o + ys * k * inside;
}
function stepParticles(dt) {
  if (!SECN) return;
  const F = FOILS[S.foil], pos = PRT.geometry.attributes.position, col = PRT.geometry.attributes.color, sz = PRT.geometry.attributes.aS;
  const ca = Math.cos(-S.aoa * DEG), sa = Math.sin(-S.aoa * DEG), dk = TH.field, base = [0.97, 0.98, 1];
  for (let i = 0; i < NP; i++) {
    const p = PST[i];
    let y = streamY(p, F), m = clamp(fieldM(SECN, p.x, y, F), 0.05, 2);
    const side = p.y0 >= 0 ? SECN.U : SECN.Lo, inSep = side.sep && SECN.M < 1 && p.x > side.xs && p.x < 1.6 && Math.abs(p.y0) < 0.07 + 0.08 * (p.x - side.xs);
    p.x += dt * 0.11 * m * (inSep ? 0.25 : 1);
    if (inSep) { p.sep = Math.min(1, p.sep + dt * 3); y += Math.sin(secPh * 13 + i) * 0.02 * p.sep + 0.03 * p.sep; } else p.sep = Math.max(0, p.sep - dt * 2);
    if (p.x > FLD.x1 - 0.05) { p.x = FLD.x0 + 0.02 + Math.random() * 0.05; p.sep = 0; }
    const X = p.x - 0.5, Y = y;
    pos.array[i * 3] = X_(0.5 + X * ca - Y * sa); pos.array[i * 3 + 1] = (X * sa + Y * ca) * CH; pos.array[i * 3 + 2] = p.z;
    const c = p.sep > 0.3 ? [0.95, 0.25, 0.3] : base; col.array[i * 3] = c[0]; col.array[i * 3 + 1] = c[1]; col.array[i * 3 + 2] = c[2];
    sz.array[i] = S.view === 'section' ? (p.sep > 0.3 ? 1.1 : 0) : Math.abs(p.z) > SPAN / 2 - 0.25 ? 1.0 : 0.75;
  }
  pos.needsUpdate = col.needsUpdate = sz.needsUpdate = true;
}

/* ---------- Stromlinien vor der Stirnseite, mit wandernden Lichtpunkten ---------- */
const STRM = flowTubes(2.2, 0.8); SEC.add(STRM); STRM.renderOrder = 6;
const SY0 = [0.012, 0.04, 0.085, 0.15, 0.24, 0.36, 0.5, 0.66, 0.84, -0.012, -0.04, -0.09, -0.17, -0.28, -0.42, -0.58];
function buildStreams() {
  if (!SECN) return;
  const F = FOILS[S.foil], ca = Math.cos(-S.aoa * DEG), sa = Math.sin(-S.aoa * DEG), L = [];
  for (const y0 of SY0) {
    const side = y0 >= 0 ? SECN.U : SECN.Lo, sd = y0 >= 0 ? 1 : -1, pts = [], q = { x: 0, y0 };
    const sepL = side.sep && SECN.M < 1 && Math.abs(y0) < 0.07;
    for (let x = FLD.x0 + 0.03; x <= FLD.x1 - 0.03; x += 0.012) {
      q.x = x; let y = streamY(q, F);
      if (sepL && x > side.xs) { const u = x - side.xs; y += sd * (0.02 + 0.06 * u) * (1 - Math.abs(y0) / 0.09) + Math.sin(x * 38 + secPh * 9) * 0.012 * smooth(u, 0, 0.2); }
      const X = x - 0.5; pts.push(V(X_(0.5 + X * ca - y * sa), (X * sa + y * ca) * CH, ZF + 0.07));
    }
    let tot = 0; for (let i = 1; i < pts.length; i++) tot += pts[i].distanceTo(pts[i - 1]);
    L.push({ p: pts, c: sepL ? '#ff4d5e' : '#ffffff', a: sepL ? 0.95 : 0.8, dash: tot / 1.6 });
  }
  tubeGeo(L, STRM.geometry);
}

/* ---------- Druckpfeile an der Stirnseite, Druckpunkt ---------- */
const pressT = tubes(2.4); SECR.add(pressT); pressT.renderOrder = 7;
function placePress() {
  const sec = SECN, F = FOILS[S.foil], L = [];
  if (S.press && sec.M < 1) for (const up of [1, 0]) { const side = up ? sec.U : sec.Lo;
    for (let x = 0.04; x < 0.99; x += 0.06) {
      const i = XS_F.findIndex(v => v >= x), cp = side.cp[i] || 0, n = nrm(F, x, up), y = (up ? F.up(x) : F.lo(x)) * CH, X = X_(x);
      const len = clamp(Math.abs(cp), 0, 2.2) * 1.15, suc = cp < 0, a = V(X, y, ZF + 0.06), b = a.clone().add(V(n[0], n[1], 0).multiplyScalar(len));
      if (len < 0.06) continue;
      const tip = suc ? b : a, from = suc ? a : b, dir = tip.clone().sub(from).normalize(), sideV = V(-dir.y, dir.x, 0).multiplyScalar(0.07);
      const c = suc ? '#1d6fe0' : '#e8590c';
      L.push({ p: [from, tip], c, a: 0.95 }, { p: [tip.clone().addScaledVector(dir, -0.16).add(sideV), tip, tip.clone().addScaledVector(dir, -0.16).sub(sideV)], c, a: 0.95 });
    } }
  tubeGeo(L, pressT.geometry); pressT.visible = L.length > 0;
}
function nrm(F, x, up) { const e = 0.004, f = up ? F.up : F.lo, dy = (f(Math.min(1, x + e)) - f(Math.max(0, x - e))) / (2 * e); const n = up ? [-dy, 1] : [dy, -1], l = Math.hypot(...n); return [n[0] / l, n[1] / l]; }
const cpA = arrow(C.green, 0.09); SECR.add(cpA);
const VGS = group(SECR);
{ const g = new T.BoxGeometry(0.02, 0.07, 0.16); for (let k = 0; k < 14; k++) { const z = -SPAN / 2 + 0.25 + k * (SPAN - 0.5) / 13; const m = mesh(g, M.metal, VGS); m.position.set(0, 0, z); m.rotation.y = (k % 2 ? 1 : -1) * 0.3; } }
function placeVG() { const F = FOILS[S.foil], x = 0.4; VGS.position.set(X_(x), F.up(x) * CH + 0.03, 0); VGS.visible = S.vg; }

/* ---------- Rechnen und Zeichnen ---------- */
function secCompute() {
  const s = section(S.sM, S.aoa, S.foil);
  if (S.vg && s.U.sep && s.U.M1 < SEP_M1 + 0.3) { s.U.sep = false; s.sep = s.Lo.sep; s.buffet = s.sep; }
  SECN = s; return s;
}
function secRebuild() {
  secCompute(); buildWing(); SECR.rotation.z = -S.aoa * DEG;
  SECR.position.set(0, 0, 0);
  paintField(); paintWingSec(); placeShocks(); placePress(); placeVG(); buildStreams();
  const F = FOILS[S.foil], xc = SECN.xcp;
  cpA.set(V(X_(xc), F.up(xc) * CH + 0.05, ZF + 0.12), V(0, 1, 0), 1.2 + 2.4 * Math.max(0, SECN.CL)); cpA.visible = S.press;
  paintWing(SECN);
}
let fldT = 0;
function secPlace(dt) {
  secPh += dt;
  shockMat.uniforms.uT.value = secPh;
  if (S.flow) stepParticles(dt); PRT.visible = S.flow; STRM.visible = S.flow; STRM.material.uniforms.uT.value = secPh;
  // Buffet: die abgelöste Strömung schüttelt den Flügel
  const b = SECN && SECN.buffet ? clamp((SECN.M1 - SEP_M1) / 0.25 + 0.35, 0, 1) : 0;
  SEC.position.y = b ? Math.sin(secPh * 47) * 0.035 * b + Math.sin(secPh * 31) * 0.02 * b : 0;
  if ((fldT += dt) > 0.12 && SECN && (b || SECN.U.sep)) { fldT = 0; if (b) paintField(); buildStreams(); }
}
// Beschriftungen
const SECO = V(0, 0, 0);
const toW = (x, y, z) => { const v = V(X_(x), y * CH, z === undefined ? ZF : z); return SECR.localToWorld(v); };
label('Supersonic region', 'local Mach above 1', '#f2a516', () => SECN && SECN.U.xs !== null ? toW((SECN.U.xa + SECN.U.xs) / 2, FOILS[S.foil].up((SECN.U.xa + SECN.U.xs) / 2) + 0.05) : SECO, () => S.mode === 'shock' && S.view !== 'aircraft' && SECN && SECN.M < 1 && SECN.U.M1 > 1.04, 2);
label('Shock wave', '', '#d6246e', () => SHK3.up ? toW(SHK3.up.x, SHK3.up.y + 0.12) : SECO, () => S.mode === 'shock' && S.view !== 'aircraft' && !!SHK3.up && SECN.U.M1 > 1.04, 1);
const lblShock = LB[LB.length - 1];
label('Lower shock', '', '#d6246e', () => SHK3.lo ? toW(SHK3.lo.x, SHK3.lo.y - 0.1) : SECO, () => S.mode === 'shock' && S.view !== 'aircraft' && !!SHK3.lo && SECN.Lo.M1 > 1.04, 3);
label('Separated flow', 'buffet', '#e0364b', () => SECN && SECN.U.sep ? toW(Math.min(0.97, SECN.U.xs + 0.2), FOILS[S.foil].up(Math.min(1, SECN.U.xs + 0.2)) + 0.03) : SECO, () => S.mode === 'shock' && S.view !== 'aircraft' && SECN && SECN.U.sep && SECN.M < 1, 2);
label('Bow wave', 'ahead of the leading edge', '#d6246e', () => SECN ? toW(bowX(SECN.M, 0.55), 0.55) : SECO, () => S.mode === 'shock' && S.view !== 'aircraft' && SECN && SECN.M >= 1, 1);
const lblCp = label('Centre of pressure', '', C.green, () => SECN ? toW(SECN.xcp, FOILS[S.foil].up(SECN.xcp) + 0.25 + 0.4 * Math.max(0, SECN.CL), ZF + 0.12) : SECO, () => S.mode === 'shock' && S.view !== 'aircraft' && S.press, 4);
label('Vortex generators', '', '#8796ab', () => toW(0.4, FOILS[S.foil].up(0.4) + 0.02, 0), () => S.mode === 'shock' && S.view !== 'aircraft' && S.vg, 5);
