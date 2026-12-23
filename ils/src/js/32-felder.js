// Was man sonst nicht sieht: die Felder von Localizer und Gleitweg als Flächen, die Keulen als Körper, Wellen nahe der Antennen,
// angezeigte Kurslinie mit ihren Biegungen, falsche Gleitwege, Reichweiten, Schutzbereiche und der Umweg über die Seitenflosse.
// Alle Farben kommen aus dem Rechenkern: Feldstärke und Tonunterschied je Winkel stehen in zwei Tabellen (Texturen).
const PN = 4096, mkT = () => { const t = new T.DataTexture(new Uint8Array(PN * 4), PN, 1, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; return t; };
const LTX = mkT(), GTX = mkT();                              // Localizer: −180…180°, Gleitweg: 0…20°; R = Stärke, G = Tonunterschied
let patK = '';
function bakePat() {
  const k = [S.n, S.clr, S.back, S.h1, S.snow].join(); if (k === patK) return; patK = k; const E = env(), L = LTX.image.data, G = GTX.image.data;
  for (let i = 0; i < PN; i++) {
    const az = -180 + 360 * (i + 0.5) / PN, d = locDir(E, az), A1 = Math.abs(d.C), A2 = Math.abs(d.Cc), w = Math.pow(A1, 6) / (Math.pow(A1, 6) + Math.pow(A2, 6) + 1e-30), dd = clamp(w * (Math.abs(d.C) > 1e-6 ? d.S / d.C : 0) + (1 - w) * (A2 ? d.Sc / d.Cc : 0), -0.4, 0.4);
    L[i * 4] = 255 * Math.sqrt(clamp(Math.max(A1, A2), 0, 1)); L[i * 4 + 1] = clamp(127.5 + dd / 0.4 * 127.5, 0, 255); L[i * 4 + 3] = 255;
    const el = 20 * (i + 0.5) / PN, g = gsDir(E, el), D = Math.abs(g.C) > 1e-3 ? clamp(g.S / g.C, -0.5, 0.5) : 0; G[i * 4] = 255 * clamp(Math.abs(g.C), 0, 1); G[i * 4 + 1] = clamp(127.5 - D / 0.5 * 127.5, 0, 255); G[i * 4 + 3] = 255;
  }
  LTX.needsUpdate = GTX.needsUpdate = true; buildLobes(); dirty = true;
}
const FU = { uT: { value: 0 }, uDark: { value: 0 } }; themeHooks.push(d => { FU.uDark.value = d ? 1 : 0; });
const FVS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const FHEAD = 'uniform float uT; uniform float uDark; varying vec3 vW;\nconst vec3 c90 = vec3(0.98, 0.60, 0.05), c150 = vec3(0.16, 0.45, 0.98);\nfloat lnw(float d, float w){ return 1.0 - smoothstep(w * 0.6, w * 1.6, abs(d)); }\n';
const fMat = (u, fs) => new T.ShaderMaterial({ uniforms: Object.assign({}, FU, u), vertexShader: FVS, fragmentShader: FHEAD + fs, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } });

