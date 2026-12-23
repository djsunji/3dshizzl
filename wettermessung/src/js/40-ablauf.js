// Abläufe: Wolkenfeld, Laserpuls, Pistenlichter im Nebel, Wetterballon mit Sonde und Fallschirm, A321neo als Messstation, Licht je Lage.
/* ---------- Wolkenfeld: Rauschen wie im Shader ---------- */
const N3 = (() => { const im = makeVolumenWolke.noise && makeVolumenWolke.noise.image; if (!im) return (x, y, z) => 0.5 + 0.25 * Math.sin(x * 6.3 + z) * Math.cos(y * 6.3); const D = im.data, N = im.width, w = i => ((i % N) + N) % N;
  return (x, y, z) => { x = x * N - 0.5; y = y * N - 0.5; z = z * N - 0.5; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), u = x - a, v = y - b, q = z - c, g = (i, j, k) => D[(w(c + k) * N + w(b + j)) * N + w(a + i)] / 255, l = k => (g(0, 0, k) * (1 - u) + g(1, 0, k) * u) * (1 - v) + (g(0, 1, k) * (1 - u) + g(1, 1, k) * u) * v; return l(0) * (1 - q) + l(1) * q; }; })();
const THR = {}, thr = (o, k) => { const q = o + '|' + k; if (THR[q] === undefined) THR[q] = WM.threshold(N3, o, k); return THR[q]; };
// Schichten der Lage: [Achtel, Untergrenze ft, Dicke m, Ebene im Shader (0 oder 0.31)]
const STC = { fair: { L: [[3, 4500, 520, 0]], vis: 10000 }, gusty: { L: [[4, 3800, 620, 0]], vis: 10000 }, light: { L: [[1, 6000, 420, 0]], vis: 10000 }, front: { L: [[3, 3500, 700, 0]], vis: 10000 }, after: { L: [[7, 1800, 1100, 0]], vis: 4500, wx: 'RA' } };
const wetNow = () => S.mode === 'st' && S.wx === 'front' && S.t > 890;
function layers() {
  if (S.mode === 'st') return STC[wetNow() ? 'after' : S.wx].L;
  if (S.mode === 'cl') return S.ob === 'fog' ? [] : [[S.ob === 'rain' ? 8 : S.ok, S.base, S.ob === 'rain' ? 1300 : 380 + 60 * S.ok, 0], ...(S.two ? [[6, 9000, 420, 0.31]] : [])].filter(l => l[0] > 0);
  if (S.mode === 'up' || S.mode === 'ac') { const c = WM.ATM[S.sea].cl; return [[c[2], (c[0] - ELEV) * FT, c[1] - c[0], 0]]; }
  return [];
}
const CX = () => CEIL.top.x, CZ = () => CEIL.top.z;
function overCeil(l, t) { const [a, b] = WM.cloudOff(t); return WM.cv(N3, CX() + a, CZ() + b, l[3]) > thr(l[0], l[3]); }
const baseAt = (l, t) => l[1] + 90 * WM.vnoise(t / 70, 21) + (l[0] < 8 ? 60 : 30) * WM.vnoise(t / 17, 22);
// Messung im Moment t: unterste getroffene Schicht in ft, sonst null; im Nebel die Vertikalsicht
function ceilAt(t) { if (S.ob === 'fog' && S.mode === 'cl') return null; for (const l of layers()) if (overCeil(l, t)) return { h: baseAt(l, t), l }; return null; }
// Bedeckung je Schicht aus den letzten 30 min; die obere Schicht sieht der Laser nur durch Lücken: ihr Anteil wird auf die Lücken bezogen und nach unten aufgefüllt
let OKC = { k: '', v: [] };
function measured() {
  const L = layers(), tq = Math.floor(S.t / 30) * 30, k = [S.mode, S.ob, S.wx, wetNow(), S.base, S.ok, S.two, tq].join(); if (OKC.k === k) return OKC.v; const v = [];
  if (L[0]) { const a = WM.oktas(t => overCeil(L[0], t), tq); if (a) v.push([a, L[0][1]]); if (L[1]) { const see = WM.oktas(t => !overCeil(L[0], t) && overCeil(L[1], t), tq), gap = 8 - a; if (see > 0) { const both = clamp(Math.ceil(a + gap * Math.min(1, see / Math.max(1, gap))), 1, 8); v.push([both, L[1][1]]); } } }
  OKC = { k, v }; return v;
}
const ceiling = v => { const c = v.find(q => q[0] >= 5 && q[1] < 20000); return c ? Math.floor(c[1] / 100) * 100 : null; };
const VVFT = 300;                                                                     // Vertikalsicht im Nebel (Lehrwert)