/* ---------- Feld des Localizers: Fläche, die ab der Antenne mit 1.1° steigt ---------- */
const LTILT = Math.tan(1.1 * DEG), LFLD = new T.Mesh((() => {
  const na = 144, nr = 40, p = [], ix = []; for (let j = 0; j <= nr; j++) { const r = 0.02 * Math.pow(2400, j / nr); for (let i = 0; i <= na; i++) { const a = -Math.PI + TAU * i / na; p.push(LOC.x + Math.cos(a) * r, THR_EL + 0.003 + r * LTILT, -Math.sin(a) * r); } }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const o = j * (na + 1) + i; ix.push(o, o + 1, o + na + 1, o + 1, o + na + 2, o + na + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g;
})(), fMat({ tP: { value: LTX }, uA: { value: 1 }, uSec: { value: SECT * DEG }, uMax: { value: 26 }, uCov: { value: 0 } }, `uniform sampler2D tP; uniform float uA; uniform float uSec; uniform float uMax; uniform float uCov;
void main(){
  vec2 p = vec2(vW.x - (${LOC.x.toFixed(4)}), -vW.z); float r = length(p), th = atan(p.y, p.x), a = abs(th) * 57.29578; vec4 q = texture2D(tP, vec2(th / 6.2831853 + 0.5, 0.5));
  float I = q.r * q.r, D = (q.g - 0.5) * 0.8; vec3 col = mix(vec3(1.0), D > 0.0 ? c150 : c90, smoothstep(0.0, 0.13, abs(D)));
  float pu = pow(0.5 + 0.5 * cos(6.28318 * (r / 0.9 - uT * 0.5)), 6.0), al = pow(I, 0.42) * (0.42 + 0.42 * pu * smoothstep(1.2, 0.2, fwidth(r / 0.9))) * smoothstep(0.03, 0.12, I);
  float lim = uCov > 0.5 ? (a < 10.0 ? 46.3 : a < 35.0 ? 31.5 : 0.0) : uMax; al *= smoothstep(lim, lim * (uCov > 0.5 ? 0.995 : 0.72), r) * smoothstep(0.02, 0.12, r);
  float mid = lnw(r * sin(th), fwidth(r * sin(th)) * 1.1) * step(0.0, p.x), e = min(abs(r * sin(th - uSec)), abs(r * sin(th + uSec))), ed = lnw(e, fwidth(e)) * step(0.0, p.x) * step(0.45, fract(r / 0.5));
  al = max(al, max(mid * 0.95, ed * 0.8) * smoothstep(lim, lim * 0.8, r)); col = mix(col, vec3(1.0), max(mid, ed));
  gl_FragColor = vec4(col, al * uA * mix(0.8, 0.95, uDark));
}`)); LFLD.renderOrder = 3; LFLD.frustumCulled = false; LFLD.raycast = () => {}; scene.add(LFLD);

/* ---------- Feld des Gleitwegs: senkrechte Fläche über der verlängerten Pistenachse ---------- */
const GFLD = new T.Mesh((() => { const X = 19, H = X * Math.tan(18 * DEG), p = [GS.x, THR_EL, 0, GS.x + X, THR_EL, 0, GS.x + X, THR_EL + H, 0], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g; })(), fMat({ tP: { value: GTX }, uA: { value: 1 }, uTh: { value: GPA }, uCov: { value: 0 } }, `uniform sampler2D tP; uniform float uA; uniform float uTh; uniform float uCov;
void main(){
  float dx = vW.x - (${GS.x.toFixed(4)}), d = length(vec2(dx, ${GS.z})), y = vW.y - ${THR_EL.toFixed(6)}, el = atan(y, d) * 57.29578, r = length(vec2(d, y)); vec4 q = texture2D(tP, vec2(el / 20.0, 0.5));
  float I = q.r * q.r, D = (q.g - 0.5); vec3 col = mix(vec3(1.0), D > 0.0 ? c150 : c90, smoothstep(0.0, 0.16, abs(D)));
  float lim = uCov > 0.5 ? 18.5 : 18.0, pu = pow(0.5 + 0.5 * cos(6.28318 * (r / 0.8 - uT * 0.5)), 6.0), al = I * (0.42 + 0.42 * pu * smoothstep(1.2, 0.2, fwidth(r / 0.8))) * smoothstep(lim, lim * 0.75, r) * smoothstep(18.0, 16.0, el);
  if (uCov > 0.5) al *= step(0.45 * uTh, el) * step(el, 1.75 * uTh) * 1.25;
  al *= smoothstep(0.04, 0.25, abs(normalize(vW - cameraPosition).z));
  gl_FragColor = vec4(col, al * uA * mix(0.85, 1.0, uDark));
}`)); GFLD.renderOrder = 3.2; GFLD.frustumCulled = false; GFLD.raycast = () => {}; scene.add(GFLD);

/* ---------- Keulen als Körper: Abstand von der Antenne = Stärke in dieser Richtung ---------- */
const lobMat = c => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uO: { value: 0.4 } }, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute vec2 aG; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ vG = aG; vec4 w = modelMatrix * vec4(position, 1.0); vN = normal; vE = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; uniform float uO; varying vec2 vG; varying vec3 vN; varying vec3 vE; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vE))); vec2 g = abs(fract(vG) - 0.5), w = fwidth(vG); float ln = max(smoothstep(0.5 - w.x * 1.4, 0.5, g.x) * smoothstep(0.6, 0.2, w.x), smoothstep(0.5 - w.y * 1.4, 0.5, g.y) * smoothstep(0.6, 0.2, w.y)); gl_FragColor = vec4(mix(uC, vec3(1.0), 0.25 * f + 0.25 * ln), uO * (0.5 + 0.9 * f * f) + 0.28 * ln); }' });
const LOB = { l90: lobMat('#f59e0b'), l150: lobMat('#3b82f6'), csb: lobMat('#e8eef6'), sbp: lobMat('#22c55e'), sbm: lobMat('#a855f7') };
const LOBM = {}; for (const [k, m] of [['l90', 'l90'], ['l150', 'l150'], ['lc', 'csb'], ['lp', 'sbp'], ['lm', 'sbm'], ['g90', 'l90'], ['g150', 'l150'], ['gc', 'csb'], ['gp', 'sbp'], ['gm', 'sbm']]) { const q = LOBM[k] = new T.Mesh(new T.BufferGeometry(), LOB[m]); q.visible = false; q.frustumCulled = false; q.raycast = () => {}; q.renderOrder = 4 + Object.keys(LOBM).length * 0.01; scene.add(q); }
const LOB_L = 7, LOB_G = 3.4;
// Gitter az × el; f(az, el) liefert den Abstand in km
function lobe(m, O, AZ, EL, f, ga, ge) {
  const p = [], g = [], ix = [], na = AZ.length; for (const e of EL) for (const a of AZ) { const r = f(a, e), c = Math.cos(e * DEG) * r; p.push(O.x + Math.cos(a * DEG) * c, THR_EL + 0.004 + Math.sin(e * DEG) * r, O.z - Math.sin(a * DEG) * c); g.push(a / ga, e / ge); }
  for (let j = 0; j < EL.length - 1; j++) for (let i = 0; i < na - 1; i++) { const o = j * na + i; ix.push(o, o + 1, o + na, o + 1, o + na + 1, o + na); }
  const G = m.geometry; G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('aG', new T.Float32BufferAttribute(g, 2)); G.setIndex(ix); G.computeVertexNormals();
}
const lin = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
function buildLobes() {
  const E = env(), AZ = [...lin(-60, -9, 34), ...lin(-8.8, 8.8, 88), ...lin(9, 60, 34)], EL = lin(0, 9, 12), ve = e => Math.pow(Math.max(0, Math.sin(Math.PI * clamp(e / 9, 0, 1))), 0.55), L = LOB_L;
  // Ton 90 Hz und 150 Hz: Träger-Seitenbänder zusammen mit dem Anteil der SBO, der sie auf einer Seite verstärkt und auf der anderen schwächt
  const sum = (a, s) => { const d = locDir(E, a), A = d.C * 0.2 + s * d.S / 2, B = d.Cc * 0.2 + s * d.Sc / 2; return Math.max(Math.abs(A), Math.abs(B)) / 0.26 * L; };
  lobe(LOBM.l90, LOC, AZ, EL, (a, e) => ve(e) * sum(a, -1), 2, 1.5); lobe(LOBM.l150, LOC, AZ, EL, (a, e) => ve(e) * sum(a, 1), 2, 1.5);
  lobe(LOBM.lc, LOC, AZ, EL, (a, e) => ve(e) * Math.abs(locDir(E, a).C) * L * 0.75, 2, 1.5); const sb = (a, s) => Math.max(0, s * locDir(E, a).S) / 0.105 * L * 0.6; lobe(LOBM.lp, LOC, AZ, EL, (a, e) => ve(e) * sb(a, 1), 2, 1.5); lobe(LOBM.lm, LOC, AZ, EL, (a, e) => ve(e) * sb(a, -1), 2, 1.5);
  const A2 = lin(-9, 9, 14), E2 = lin(0, 16, 160), va = a => Math.pow(Math.cos(a / 9 * Math.PI / 2), 0.4), g = e => gsDir(E, Math.max(0.001, e)), GL = LOB_G;
  const gt = (e, s) => { const d = g(e); return Math.abs(d.C * 0.4 + s * d.S / 2) / 0.45 * GL; };
  lobe(LOBM.g90, GS, A2, E2, (a, e) => va(a) * gt(e, 1), 3, 1); lobe(LOBM.g150, GS, A2, E2, (a, e) => va(a) * gt(e, -1), 3, 1);
  lobe(LOBM.gc, GS, A2, E2, (a, e) => va(a) * Math.abs(g(e).C) * GL * 0.9, 3, 1); const gs = (e, s) => Math.max(0, s * g(e).S) / GK * GL * 0.75; lobe(LOBM.gp, GS, A2, E2, (a, e) => va(a) * gs(e, 1), 3, 1); lobe(LOBM.gm, GS, A2, E2, (a, e) => va(a) * gs(e, -1), 3, 1);
}

/* ---------- Wellen nahe der Antennen: Summe aller Antennen, Punkt für Punkt ---------- */
const nearL = new T.Mesh(new T.PlaneGeometry(0.36, 0.42).rotateX(-Math.PI / 2).translate(LOC.x + 0.181, THR_EL + 0.0042, 0), fMat({ uN: { value: 20 }, uSbo: { value: 0 } }, `uniform float uN; uniform float uSbo;
void main(){
  vec2 p = vec2(vW.x - (${LOC.x.toFixed(4)}), -vW.z) * 1000.0; if (p.x < 0.6) discard; float re = 0.0, im = 0.0, w0 = 0.0, r = length(p);
  for (int i = 0; i < 20; i++) { if (float(i) >= uN) break; float x = (float(i) - (uN - 1.0) * 0.5) * ${LOC_D.toFixed(1)}, a = cos(3.14159 * x / (${LOC_D.toFixed(1)} * (uN + 1.0))); float b = uSbo > 0.5 ? a * x * 2.6 / (${LOC_D.toFixed(1)} * uN) : a; vec2 q = p - vec2(0.0, x); float ri = length(q) + 0.01, g = b * pow(max(q.x / ri, 0.0), 1.5) / sqrt(ri); re += g * cos(${LOC.k.toFixed(5)} * ri); im += g * sin(${LOC.k.toFixed(5)} * ri); w0 += a; }
  float amp = min(length(vec2(re, im)) * sqrt(max(r, 20.0)) / w0 * 1.5, 1.3), ph = atan(im, re) - uT * 5.0, aa = smoothstep(1.4, 3.0, fwidth(${LOC.k.toFixed(5)} * r)), cr = mix(pow(0.5 + 0.5 * cos(ph), 2.5), 0.45, aa);
  vec3 col = uSbo > 0.5 ? mix(vec3(0.13, 0.77, 0.37), vec3(0.72, 0.36, 1.0), step(p.y, 0.0)) : mix(vec3(0.25, 0.66, 1.0), vec3(1.0), 0.55 * cr);
  gl_FragColor = vec4(col, min(1.0, amp * (0.22 + 1.1 * cr)) * smoothstep(350.0, 230.0, r) * 0.95);
}`)); nearL.renderOrder = 3.4; nearL.raycast = () => {}; scene.add(nearL);
// Gleitweg: senkrechter Schnitt durch den Mast. Über dem Boden Antenne plus Spiegelbild, darunter blass die Welle des Spiegelbilds
const nearG = new T.Mesh(new T.PlaneGeometry(0.15, 0.045).translate(GS.x + 0.0755, THR_EL + 0.0085, GS.z), fMat({ uH: { value: GH1 }, uS: { value: 0 }, uSbo: { value: 0 }, uUn: { value: 1 } }, `uniform float uH; uniform float uS; uniform float uSbo;
void main(){
  float dx = (vW.x - (${GS.x.toFixed(4)})) * 1000.0 - 1.0, y = (vW.y - ${THR_EL.toFixed(6)}) * 1000.0 - uS; if (dx < 0.3) discard; float h = uH * (1.0 + uSbo) - uS, k = ${GS.k.toFixed(5)};
  float r1 = length(vec2(dx, y - h)), r2 = length(vec2(dx, y + h)); vec3 col; float a;
  if (y > 0.0) { float s = sin(k * (r2 - r1) * 0.5), ph = k * (r1 + r2) * 0.5 - uT * 6.0, aa = smoothstep(0.9, 2.2, fwidth(ph)), cr = mix(pow(0.5 + 0.5 * sin(ph) * sign(s), 2.5), 0.4, aa); a = abs(s) * (0.25 + 0.75 * cr);
    col = uSbo > 0.5 ? mix(vec3(0.66, 0.33, 0.97), vec3(0.13, 0.77, 0.37), step(0.0, s)) : mix(vec3(0.35, 0.75, 1.0), vec3(1.0), 0.4 * cr); }
  else { float ph = k * r2 - uT * 6.0, aa = smoothstep(0.9, 2.2, fwidth(ph)); float w = mix(pow(0.5 + 0.5 * sin(ph), 3.0), 0.31, aa); a = 0.86 * smoothstep(-13.8, -13.4, y); col = mix(mix(vec3(0.27, 0.21, 0.15), vec3(0.17, 0.13, 0.10), clamp(-y / 13.0, 0.0, 1.0)), vec3(1.0, 0.66, 0.4), 0.75 * w * smoothstep(-13.0, -3.0, y)); }
  float el = atan(y, dx), t3 = 0.0523599, l3 = lnw((el - t3) * dx, fwidth((el - t3) * dx) * 1.3) * step(0.0, y);
  a = max(a, l3); col = mix(col, vec3(1.0), l3); gl_FragColor = vec4(col, a * smoothstep(150.0, 105.0, dx) * smoothstep(31.0, 25.0, y) * 0.92);
}`)); nearG.material.depthTest = false; nearG.renderOrder = 11; nearG.raycast = () => {}; scene.add(nearG);