/* ---------- Laser des Wolkenhöhenmessers ---------- */
const BEAM = fatLine(2, '#ff3b30', 2.4, 0.3), PULS = dots(2, 15), FLASH = dots(1, 26); BEAM.visible = PULS.visible = FLASH.visible = false;
let pulse = { u: 0, back: false };
function laser(now) {
  const on = S.mode === 'cl' || (S.mode === 'st' && S.view === 'ceil'); BEAM.visible = PULS.visible = on; FLASH.visible = false; if (!on) return;
  const c = ceilAt(S.t), T0 = CEIL.top, fog = S.mode === 'cl' && S.ob === 'fog', top = fog ? VVFT / FT : c ? c.h / FT : 7600, H = top - T0.y; BEAM.set([[T0.x, T0.y, T0.z], [T0.x, top, T0.z]]); BEAM.material.uniforms.uO.value = 0.55;
  const cyc = 3600, u = (now % cyc) / cyc, up = Math.min(1, u / 0.42), dn = clamp((u - 0.46) / 0.42, 0, 1), y = p => T0.y + H * p; pulse = { u, back: u > 0.46 }; const L = [], K = [];
  if (u < 0.44) { L.push([T0.x, y(up), T0.z]); K.push(rgb('#ff3b30')); } if (u > 0.46 && u < 0.88 && (c || fog)) { L.push([T0.x, y(1 - dn), T0.z]); K.push(rgb('#ffb020')); } PULS.set(L, K);
  if ((c || fog) && u > 0.40 && u < 0.52) { FLASH.visible = true; FLASH.set([[T0.x, top, T0.z]], [rgb('#ffb020')]); }
}

/* ---------- Transmissometer und Streulicht ---------- */
const TBM = fatLine(24, '#ffb020', 4, 0.2), SCA = [fatLine(2, '#ff3b30', 3, 0.3), fatLine(2, '#ffb020', 2.2, 0.3)], SVOL = over(new T.Mesh(new T.SphereGeometry(0.11, 20, 14), ovMat('#ffb020', 0.55, 0.3))); scene.add(SVOL);
function optics() {
  const vs = S.mode === 'vs', st = vs && S.view === 'trans', ss = vs && S.view === 'scat'; TBM.visible = st; SCA[0].visible = SCA[1].visible = SVOL.visible = ss;
  const m = WM.mor(S, SITES.tdz, S.t); if (st) { const P = [], K = []; for (let i = 0; i < 24; i++) { const u = i / 23, f = Math.exp(-WM.sigma(m) * TBASE * u); P.push([SITES.tdz - 24.6 + 49.2 * u, 2.5, TZ]); K.push([0.25 + 0.75 * f, 0.25 + 0.75 * f, 0.35 + 0.65 * f]); } TBM.set(P, K); TBM.material.uniforms.uO.value = 0.95; }
  if (ss) { const g = TRM.tdz.fs, o = g.v, a = g.l.clone().add(g.g.position), b = g.r.clone().add(g.g.position), q = clamp(WM.sigma(m) / 0.03, 0.05, 1); SCA[0].set([a.toArray(), o.clone().addScaledVector(o.clone().sub(a).normalize(), 0.5).toArray()]); SCA[1].set([o.toArray(), b.toArray()]); SCA[0].material.uniforms.uO.value = 0.8; SCA[1].material.uniforms.uO.value = 0.25 + 0.75 * q; SVOL.position.copy(o); SVOL.material.uniforms.uO.value = 0.25 + 0.55 * q; }
}