/* ---------- Linien: angezeigte Kurslinie, falsche Gleitwege, Reichweite, Umweg ---------- */
const PATHM = tubes(3.4), FALSM = tubes(1.8), COVM = tubes(2.4, { depthTest: false }), RAYM = tubes(2.2, { depthTest: false }), BENDX = 10;
[[PATHM, 6], [FALSM, 5.5], [COVM, 5], [RAYM, 9]].forEach(([m, o]) => { m.renderOrder = o; scene.add(m); });
let pathK = '', falsK = '', covK = '';
function drawLines() {
  const E = S.ac.E, o = E.ob, cab = inCab(S.view), k = [patK, o ? [o.id, o.x.toFixed(4), o.z.toFixed(4), o.y.toFixed(3)] : 0, E.shift, E.locOn].join();
  PATHM.visible = S.path && !cab && E.locOn && S.view !== 'gsv' && S.view !== 'locv';
  if (k !== pathK) { pathK = k; const p = [], th = Math.tan(gsAngle(E) * DEG), n = o ? 150 : 90; for (let i = 0; i <= n; i++) { const km = -0.28 + 9.8 * Math.pow(i / n, 1.3), x = THR27.x + km, d = Math.hypot(x - GS.x, GS.z), z = (o || E.shift) && E.locOn ? clamp(-courseOff(E, km), -0.2, 0.2) * BENDX * sstep(-0.3, 0.6, km + 0.3) : 0; p.push(V(x, THR_EL + d * th, z)); } tubeGeo([{ p, c: o || E.shift ? '#ff4d6d' : '#ffffff', a: 1, a1: 0.35 }], PATHM.geometry); }
  FALSM.visible = (S.fld === 'gs' || S.fld === 'both' || S.lob[0] === 'g') && !cab && S.view !== 'gsv' && S.view !== 'locv' && S.cov !== 'gs'; const fk = patK; if (fk !== falsK) { falsK = fk; const s3 = Math.sin(gsAngle(E) * DEG), L = []; for (const m of [3, 5]) { const a = Math.asin(m * s3), R = m === 3 ? 7.5 : 5.5; L.push({ p: lin(0.1, R, 60).map(r => V(GS.x + r, THR_EL + r * Math.tan(a), 0)), c: '#ff3b5c', dash: m === 3 ? 60 : 44 }); } tubeGeo(L, FALSM.geometry); }
  COVM.visible = S.cov !== 'none' && !cab; if (S.cov !== covK) { covK = S.cov; const L = [], y = r => THR_EL + 0.02 + r * LTILT, P = (a, r) => V(LOC.x + Math.cos(a * DEG) * r, y(r), -Math.sin(a * DEG) * r), arc = (a, b, r) => lin(a, b, 40).map(q => P(q, r));
    if (S.cov === 'loc') { const a = 46.3, b = 31.5; L.push({ p: [P(-35, 0.1), ...arc(-35, -10, b), ...arc(-10, 10, a), ...arc(10, 35, b), P(35, 0.1)], c: '#ffffff' }, { p: seg(P(-10, 0.1), P(-10, b)), c: '#ffffff', dash: 40 }, { p: seg(P(10, 0.1), P(10, b)), c: '#ffffff', dash: 40 }); }
    if (S.cov === 'gs') { const r = 18.5, q = (a, e) => V(GS.x + Math.cos(a * DEG) * r, THR_EL + r * Math.tan(e * DEG), GS.z - Math.sin(a * DEG) * r), o0 = V(GS.x, THR_EL, GS.z), e0 = 0.45 * GPA, e1 = 1.75 * GPA; for (const e of [e0, e1]) L.push({ p: [o0, ...lin(-8, 8, 16).map(a => q(a, e)), o0], c: '#ffffff' }); for (const a of [-8, 8]) L.push({ p: [q(a, e0), q(a, e1)], c: '#ffffff' }); L.push({ p: seg(o0, q(0, GPA), 60), c: '#ffffff', dash: 60 }); }
    tubeGeo(L, COVM.geometry); }
  const ray = !!o && !cab && S.ac.nm > -1.2 && E.locOn; RAYM.visible = ray; if (ray) { const A = S.at === 'gs' ? V(GS.x, THR_EL + 0.0086, GS.z) : V(LOC.x, THR_EL + 0.003, 0), pl = OBJ[o.id].pl[1], d = dirT(o.trk), t = V(o.x - d.x * pl[3] / 1000, FLOOR + o.y + pl[2] / 1000, o.z - d.z * pl[3] / 1000), q = OWN.position; tubeGeo([{ p: [A, q.clone()], c: '#ffffff', a: 0.6, dash: 60 }, { p: [A, t], c: '#ff4d6d' }, { p: [t, q.clone()], c: '#ff4d6d', a: 0.9 }], RAYM.geometry); RAYM.userData.t = t; }
}