/* ---------- Pistenlichter: sichtbar nach Allard, bis die Beleuchtungsstärke am Auge unter die Schwelle fällt ---------- */
const RL = (() => {
  const P = [], K = [], I = [], add = (x, z, c, i) => { P.push(x, 0.35, z); K.push(...c); I.push(i); }, w = [1.0, 0.95, 0.82], r = [1.0, 0.18, 0.12], ye = [1.0, 0.80, 0.30];
  for (let x = -HALF; x <= HALF; x += 60) for (const z of [-23.5, 23.5]) add(x, z, HALF - x < 600 ? ye : w, 1); for (let x = -HALF + 15; x < HALF; x += 15) { const a = HALF - x; add(x, 0.5, a < 300 ? r : a < 900 && Math.round(a / 15) % 2 ? r : w, 0.5); }
  for (let z = -22; z <= 22; z += 3) { add(-HALF - 1, z, [0.25, 1, 0.45], 0.7); add(HALF + 1, z, r, 0.4); } for (let k = 1; k <= 30; k++) for (let j = -2; j <= 2; j++) add(-HALF - 30 * k, j * 1.1, w, 1); for (let x = -HALF + 30; x <= -HALF + 900; x += 30) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) add(x, s * (9 + 1.5 * j), w, 0.5);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('cl', new T.Float32BufferAttribute(K, 3)); g.setAttribute('ii', new T.Float32BufferAttribute(I, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { tDp: dtex, uRes: ORES, uHid: { value: 0 }, uFg: VU.uFg, uE: { value: 1e-4 }, uI: { value: 10000 }, uK: { value: 1 }, uPR: { value: renderer.getPixelRatio() } },
    vertexShader: `attribute vec3 cl; attribute float ii; uniform float uE; uniform float uI; uniform float uK; uniform float uPR; varying vec3 vC; varying float vA; ${FOG_SIG}
void main(){ vec3 d = position - cameraPosition; float l = length(d), od = 0.0; for (int i = 0; i < 8; i++) od += sigAt(cameraPosition.x + d.x * (float(i) + 0.5) / 8.0) * l / 8.0; float e = log(max(uI * ii * uK * exp(-od) / (l * l) / uE, 1e-9)) / 2.302585;
  vC = cl; vA = smoothstep(0.0, 0.7, e) * step(0.5, uI); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); gl_PointSize = uPR * clamp(2.2 + 2.6 * e, 0.0, 26.0); if (vA <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: OV_FS + 'varying vec3 vC; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0, c = smoothstep(0.42, 0.18, r), h = pow(max(1.0 - r, 0.0), 2.2) * 0.55; gl_FragColor = vec4(mix(vC, vec3(1.0), c * 0.7), max(c, h) * vA * vis()); }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 15; over(o); scene.add(o); return o;
})();
const RBAR = fatLine(2, '#ffffff', 3, 0), rbar2 = fatLine(2, '#d6246e', 5, 0); RBAR.visible = false;
const eyeMor = () => WM.mor(S, S.pos, S.t), eyeRvr = () => WM.rvr(eyeMor(), S.lum, S.li);

/* ---------- Wetterballon, Radiosonde, Fallschirm ---------- */
const HALLE = (() => { const g = group(LAND, [WM.LAUNCH.x, 0, WM.LAUNCH.z + 10]), w = mStd('#dfe4e6', { roughness: 0.7 }), r = mStd('#5f6d78', { roughness: 0.6, metalness: 0.3 }), i = mStd('#c9ced1', { roughness: 0.9 }); g.rotation.y = Math.PI; for (const m of [w, r, i]) NDIM.push([m, 0.45]); bx(g, 8, 0.08, 10, M.con, 0, 0.04, 0); for (const x of [-4, 4]) bx(g, 0.2, 5, 10, w, x, 2.5, 0); bx(g, 8, 5, 0.2, w, 0, 2.5, -5); bx(g, 8, 0.7, 0.2, w, 0, 4.65, 5); bx(g, 8.6, 0.25, 10.6, r, 0, 5.1, 0); bx(g, 7.4, 0.35, 0.4, r, 0, 4.2, 4.8); for (const x of [-3.75, 3.75]) bx(g, 0.3, 4.4, 0.25, r, x, 2.2, 5); bx(g, 0.02, 4.8, 9.8, i, -3.88, 2.5, 0);
  for (let k = 0; k < 4; k++) { cy(g, 0.12, 1.5, M.red, -3.5, 0.85, -4.4 + k * 0.4); mesh(new T.SphereGeometry(0.12, 14, 8), M.red, g, [-3.5, 1.6, -4.4 + k * 0.4]); } rod(g, [-3.5, 1.7, -4.4], [-3.5, 1.7, -3.2], 0.02, M.brass); bx(g, 1.6, 0.06, 0.7, M.wh, 2.6, 0.9, -4.2); for (const x of [1.9, 3.3]) bx(g, 0.05, 0.9, 0.6, M.gr, x, 0.45, -4.2); bx(g, 0.5, 0.34, 0.04, M.blk, 2.4, 1.2, -4.4);
  cy(g, 0.03, 2.2, M.zn, -3, 6.2, -3.6); lathe([[0, 0.38], [0.2, 0.3], [0.28, 0.1], [0.28, 0], [0, 0]], M.wh, g, [-3, 7.3, -3.6]); cy(g, 0.02, 1.3, M.zn, 2.6, 5.8, -3); for (let k = 0; k < 4; k++) rod(g, [2.6, 6.45, -3], [2.6 + 0.5 * Math.cos(k * 1.57), 6.45, -3 + 0.5 * Math.sin(k * 1.57)], 0.008, M.al); bake(g); shadows(g); return g; })();
const BAL = group(scene), SND = group(BAL), ENV = group(BAL), CHU = group(BAL); let RS = null;
{
  const lat = new T.MeshPhysicalMaterial({ color: lin('#f3efe4'), roughness: 0.34, transparent: true, opacity: 0.93, sheen: 0.4, side: T.FrontSide }); NDIM.push([lat, 0.6]);
  const pts = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + i / 40 * Math.PI, r = 0.5 * Math.cos(a), y = 0.5 * Math.sin(a), k = Math.pow(clamp(-y * 2, 0, 1), 3); pts.push(new T.Vector2(Math.max(0.0001, r * (1 - 0.10 * k) + 0.012 * k), y - 0.09 * k)); } const e = mesh(new T.LatheGeometry(pts, 64), lat, ENV); e.castShadow = true; ENV.userData.e = e;
  const nk = group(BAL); lathe([[0.02, 0], [0.028, 0.02], [0.026, 0.09], [0.05, 0.14]], lat, nk); lathe([[0.03, 0.03], [0.034, 0.035], [0.034, 0.05], [0.03, 0.055]], M.orange, nk); ENV.userData.nk = nk;
  // Fetzen nach dem Platzen
  const sh = group(BAL), sm = new T.MeshStandardMaterial({ color: lin('#efeadd'), side: T.DoubleSide, roughness: 0.5 }); for (let i = 0; i < 26; i++) { const s = new T.Shape(), n = 6, r = 0.25 + rnd() * 0.7; for (let j = 0; j < n; j++) { const a = j / n * TAU, q = r * (0.35 + rnd() * 0.9); s[j ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 0.6, Math.sin(a) * q); } const m = mesh(new T.ShapeGeometry(s), sm, sh); m.userData.d = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); m.userData.w = rnd() * 9; } ENV.userData.sh = sh;
  // Fallschirm: gefaltet als schmaler Kegel, offen als Kappe mit Bahnen
  const gore = (r, h, open) => { const g = new T.SphereGeometry(r, 48, 14, 0, TAU, 0, open ? 1.25 : 0.42), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - 0.07 * Math.pow(Math.abs(Math.cos(a * 4)), 6); p.setXYZ(i, p.getX(i) * k, p.getY(i) * h, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
  const cap = mesh(gore(0.62, 0.8, true), M.orange, CHU); cap.castShadow = true; const fold = lathe([[0.004, 0.42], [0.05, 0.3], [0.09, 0.0], [0.07, -0.02], [0.05, 0.02], [0.004, 0.36]], M.orange, CHU, null, 0, 0, 12); CHU.userData = { cap, fold };
  /* Radiosonde (Grösse einer Vaisala RS41): weisses Gehäuse, Fühlerausleger mit Temperatur- und Feuchtefühler, Antenne */
  const b = group(SND); mesh(rbx(0.063, 0.155, 0.046, 0.010), M.wh, b); bx(b, 0.050, 0.030, 0.0015, M.gr, 0, -0.045, -0.0245); { const t = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#f4f6f7'; g.fillRect(0, 0, w, h); g.fillStyle = '#12395e'; g.font = '800 44px ' + FONT; g.textAlign = 'center'; g.fillText('RADIOSONDE', w / 2, 56, 236); g.fillStyle = '#2b3642'; g.font = '600 26px ' + FONT; g.fillText('Weather instrument', w / 2, 100, 236); g.fillText('Harmless. Finder may', w / 2, 134, 236); g.fillText('keep or recycle it', w / 2, 168, 236); }); mesh(new T.PlaneGeometry(0.054, 0.042), new T.MeshStandardMaterial({ map: t.t, roughness: 0.6 }), b, [0, 0.022, -0.0246], [0, Math.PI, 0]); }
  for (const s of [-1, 1]) bx(b, 0.001, 0.12, 0.030, M.ow, s * 0.0322, 0, 0); mesh(rbx(0.040, 0.012, 0.030, 0.004), M.gr, b, [0, -0.082, 0]);
  const arm = group(SND, [-0.018, 0.078, 0]); arm.rotation.z = 0.86; bx(arm, 0.012, 0.13, 0.0016, M.al, 0, 0.065, 0); bx(arm, 0.004, 0.128, 0.0018, M.brass, 0.002, 0.065, 0); bx(arm, 0.009, 0.022, 0.0026, M.blk, -0.0, 0.112, 0); bx(arm, 0.006, 0.012, 0.0032, mStd('#3f86d6', { roughness: 0.3 }), 0, 0.112, -0.0004); rod(arm, [0, 0.13, 0], [0.012, 0.158, 0], 0.0007, M.al); rod(arm, [0, 0.13, 0], [-0.010, 0.158, 0], 0.0007, M.al); mesh(new T.SphereGeometry(0.0022, 14, 10), M.al, arm, [0.001, 0.160, 0]); rod(arm, [0.012, 0.158, 0], [-0.010, 0.158, 0], 0.0007, M.al);
  rod(SND, [0.012, -0.088, 0], [0.014, -0.245, 0.004], 0.0011, M.blk); mesh(new T.TorusGeometry(0.006, 0.0012, 8, 20), M.al, SND, [0.012, 0.084, 0]); shadows(SND); SND.userData = { tip: V(-0.018 - Math.sin(0.86) * 0.155, 0.078 + Math.cos(0.86) * 0.155, 0), hum: V(-0.018 - Math.sin(0.86) * 0.112, 0.078 + Math.cos(0.86) * 0.112, 0) };
}
const CORD = fatLine(16, '#e9edf2', 1.3, 0.15), TRACK = fatLine(1100, '#ffffff', 5, 0.35), TGND = fatLine(1100, '#0b2350', 3, 0.8), ARR = Array.from({ length: 16 }, () => [fatLine(2, '#1d6fe0', 5, 0.35), fatLine(3, '#1d6fe0', 5, 0.35)]), TDOT = dots(2, 17);
const tcol = t => { const S0 = [[-65, '#5b3fc4'], [-45, '#2563eb'], [-25, '#0ea5e9'], [-5, '#22c3a6'], [8, '#8ac926'], [18, '#ffca3a'], [30, '#f3722c']]; let i = 0; while (i < S0.length - 2 && t > S0[i + 1][0]) i++; const a = new T.Color(S0[i][1]).lerp(new T.Color(S0[i + 1][1]), clamp((t - S0[i][0]) / (S0[i + 1][0] - S0[i][0]), 0, 1)); return [a.r, a.g, a.b]; };
let TK = [];
function buildTrack() {
  const n = 1000, L = [], K = [], G = []; TK = []; for (let i = 0; i <= n; i++) { const s = RS.T * i / n, p = RS.at(s); TK.push(s); L.push([p.x, p.y + 1, p.z]); K.push(tcol(RS.A.T(p.y + ELEV))); G.push([p.x, Math.max(6, hAt(p.x, p.z) + 60), p.z]); } TRACK.set(L, K); TGND.set(G);
  ARR.forEach(([a, b], i) => { const h = 1000 + i * 2100, s = WM.HOLD + h / RS.G.w; a.userData.h = s; if (s > RS.tb) { a.userData.h = 1e9; return; } const p = RS.at(s), [ux, uz] = WM.dirV(RS.A.wd(h + ELEV) + 180), l = RS.A.ws(h + ELEV) * 260, y = p.y, e = [p.x + ux * l, y, p.z + uz * l], q = Math.max(1500, l * 0.18); a.set([[p.x, y, p.z], e]); b.set([[e[0] - ux * q + uz * q * 0.6, y, e[2] - uz * q - ux * q * 0.6], e, [e[0] - ux * q - uz * q * 0.6, y, e[2] - uz * q + ux * q * 0.6]]); });
}
// Geländehöhe über dem Flugplatz an einem Ort der Welt; Erdkrümmung wie im Shader
function hAt(x, z) { const c = Math.cos(ROT), s = Math.sin(ROT), lx = PAY.x + (c * x - s * z) / 1000, lz = PAY.z + (s * x + c * z) / 1000, u = clamp((lx - HG.x0) / HG.d, 0, HG.nx - 1.01), v = clamp((lz - HG.z0) / HG.d, 0, HG.nz - 1.01), i = Math.floor(u), j = Math.floor(v); return (HG.H[j * HG.nx + i] - ELEV) * smooth(Math.hypot(x, z) / 1000, 7.4, 13); }
function balloon(t, now) {
  const on = S.mode === 'up'; BAL.visible = CORD.visible = on; TRACK.visible = TGND.visible = on && S.view === 'path'; TDOT.visible = on && S.view === 'path'; for (const [a, b] of ARR) a.visible = b.visible = on && S.view === 'path' && t >= a.userData.h; if (!on) return;
  const p = RS.at(t), up = t - WM.HOLD, burst = t >= RS.tb, L = burst ? 8 : lerp(1.7, 30, smooth(up, 0, 70)), h = p.y + ELEV, D = burst ? 0 : RS.D(h), low = Math.exp(-p.y / 3000), a = 0.05 * Math.sin(now / 900) * (up > 0 ? 1 : 0.3);
  const y0 = Math.max(p.y, burst ? hAt(p.x, p.z) + 0.1 : 0) + 1.05; SND.position.set(p.x, y0, p.z); SND.rotation.set(0.10 * Math.sin(now / 1300), up > 0 ? now / 5200 : 0.6, 0.06 * Math.sin(now / 1100)); const bx0 = p.x + Math.sin(a) * L, by = y0 + L, bz = p.z + 0.4 * Math.sin(now / 1700) * low;
  ENV.visible = !burst; ENV.userData.nk.visible = !burst; ENV.userData.nk.position.set(bx0, by, bz); ENV.position.set(bx0, by + 0.13 + D * 0.55, bz); ENV.scale.set(D, D * lerp(1.10, 1.0, smooth(D, 1.5, 5)), D); const ts = t - RS.tb, sh = ENV.userData.sh; sh.visible = burst && ts < 60; if (sh.visible) { sh.position.set(bx0, by + 26, bz); for (const m of sh.children) { const k = 4 * (1 - Math.exp(-ts * 1.6)) + ts * 0.10; m.position.copy(m.userData.d).multiplyScalar(k); m.position.y -= ts * 0.5; m.rotation.set(ts * 1.3 + m.userData.w, ts + m.userData.w * 2, 0); } }
  const open = burst ? smooth(ts, 1, 10) : 0, cap = CHU.userData.cap; CHU.position.set(burst ? bx0 : p.x + Math.sin(a) * L * 0.86, burst ? by - 0.5 : y0 + L * 0.86, burst ? bz : lerp(p.z, bz, 0.86)); cap.visible = open > 0.02; cap.scale.set(Math.max(0.1, open), 1, Math.max(0.1, open)); CHU.userData.fold.visible = !cap.visible;
  SND.updateMatrixWorld(true); const s0 = SND.localToWorld(V(0.012, 0.09, 0)), Q = []; const ex = burst ? by - 0.05 : by; for (let i = 0; i < 16; i++) { const u = i / 15; Q.push([lerp(s0.x, bx0, u), lerp(s0.y, ex, u), lerp(s0.z, bz, u)]); } CORD.set(Q);
  if (TRACK.visible) { const k = t / RS.T * 1000; TRACK.upto(k); TGND.upto(k); TDOT.set([[p.x, p.y, p.z], [p.x, hAt(p.x, p.z) + 60, p.z]], [rgb('#d6246e'), rgb('#0b2350')]); }
}

/* ---------- A321neo als Messstation ---------- */
let AC = null, AD = null; const ACG = group(scene), ACT = fatLine(700, '#ffffff', 4, 0.35), ACD = dots(60, 13), VEC = { tas: [fatLine(2, '#1d6fe0', 6, 0.2), fatLine(3, '#1d6fe0', 6, 0.2)], wind: [fatLine(2, '#0ea5b7', 6, 0.2), fatLine(3, '#0ea5b7', 6, 0.2)], gs: [fatLine(2, '#d6246e', 6, 0.2), fatLine(3, '#d6246e', 6, 0.2)] };
function needAC() { if (AC) return; try { const A = window.makeA321(T, renderer, {}); const R = A.ROOT || A.root; ACG.add(R); AC = A; R.traverse(o => { if (o.isSprite) o.visible = false; if (o.isMesh) { o.frustumCulled = true; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.isMeshStandardMaterial) m.envMapIntensity = 0.9; } }); } catch (e) { console.error(e); fail('The aircraft could not be built. Please reload the page.'); } }
function buildAc() { const L = [], K = []; for (let i = 0; i < 690; i += 1) { const p = AD.P[Math.min(i, AD.P.length - 1)]; L.push([p.x - 0, p.y + 4, p.z]); K.push(tcol(p.T)); } ACT.set(L, K); ACD.set(AD.R.map(p => [p.x, p.y + 4, p.z]), AD.R.map(p => tcol(p.T))); }
const arrow = ([a, b], p, q, k) => { const dx = q[0] - p[0], dz = q[2] - p[2], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, h = Math.min(k, l * 0.4); a.set([p, q]); b.set([[q[0] - ux * h + uz * h * 0.55, q[1], q[2] - uz * h - ux * h * 0.55], q, [q[0] - ux * h - uz * h * 0.55, q[1], q[2] - uz * h + ux * h * 0.55]]); };
const VP = { tas: V(0, 0, 0), wind: V(0, 0, 0), gs: V(0, 0, 0) };
function airliner(t) {
  const on = S.mode === 'ac'; ACG.visible = on; ACT.visible = ACD.visible = on && S.view !== 'vec'; const ve = on && S.view === 'vec'; for (const k in VEC) VEC[k].forEach(o => { o.visible = ve; }); if (!on) return; needAC();
  const p = AD.at(t), pt = p.y < 1 ? 0 : clamp(Math.atan2(p.vs, p.gs) + lerp(6, 2.4, smooth(p.y, 0, 9000)) * DEG, 0, 0.3) * smooth(p.y, -2, 40); ACG.position.set(p.x, p.y, p.z); ACG.rotation.set(0, -(p.hd - WM.RWY) * DEG, pt, 'YZX'); if (AC && AC.pose) AC.pose({ gear: 1 - smooth(p.y, 30, 130), conf: 1.0 * (1 - smooth(p.y, 500, 900)), fan: t * 40 });
  ACT.upto(t / 2); const n = AD.R.filter(r => r.t <= t).length; ACD.geometry.setDrawRange(0, n);
  if (ve) { const k = 0.36, y = p.y + 4, [hx, hz] = WM.dirV(p.hd), o = [p.x + hx * 24, y, p.z + hz * 24], a = [o[0] + hx * p.V * k, y, o[2] + hz * p.V * k], [wx, wz] = WM.dirV(p.wd + 180); const b = [a[0] + wx * p.ws / KT * k, y, a[2] + wz * p.ws / KT * k]; arrow(VEC.tas, o, a, 7); arrow(VEC.wind, a, b, 5); arrow(VEC.gs, o, b, 7); VP.tas.set(lerp(o[0], a[0], 0.55), y, lerp(o[2], a[2], 0.55)); VP.wind.set((a[0] + b[0]) / 2, y, (a[2] + b[2]) / 2); VP.gs.set(lerp(o[0], b[0], 0.55), y, lerp(o[2], b[2], 0.55)); }
}

/* ---------- Lage: Licht, Wolken, Nebel ---------- */
let W = WM.windSeries('fair'), wxK = 'fair', lightK = '';
const isNight = () => S.mode === 'vs' && S.lum === 'night', isDusk = () => S.mode === 'vs' && S.lum === 'dusk';
function lightMode() {
  const n = isNight() ? 1 : 0, du = isDusk() ? 0.72 : 0, g = S.mode === 'vs' ? (S.lum === 'bright' ? 0.1 : 0.75) : wetNow() || (S.mode === 'cl' && S.ob !== 'none') ? 0.85 : S.mode === 'cl' && S.ok >= 7 ? 0.6 : 0, k = [n, du, g, S.sea, S.mode].join(); if (k === lightK) return; lightK = k; const f = Math.max(n, du);
  U.uGrey.value = g; U.uNight.value = f; hemiL.intensity = lerp(0.46 + 0.25 * g, 0.20, f); keyL.intensity = lerp(2.5 * (1 - 0.75 * g), 0.22, f); keyL.color.set(f ? 0xaebfff : 0xfff1dc); terrU.uWin.value = (S.mode === 'up' || S.mode === 'ac') && S.sea === 'win' ? 1 : 0;
  for (const d of NDIM) { if (!d[2]) d[2] = d[0].color.clone(); d[0].color.copy(d[2]).multiplyScalar(lerp(1, d[1], f)); } WINL.emissiveIntensity = 1.6 * f; shadeP.material.opacity = 0.5 * (1 - 0.8 * Math.max(g, f)); if (PIPE) PIPE.CU.uExp.value = lerp(0.98, 1.6, f); makeEnv();
}
const FTHIN = { over: 0.45, eye: 1, trans: 1, scat: 1, top: 0.16 };
function weather() {
  const L = layers(), set = (u, l) => { if (!l) { u.w = 0; return; } u.set(l[1] / FT, l[1] / FT + l[2], thr(l[0], l[3]) - 0.05, 1); }; set(VU.uC1.value, L.find(l => l[3] === 0)); set(VU.uC2.value, L.find(l => l[3] > 0)); const [a, b] = WM.cloudOff(S.t); VU.uClO.value.set(a, b);
  VU.uFq.value = 0; if (S.view === 'path') VU.uC1.value.w = VU.uC2.value.w = 0; if (S.mode === 'vs') { const k = FTHIN[S.view] || 1; VU.uFg.value.set(...['tdz', 'mid', 'end'].map(s => WM.sigma(WM.mor(S, SITES[s], S.t)) * k), 90); VU.uFq.value = S.view !== 'over' ? 0 : S.pat === 'patch' ? 0.75 : 0.51; if (S.view === 'over') { const s0 = WM.sigma(S.mor), e = S.pat === 'patch' ? 2.6 : 1; for (let i = 0; i < 17; i++) VU.uFp.value[i] = Math.min(0.02, k * s0 * Math.pow(WM.sigma(WM.mor(S, -2400 + 300 * i, S.t)) / s0, e)) * smooth(Math.abs(i - 8), 8, 6.5); } } else if (S.mode === 'cl' && S.ob === 'fog') { const s = WM.sigma(400) * (S.view === 'side' ? 0.10 : 0.5); VU.uFg.value.set(s, s, s, 160); } else if (wetNow() || (S.mode === 'cl' && S.ob === 'rain')) VU.uFg.value.set(0.0005, 0.0005, 0.0005, 700); else VU.uFg.value.set(0, 0, 0, 90);
  DROPS.visible = wetNow() || (S.mode === 'cl' && S.ob === 'rain' && camera.position.y < S.base / FT); groundM.uniforms.uWet.value = DROPS.visible ? 1 : 0; RL.visible = S.mode === 'vs' && S.li > 0; RL.material.uniforms.uE.value = WM.LUM[S.lum][0]; RL.material.uniforms.uI.value = 10000 * S.li / 100; lightMode();
  const e = S.mode === 'vs' && (S.view === 'eye' || S.view === 'top'); RBAR.visible = rbar2.visible = e; if (e) { const x = S.pos + eyeRvr().v; if (x < HALF + 400) { const q = [[x, 0.4, -22], [x, 0.4, 22]]; RBAR.set(q); rbar2.set(q); RBAR.material.uniforms.uO.value = 0; } else rbar2.visible = false; }
}
function recompute() {
  if (wxK !== S.wx) { wxK = S.wx; W = WM.windSeries(S.wx); } const k = [S.sea, S.jet, S.gas].join(); if (S.mode === 'up' && (!RS || RS.k !== k)) { RS = WM.sonde(S); RS.k = k; buildTrack(); } if (S.mode === 'ac' && (!AD || AD.k !== S.sea + S.jet)) { AD = WM.amdar(S); AD.k = S.sea + S.jet; buildAc(); }
}
const endT = () => S.mode === 'st' || S.mode === 'cl' ? 1800 : S.mode === 'vs' ? 900 : S.mode === 'up' ? RS.T : AD.T;
// Zeitraffer: am Start und beim Platzen langsam, dazwischen schnell
function speed() { if (S.mode === 'st') return 8; if (S.mode === 'cl') return 20; if (S.mode === 'vs') return 10; if (S.mode === 'ac') return S.t < 60 ? 3 : 20; const t = S.t, a = lerp(2, 110, smooth(t, 60, 400)), d = Math.abs(t - RS.tb), e = t > RS.T - 300 ? lerp(4, 110, (RS.T - t) / 300) : 1e9; return Math.min(a, lerp(2.5, 110, smooth(d, 14, 420)), e); }

let cupA = 0, tipT = 0;
function station(dt, now) {
  const w = S.mode === 'st' ? W.at(S.t) : { s: S.mode === 'vs' ? 3 : 10, d: 250 }; cupA += dt * w.s * 1.15; MAST.cups.rotation.y = cupA; const [x, z] = WM.dirV(w.d); MAST.vane.rotation.y = Math.atan2(-z, x); VENT.fan.rotation.y += dt * 30;
  HUT.dry(tNow()); HUT.wet(WM.wet(tNow(), rNow(), S.qfe)); BARO.d.set(S.qfe.toFixed(1), 'hPa  STATION'); if (DROPS.visible) tipT += dt; RAIN.tip.rotation.z = (Math.floor(tipT / 2.4) % 2 ? 1 : -1) * 0.30; void now;
}
function runAll(dt, now) { station(dt, now); weather(); laser(now); optics(); balloon(S.t, now); airliner(S.t); LAND.visible = true; }