/* ---------- Schutzbereiche am Boden ---------- */
const zoneMat = c => new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(c) }, uB: { value: new T.Vector4() }, uO: { value: 1 } }, transparent: true, depthWrite: false, extensions: { derivatives: true }, vertexShader: FVS, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
  fragmentShader: 'uniform vec3 uC; uniform vec4 uB; uniform float uO; varying vec3 vW; void main(){ vec2 p = vW.xz; float e = min(min(p.x - uB.x, uB.y - p.x), min(p.y - uB.z, uB.w - p.y)), w = max(fwidth(e), 0.00005), st = abs(fract((p.x + p.y) / 0.03) - 0.5) * 2.0, f = fwidth(st); float a = 0.24 + 0.2 * smoothstep(0.5 - f, 0.5 + f, st) * (1.0 - smoothstep(0.3, 1.0, f)); a = max(a, 0.95 * (1.0 - smoothstep(max(0.0012, w * 1.5), max(0.0012, w * 1.5) + w, e))); gl_FragColor = vec4(uC, a * uO); }' });
const ZN = [['loc', '#f59e0b'], ['gs', '#f59e0b'], ['loc', '#e0263c'], ['gs', '#e0263c']].map(([at, c], i) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), zoneMat(c)); m.userData.at = at; m.renderOrder = 2.2 + i * 0.05; m.raycast = () => {}; scene.add(m); return m; });
function showZones() {
  const on = S.area !== 'none' && !inCab(S.view);
  ZN.forEach((m, i) => { const at = m.userData.at, crit = i > 1, cat = crit ? 'I' : S.cat; m.visible = on && (S.area === 'both' || S.area === at) && (crit || (S.cat !== 'I' && S.sens)); const [X, H] = AREA[at][cat], A = at === 'loc' ? LOC : GS, x0 = A.x - 0.03, x1 = A.x + X / 1000, h = H / 1000; m.position.set((x0 + x1) / 2, FLOOR + 0.0006 + i * 0.0001, A.z); m.scale.set(x1 - x0, 1, 2 * h); m.material.uniforms.uB.value.set(x0, x1, A.z - h, A.z + h); });
}
function showFields(now) {
  bakePat(); FU.uT.value = (now / 1000) % 3600; const cab = inCab(S.view), nah = S.view === 'locv' || S.view === 'gsv', E = S.ac.E;
  LFLD.visible = (S.fld === 'loc' || S.fld === 'both') && !cab && !nah && E.locOn; GFLD.visible = (S.fld === 'gs' || S.fld === 'both') && !cab && !nah;
  LFLD.material.uniforms.uCov.value = S.cov === 'loc' ? 1 : 0; GFLD.material.uniforms.uCov.value = S.cov === 'gs' ? 1 : 0; GFLD.material.uniforms.uTh.value = gsAngle(E); LFLD.material.uniforms.uA.value = S.fld === 'both' ? 0.75 : 1;
  const L = { none: [], loc: ['l90', 'l150'], locc: ['lc', 'lp', 'lm'], gs: ['g90', 'g150'], gsc: ['gc', 'gp', 'gm'] }[S.lob]; for (const k in LOBM) LOBM[k].visible = !cab && !nah && L.includes(k);
  nearL.visible = S.view === 'locv' && S.wav !== 'none'; nearL.material.uniforms.uN.value = S.n; nearL.material.uniforms.uSbo.value = S.wav === 'sbo' ? 1 : 0; nearG.visible = S.view === 'gsv' && S.wav !== 'none'; const u = nearG.material.uniforms; u.uH.value = S.h1; u.uS.value = S.snow; u.uSbo.value = S.wav === 'sbo' ? 1 : 0;
}
