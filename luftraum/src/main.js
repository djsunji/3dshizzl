/* Luftraum Zürich in 3D (Dejan 12.12.2026: «mach zürich flughafen und die wolken etc müssen massiv besser aussehen»).
   Echte Daten aus zh-data.js (werkzeug/daten.py): BAZL-Luftraum-Geodaten (Stand 19.03.2026, seitliche Grenzen),
   Höhen und Klassen nach BAZL-Verfügung vom 17.12.2025 (gültig ab 19.03.2026) und AIC 001/2025 B, Gelände swisstopo
   (250-m-Raster), Luftbild SWISSIMAGE (Sommerbilder, Farben angeglichen, Flughafen 6 m).
   Koordinaten: x = Ost, n = Nord in km ab dem Flugplatzbezugspunkt LSZH (LV95 2683650 / 1256970).
   Im Bild: X = x, Z = -n, Y = km × Überhöhung EX. Regeln: SERA Anhang 4 (Klassen), SERA.5001 (VMC), SERA.5010 (SVFR). */
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const Z = window.ZH;
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
if (!Z) { fail('The airspace data could not be loaded. Please reload the page.'); throw new Error('zh-data.js missing'); }

const FT = 0.0003048, APT_FT = 1416, BASE = -2.2;
let EX = 4, dirty = true;
const yOf = ft => ft * FT * EX;
const fmtFt = ft => ft <= 0 ? 'GND' : ft >= 9000 ? 'FL' + Math.round(ft / 100) : Math.round(ft) + ' ft';
const lim = (lo, hi) => fmtFt(lo) + ' – ' + fmtFt(hi);
const COL = { C: '#2f6fe4', D: '#0aa3c2', E: '#8b5cf0', G: '#2fa05c' };
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Gelände (Meter, 250-m-Raster, Zeilen Nord → Süd) ---------- */
const TER = Z.ter, NX = TER.nx, NY = TER.ny, ST = TER.step, X0 = TER.x0, N1 = TER.n1, X1 = X0 + (NX - 1) * ST, N0 = N1 - (NY - 1) * ST;
const HM = (() => { const b = atob(TER.data), a = new Float32Array(b.length >> 1); for (let i = 0; i < a.length; i++) a[i] = (b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) / 10; return a; })();
function terrM(x, n) {
  const fi = Math.min(NX - 1.0001, Math.max(0, (x - X0) / ST)), fj = Math.min(NY - 1.0001, Math.max(0, (N1 - n) / ST));
  const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = j * NX + i;
  return (HM[k] * (1 - u) + HM[k + 1] * u) * (1 - v) + (HM[k + NX] * (1 - u) + HM[k + NX + 1] * u) * v;
}
const terrFt = (x, n) => terrM(x, n) / 0.3048;

/* ---------- Lufträume ---------- */
function inRing(r, x, n) { let c = false; for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const a = r[i], b = r[k]; if ((a[1] > n) !== (b[1] > n) && x < (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
const AIR = Z.air.map(a => {
  const xs = a.ring.map(p => p[0]), ns = a.ring.map(p => p[1]);
  return Object.assign({}, a, { bb: [Math.min(...xs), Math.max(...xs), Math.min(...ns), Math.max(...ns)], grp: a.kind === 'ctr' ? 'ctr' : a.id.startsWith('LSMD') ? 'dub' : 'zh', sec: a.id.includes('-') ? a.id.split('-')[1] : '' });
});
const inAirExact = (a, x, n) => x >= a.bb[0] && x <= a.bb[1] && n >= a.bb[2] && n <= a.bb[3] && inRing(a.ring, x, n) && !(a.holes || []).some(h => inRing(h, x, n));
// Die Grundrisse sind um 35 m nach innen versetzt (keine flimmernden Doppelwände); für «wo bin ich» die Lücken überbrücken.
const NB = [[0, 0], [0.09, 0], [-0.09, 0], [0, 0.09], [0, -0.09]];
const inAir = (a, x, n) => NB.some(d => inAirExact(a, x + d[0], n + d[1]));
const AID = Object.fromEntries(AIR.map(a => [a.id, a]));
const CTRS = AIR.filter(a => a.kind === 'ctr'), TMAS = AIR.filter(a => a.kind === 'tma');
function floorAt(x, n) { let f = Infinity; for (const a of TMAS) if (a.lo < f && inAirExact(a, x, n)) f = a.lo; return f; }
function desc(a) {
  if (a.id === 'LSZH') return 'Control zone of Zurich airport, class D from the ground up to 4500 ft. It covers the approach and departure paths of the three runways. Every flight needs a clearance from Zurich Tower before it enters; IFR flights are separated from each other and every flight gets traffic information.';
  if (a.id === 'LSMD') return 'Control zone of the military aerodrome Dübendorf, class D from the ground up to FL100. Active during military flying; check the status before the flight.';
  if (a.grp === 'dub') return `Terminal area of the military aerodrome Dübendorf, class D from ${fmtFt(a.lo)} up to FL100, active during military flying.`;
  let s = `Sector ${a.sec} of the terminal control area Zurich, class C from ${fmtFt(a.lo)} up to ${fmtFt(a.hi)}. Every flight needs a clearance. ATC separates IFR flights from all other flights and VFR flights from IFR flights.`;
  if (a.id === 'LSZH-3A') s += ' It sits directly on top of the control zone.';
  if (a.id === 'LSZH-1') s += ' With 3000 ft it is the lowest sector: the ground below is only about 1100 to 1400 ft.';
  if (a.hx) s += ' Marked HX: active at irregular times, when it is needed. Check its status before the flight.';
  return s;
}
for (const a of AIR) { a.d = desc(a); a.short = a.grp === 'zh' ? a.sec : a.id === 'LSMD' ? 'CTR' : a.sec; }
const VIRT = {
  E: { id: 'E', name: 'Class E', cls: 'E', lim: '2000 ft AGL – FL100', on: true,
    d: 'Controlled airspace between 2000 ft above ground and FL100, outside the control zones and the TMA. IFR flights need a clearance and are separated from each other. VFR flights need no clearance; flight information from Zurich Information on request. The violet grid shows where it begins.' },
  G: { id: 'G', name: 'Class G', cls: 'G', lim: 'GND – 2000 ft AGL', on: true,
    d: 'Uncontrolled airspace from the ground up to 2000 ft (600 m) above ground, outside the control zones. Its top follows the terrain; under a TMA sector with a lower floor it ends at the TMA. No clearance, no separation: flight information on request.' },
  UP: { id: 'UP', name: 'Class C above FL100', cls: 'C', lim: 'FL100 – FL195', on: false,
    d: 'Above FL100 the airspace over the Swiss Plateau is class C (over the Alps from FL130 or FL150). Swiss Radar handles the en-route traffic. VFR flights need a clearance; above FL195 VFR is normally not permitted.' },
};
function airspaceAt(x, n, ft) {
  const t = terrFt(x, n);
  for (const a of CTRS) if (ft < a.hi && inAir(a, x, n)) return { a, cls: a.cls, name: a.name, t };
  for (const a of TMAS) if (ft >= a.lo && ft < a.hi && inAir(a, x, n)) return { a, cls: a.cls, name: a.name, t };
  if (ft >= 10000) return { v: VIRT.UP, cls: 'C', name: 'Swiss control area', t };
  return ft < Math.min(t + 2000, floorAt(x, n)) ? { v: VIRT.G, cls: 'G', name: 'Class G', t } : { v: VIRT.E, cls: 'E', name: 'Class E', t };
}

/* ---------- Klassen A bis G (SERA Anhang 4) und VMC (SERA.5001) ---------- */
const CLS = {
  A: { who: 'IFR only', sep: 'All flights from each other', clr: [1, 0], radio: [1, 0] },
  B: { who: 'IFR and VFR', sep: 'All flights from each other', clr: [1, 1], radio: [1, 1] },
  C: { who: 'IFR and VFR', sep: 'IFR from IFR and VFR; VFR from IFR', clr: [1, 1], radio: [1, 1], spd: [0, 1] },
  D: { who: 'IFR and VFR', sep: 'IFR from IFR only', clr: [1, 1], radio: [1, 1], spd: [1, 1] },
  E: { who: 'IFR and VFR', sep: 'IFR from IFR only', clr: [1, 0], radio: [1, 0], spd: [1, 1] },
  F: { who: 'IFR and VFR', sep: 'IFR from IFR as far as practical', clr: [0, 0], radio: [1, 0], spd: [1, 1] },
  G: { who: 'IFR and VFR', sep: 'None', clr: [0, 0], radio: [1, 0], spd: [1, 1] },
};
const CLS_C = { A: '#b3261e', B: '#a8459a', F: '#d9822b' };
const colOf = k => COL[k] || CLS_C[k];
function classTable() {
  const yn = v => v ? 'Yes' : 'No';
  let h = '<table class="ctab"><tr><th></th><th>Flights</th><th>Separation</th><th>Clearance IFR / VFR</th><th>Radio IFR / VFR</th></tr>';
  for (const k of 'ABCDEFG') { const c = CLS[k]; h += `<tr${'CDEG'.includes(k) ? ' class="ch"' : ''}><td><span class="chipc" style="--c:${colOf(k)}">${k}</span></td><td>${c.who}</td><td>${c.sep}</td><td>${yn(c.clr[0])} / ${k === 'A' ? '–' : yn(c.clr[1])}</td><td>${yn(c.radio[0])} / ${k === 'A' ? '–' : yn(c.radio[1])}</td></tr>`; }
  return h + '</table><p class="ar-intro" style="margin-top:8px">Bold rows: the four classes Switzerland uses. Controlled: A to E. Uncontrolled: F and G. 250 kt IAS below FL100 in C (VFR only), D, E, F and G.</p>';
}
function vmc(ft, cls, tFt) {
  if (ft >= 10000) return { vis: '8 km', cloud: '1500 m horizontally, 1000 ft vertically', box: true };
  if (cls === 'G' && ft <= Math.max(3000, tFt + 1000)) return { vis: '5 km', cloud: 'Clear of cloud, surface in sight', box: false };
  return { vis: '5 km', cloud: '1500 m horizontally, 1000 ft vertically', box: true };
}

/* ---------- Renderer, Szene, Kamera ---------- */
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.localClippingEnabled = true;
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(36, 1, 0.2, 3000);
camera.position.set(48, 82, 112);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.target.set(2, 2, -2);
controls.maxDistance = 330; controls.minDistance = 1.2; controls.maxPolarAngle = Math.PI * 0.478; controls.zoomSpeed = 1.15;
const SUN = new T.Vector3(-0.42, 0.72, 0.55).normalize();          // aus Südwesten, rund 46° hoch
scene.add(new T.HemisphereLight(0xffffff, 0x8a8f80, 0.85));
const sunL = new T.DirectionalLight(0xffffff, 0.65); sunL.position.copy(SUN).multiplyScalar(100); scene.add(sunL);
const clipPlane = new T.Plane(new T.Vector3(0, 0, -1), 0);
let clipOn = false;
const clipList = () => clipOn ? [clipPlane] : [];
const U = { uSun: { value: SUN }, uFogC: { value: new T.Color() }, uFogD: { value: 0.0015 }, uDark: { value: 0 }, uClip: { value: new T.Vector4(0, 0, -1, 0) }, uClipOn: { value: 0 } };
const share = (o, ...k) => { for (const n of k) o[n] = U[n]; return o; };
const CLIP_FS = 'uniform vec4 uClip; uniform float uClipOn;\nfloat cutHaze(vec3 p){ return uClipOn > 0.5 ? smoothstep(0.2, 13.0, dot(p, uClip.xyz) + uClip.w) : 0.0; }\n';
const clipTest = p => `if (uClipOn > 0.5 && dot(${p}, uClip.xyz) + uClip.w < 0.0) discard;`;

/* ---------- Himmel ---------- */
const skyU = share({ uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSunC: { value: new T.Color() }, uGlow: { value: new T.Color() } }, 'uSun', 'uDark');
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec3 uSun; uniform float uDark;
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(uHor, uBot, smoothstep(0.0, 0.35, -h));
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99955, 0.9998, s) * 1.2 + pow(s, 24.0) * 0.25 + pow(s, 4.0) * 0.06) * smoothstep(-0.03, 0.02, h);
  vec2 xz = d.xz + vec2(1e-4);
  c += uGlow * exp(-abs(h) * 8.0) * (0.3 + 0.7 * max(dot(normalize(xz), normalize(vec2(-0.85, 0.5))), 0.0));
  if (uDark > 0.5 && h > 0.05) { float st = step(0.9982, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.05, 0.35, h); }
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- Gelände mit Luftbild ---------- */
const terrPos = new Float32Array(NX * NY * 3), terrNor = new Float32Array(NX * NY * 3);
for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) { terrPos[3 * k] = X0 + i * ST; terrPos[3 * k + 2] = -(N1 - j * ST); }
const terrIdx = new Uint32Array((NX - 1) * (NY - 1) * 6);
for (let j = 0, q = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; terrIdx[q++] = a; terrIdx[q++] = c; terrIdx[q++] = b; terrIdx[q++] = b; terrIdx[q++] = c; terrIdx[q++] = d; }
const terrGeo = new T.BufferGeometry();
terrGeo.setAttribute('position', new T.BufferAttribute(terrPos, 3));
terrGeo.setAttribute('normal', new T.BufferAttribute(terrNor, 3));
terrGeo.setIndex(new T.BufferAttribute(terrIdx, 1));
const MAXCL = 64;
const terrU = share({ tMain: { value: null }, tApt: { value: null }, uMainR: { value: new T.Vector4() }, uAptR: { value: new T.Vector4() }, uReady: { value: 0 },
  uCl: { value: Array.from({ length: MAXCL }, () => new T.Vector4(0, -99, 0, 0.001)) }, uNCl: { value: 0 }, uClS: { value: 0.5 }, uG: { value: 0 }, uSkyC: { value: new T.Color() } },
  'uSun', 'uFogC', 'uFogD', 'uDark', 'uClip', 'uClipOn');
{ const m = Z.tex.main, a = Z.tex.apt; terrU.uMainR.value.set(m.x0, m.n0, 1 / (m.x1 - m.x0), 1 / (m.n1 - m.n0)); terrU.uAptR.value.set(a.x0, a.n0, 1 / (a.x1 - a.x0), 1 / (a.n1 - a.n0)); }
const terrMat = new T.ShaderMaterial({
  uniforms: terrU, side: T.DoubleSide,
  vertexShader: 'varying vec3 vW; varying vec3 vN;\nvoid main(){ vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tMain; uniform sampler2D tApt; uniform vec4 uMainR; uniform vec4 uAptR; uniform float uReady;
uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark; uniform vec3 uSkyC;
uniform vec4 uCl[${MAXCL}]; uniform int uNCl; uniform float uClS; uniform float uG;
${CLIP_FS}varying vec3 vW; varying vec3 vN;
void main(){
  ${clipTest('vW')}
  vec3 V = normalize(cameraPosition - vW);
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  if (!gl_FrontFacing) {
    float k = clamp(vW.y * 0.12 + 0.35, 0.0, 1.0);
    vec3 e = mix(vec3(0.22, 0.17, 0.13), vec3(0.47, 0.37, 0.27), k) * (0.94 + 0.06 * sin(vW.y * 9.0));
    e = mix(e, e * vec3(0.5, 0.55, 0.7), uDark);
    gl_FragColor = vec4(mix(e, uFogC, fog * 0.6), 1.0); return;
  }
  float n = -vW.z;
  vec3 col = texture2D(tMain, vec2((vW.x - uMainR.x) * uMainR.z, (n - uMainR.y) * uMainR.w)).rgb;
  float water = smoothstep(0.07, 0.15, col.b - col.r) * smoothstep(0.02, 0.07, col.b - col.g);
  vec2 ua = vec2((vW.x - uAptR.x) * uAptR.z, (n - uAptR.y) * uAptR.w);
  float ea = min(min(ua.x, 1.0 - ua.x), min(ua.y, 1.0 - ua.y));
  if (ea > 0.0) { float k = smoothstep(0.0, 0.12, ea); col = mix(col, texture2D(tApt, ua).rgb, k); water *= 1.0 - k; }
  col = mix(vec3(0.52, 0.58, 0.47), col, uReady);
  vec3 N = normalize(vN);
  float lit = 0.56 + 0.62 * max(dot(N, uSun), 0.0);
  float sh = 0.0;
  for (int i = 0; i < ${MAXCL}; i++) {
    if (i >= uNCl) break;
    vec4 c = uCl[i];
    vec2 q = vW.xz + uSun.xz * ((c.y - vW.y) / uSun.y);
    sh = max(sh, 1.0 - smoothstep(c.w * 0.3, c.w, length(q - c.xz)));
  }
  lit *= 1.0 - sh * uClS;
  col *= lit;
  vec3 R = reflect(-V, vec3(0.0, 1.0, 0.0));
  float spec = pow(max(dot(R, uSun), 0.0), 80.0) * (1.0 - sh);
  float fres = 0.05 + 0.55 * pow(1.0 - max(V.y, 0.0), 5.0);
  col = mix(col, mix(col, uSkyC, fres) + spec * 0.7, water * uReady);
  col = mix(col, vec3(0.2, 0.68, 0.36), uG);
  col = mix(col, col * vec3(0.34, 0.38, 0.55) + vec3(0.0, 0.01, 0.03), uDark);
  gl_FragColor = vec4(mix(mix(col, uFogC, fog), uFogC, cutHaze(vW) * 0.8), 1.0);
}`,
});
const terrain = new T.Mesh(terrGeo, terrMat); terrain.frustumCulled = false; scene.add(terrain);
function setTerrainY() {
  const s = 0.001 * EX;
  for (let k = 0; k < NX * NY; k++) terrPos[3 * k + 1] = HM[k] * s;
  for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) {
    const l = i > 0 ? k - 1 : k, r = i < NX - 1 ? k + 1 : k, u = j > 0 ? k - NX : k, d = j < NY - 1 ? k + NX : k;
    const dx = (HM[r] - HM[l]) * s / ((r - l) * ST), dz = (HM[d] - HM[u]) * s / ((d - u) / NX * ST);
    const L = Math.hypot(dx, 1, dz); terrNor[3 * k] = -dx / L; terrNor[3 * k + 1] = 1 / L; terrNor[3 * k + 2] = -dz / L;
  }
  terrGeo.attributes.position.needsUpdate = true; terrGeo.attributes.normal.needsUpdate = true;
}
// Seitenwände und Boden des Geländeblocks (Erde)
const skirtU = share({}, 'uSun', 'uFogC', 'uFogD', 'uDark', 'uClip', 'uClipOn');
const skirtMat = new T.ShaderMaterial({
  uniforms: skirtU, side: T.DoubleSide,
  vertexShader: 'attribute float aT; varying float vT; varying vec3 vW; varying vec3 vN;\nvoid main(){ vT = aT; vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uSun; uniform vec3 uFogC; uniform float uFogD; uniform float uDark;
${CLIP_FS}varying float vT; varying vec3 vW; varying vec3 vN;
void main(){
  ${clipTest('vW')}
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float st = 0.93 + 0.07 * sin(vW.y * 8.0 + sin(vW.x * 0.6 + vW.z * 0.4) * 1.4);
  vec3 e = mix(vec3(0.50, 0.40, 0.29), vec3(0.24, 0.19, 0.15), vT) * st;
  e = mix(vec3(0.34, 0.42, 0.24), e, smoothstep(0.0, 0.035, vT));
  e *= 0.8 + 0.28 * max(dot(N, uSun), 0.0);
  e = mix(e, e * vec3(0.45, 0.5, 0.66), uDark);
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  gl_FragColor = vec4(mix(mix(e, uFogC, fog), uFogC, cutHaze(vW) * 0.8), 1.0);
}`,
});
const skirtGeo = new T.BufferGeometry();
const skirt = new T.Mesh(skirtGeo, skirtMat); skirt.frustumCulled = false; scene.add(skirt);
function buildSkirt() {
  const P = [], Nn = [], A = [], I = [];
  const edge = (pts, nx, nz) => {
    const o = P.length / 3;
    for (const [x, n] of pts) { const y = terrM(x, n) * 0.001 * EX; P.push(x, y, -n, x, BASE, -n); Nn.push(nx, 0, nz, nx, 0, nz); A.push(0, 1); }
    for (let i = 0; i < pts.length - 1; i++) { const a = o + 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  };
  const xs = [], ns = []; for (let i = 0; i < NX; i++) xs.push(X0 + i * ST); for (let j = 0; j < NY; j++) ns.push(N1 - j * ST);
  edge(xs.map(x => [x, N0]), 0, 1); edge(xs.map(x => [x, N1]), 0, -1); edge(ns.map(n => [X0, n]), -1, 0); edge(ns.map(n => [X1, n]), 1, 0);
  const o = P.length / 3; P.push(X0, BASE, -N0, X1, BASE, -N0, X1, BASE, -N1, X0, BASE, -N1); Nn.push(0, -1, 0, 0, -1, 0, 0, -1, 0, 0, -1, 0); A.push(1, 1, 1, 1); I.push(o, o + 2, o + 1, o, o + 3, o + 2);
  skirtGeo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); skirtGeo.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3));
  skirtGeo.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); skirtGeo.setIndex(I);
}
// Luftbilder
const texLoader = new T.TextureLoader();
let texLeft = 2;
function texDone(t) {
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true;
  if (--texLeft === 0) { terrU.uReady.value = 1; $('#load').classList.add('done'); }
  dirty = true;
}
terrU.tMain.value = texLoader.load('zh-aerial.webp', texDone, undefined, () => fail('The aerial image could not be loaded. Please reload the page.'));
terrU.tApt.value = texLoader.load('zh-airport.webp', texDone, undefined, () => { if (--texLeft === 0) $('#load').classList.add('done'); });

/* ---------- Luftraum-Blöcke (gläsern) ---------- */
const VOL_VS = 'varying vec3 vW; varying vec3 vN; varying float vH;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = mat3(modelMatrix) * normal; vH = position.y; gl_Position = projectionMatrix * viewMatrix * w; }';
const VOL_FS = `uniform vec3 uC; uniform float uA; uniform float uBand; uniform float uHt; uniform float uGnd; uniform float uTopA; uniform float uHatch;
uniform vec3 uFogC; uniform float uFogD; uniform float uDark;
${CLIP_FS}varying vec3 vW; varying vec3 vN; varying float vH;
void main(){
  ${clipTest('vW')}
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  float rim = pow(1.0 - abs(dot(N, V)), 2.0);
  float y0 = vH * uHt, y1 = (1.0 - vH) * uHt;
  float px = fwidth(y0) + 1e-5;
  float u = (vW.x - vW.z) * 1.4; float w = fwidth(u) + 0.001;
  vec3 c = uC; float a;
  if (abs(N.y) < 0.5) {
    float fl = (1.0 - uGnd) * (1.0 - smoothstep(1.4, 2.8, y0 / px));
    float cl = 1.0 - smoothstep(0.7, 1.7, y1 / px);
    float g = mix(1.0, 0.5, smoothstep(0.0, max(uHt, 0.01), y0));
    a = uA * (0.3 + 1.7 * rim) * g + uBand * (0.8 * fl + 0.4 * cl);
    c = mix(c, vec3(1.0), 0.15 * fl);
  } else if (N.y < 0.0) {
    float s = fract(u);
    float st = smoothstep(0.0, w, s) - smoothstep(0.42, 0.42 + w, s);
    st = mix(st, 0.42, smoothstep(0.15, 0.4, w));
    float bel = step(cameraPosition.y, vW.y);
    a = (1.0 - uGnd) * (uA * (0.2 + 0.3 * bel) + 0.16 * st * uHatch * bel);
  } else {
    a = uTopA * (0.5 + rim);
  }
  c = mix(c, min(c * 1.35 + 0.08, vec3(1.0)), uDark);
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  gl_FragColor = vec4(mix(c, uFogC, fog * 0.6), clamp(a, 0.0, 0.92) * (1.0 - fog * 0.55) * (1.0 - 0.85 * cutHaze(vW)));
}`;
function volMaterial(cls, gnd) {
  return new T.ShaderMaterial({ uniforms: share({ uC: { value: new T.Color(COL[cls]) }, uA: { value: 0.16 }, uBand: { value: 1 }, uHt: { value: 1 }, uGnd: { value: gnd ? 1 : 0 }, uTopA: { value: 0.06 }, uHatch: { value: 0 } }, 'uFogC', 'uFogD', 'uDark', 'uClip', 'uClipOn'),
    vertexShader: VOL_VS, fragmentShader: VOL_FS, transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true } });
}
function shapeOf(ring, holes) { const s = new T.Shape(ring.map(p => new T.Vector2(p[0], p[1]))); for (const h of holes || []) s.holes.push(new T.Path(h.map(p => new T.Vector2(p[0], p[1])))); return s; }
const vg = new T.Group(); scene.add(vg);
let OP = 0.45;
for (const a of AIR) {
  const geo = new T.ExtrudeGeometry(shapeOf(a.ring, a.holes), { depth: 1, bevelEnabled: false, curveSegments: 4 });
  geo.rotateX(-Math.PI / 2);
  a.mat = volMaterial(a.cls, a.lo <= 0);
  a.mesh = new T.Mesh(geo, a.mat); a.mesh.userData.a = a; a.mesh.renderOrder = a.kind === 'ctr' ? 3 : 2;
  a.emat = new T.LineBasicMaterial({ color: COL[a.cls], transparent: true, opacity: 0.6 });
  a.edges = new T.LineSegments(new T.EdgesGeometry(geo, 35), a.emat); a.mesh.add(a.edges);
  a.on = true;
  if (a.lo <= 0) { let m = Infinity; for (let x = a.bb[0]; x <= a.bb[1]; x += 0.4) for (let n = a.bb[2]; n <= a.bb[3]; n += 0.4) if (inAirExact(a, x, n)) m = Math.min(m, terrM(x, n)); a.gndM = (isFinite(m) ? m : 400) - 15; }
  vg.add(a.mesh);
}
// Klasse C über FL100 (ganzes Gebiet)
const upGeo = new T.ExtrudeGeometry(shapeOf([[X0 + 0.3, N0 + 0.3], [X1 - 0.3, N0 + 0.3], [X1 - 0.3, N1 - 0.3], [X0 + 0.3, N1 - 0.3]]), { depth: 1, bevelEnabled: false });
upGeo.rotateX(-Math.PI / 2);
const upMat = volMaterial('C', false); upMat.uniforms.uBand.value = 0.5;
const upMesh = new T.Mesh(upGeo, upMat); upMesh.renderOrder = 1; upMesh.userData.v = VIRT.UP; upMesh.visible = false; scene.add(upMesh);
const upEdges = new T.LineSegments(new T.EdgesGeometry(upGeo, 35), new T.LineBasicMaterial({ color: COL.C, transparent: true, opacity: 0.5 })); upMesh.add(upEdges);
function placeVolumes() {
  for (const a of AIR) {
    const y0 = a.lo <= 0 ? a.gndM * 0.001 * EX : yOf(a.lo), y1 = yOf(a.hi);
    a.mesh.position.y = y0; a.mesh.scale.y = Math.max(0.001, y1 - y0); a.mat.uniforms.uHt.value = y1 - y0;
  }
  upMesh.position.y = yOf(10000); upMesh.scale.y = yOf(19500) - yOf(10000); upMat.uniforms.uHt.value = upMesh.scale.y;
}

/* ---------- Grenze Klasse G / E (2000 ft über Grund oder TMA-Untergrenze) ---------- */
const SS = 0.5, SNX = Math.round((X1 - X0) / SS) + 1, SNY = Math.round((N1 - N0) / SS) + 1;
const shFt = new Float32Array(SNX * SNY), shIn = new Float32Array(SNX * SNY), shPos = new Float32Array(SNX * SNY * 3);
for (let j = 0, k = 0; j < SNY; j++) for (let i = 0; i < SNX; i++, k++) {
  const x = X0 + i * SS, n = N1 - j * SS;
  shFt[k] = Math.min(terrFt(x, n) + 2000, floorAt(x, n));
  shIn[k] = CTRS.some(a => inAirExact(a, x, n)) ? 0 : 1;
  shPos[3 * k] = x; shPos[3 * k + 2] = -n;
}
const shIdx = new Uint32Array((SNX - 1) * (SNY - 1) * 6);
for (let j = 0, q = 0; j < SNY - 1; j++) for (let i = 0; i < SNX - 1; i++) { const a = j * SNX + i, b = a + 1, c = a + SNX, d = c + 1; shIdx[q++] = a; shIdx[q++] = c; shIdx[q++] = b; shIdx[q++] = b; shIdx[q++] = c; shIdx[q++] = d; }
const shGeo = new T.BufferGeometry();
shGeo.setAttribute('position', new T.BufferAttribute(shPos, 3)); shGeo.setAttribute('aIn', new T.BufferAttribute(shIn, 1)); shGeo.setIndex(new T.BufferAttribute(shIdx, 1));
const shMat = new T.ShaderMaterial({
  uniforms: share({ uC: { value: new T.Color(COL.E) }, uA: { value: 0.5 } }, 'uFogC', 'uFogD', 'uClip', 'uClipOn'), transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute float aIn; varying vec3 vW; varying float vIn;\nvoid main(){ vW = position; vIn = aIn; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC; uniform float uA; uniform vec3 uFogC; uniform float uFogD;
${CLIP_FS}varying vec3 vW; varying float vIn;
void main(){
  ${clipTest('vW')}
  float k = smoothstep(0.3, 0.7, vIn); if (k < 0.01) discard;
  vec2 p = vW.xz / 2.0; vec2 f = fwidth(p) + vec2(1e-4);
  vec2 g = abs(fract(p - 0.5) - 0.5) / f;
  float line = (1.0 - min(min(g.x, g.y), 1.0)) * (1.0 - smoothstep(0.25, 0.6, max(f.x, f.y)));
  float fog = 1.0 - exp(-length(cameraPosition - vW) * uFogD);
  vec3 nn = normalize(cross(dFdx(vW), dFdy(vW))); float gz = smoothstep(0.04, 0.3, abs(dot(nn, normalize(cameraPosition - vW))));
  gl_FragColor = vec4(mix(uC, uFogC, fog * 0.6), k * uA * (0.22 + 0.78 * line) * (1.0 - fog * 0.5) * gz);
}`,
});
const sheet = new T.Mesh(shGeo, shMat); sheet.frustumCulled = false; sheet.renderOrder = 1; sheet.visible = false; scene.add(sheet);
function placeSheet() { for (let k = 0; k < SNX * SNY; k++) shPos[3 * k + 1] = yOf(shFt[k]) + 0.01; shGeo.attributes.position.needsUpdate = true; }
let sheetOn = false;

/* ---------- Schnittflächen: Querschnitt der Lufträume wie im Lehrbuch (Klassen G und E entlang des Schnitts) ---------- */
const capG = new T.Group(); scene.add(capG);
const capGMat = new T.MeshBasicMaterial({ color: COL.G, transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide });
const capEMat = new T.MeshBasicMaterial({ color: COL.E, transparent: true, opacity: 0.13, depthWrite: false, side: T.DoubleSide });
const capUMat = new T.MeshBasicMaterial({ color: COL.C, transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide });
let capMode = 'off', capLbls = [], cutAt = 0;
const capPt = v => capMode === 'ns' ? [v, cutAt] : [cutAt, v];
const capPos = (v, y) => capMode === 'ns' ? new T.Vector3(v, y, -cutAt - 0.03) : new T.Vector3(cutAt - 0.03, y, -v);
function cutHits(ring) {
  const f = capMode === 'ns' ? 1 : 0, o = 1 - f, v = [];
  for (let i = 0, k = ring.length - 1; i < ring.length; k = i++) { const p = ring[i], q = ring[k]; if ((p[f] > cutAt) !== (q[f] > cutAt)) v.push(p[o] + (cutAt - p[f]) / (q[f] - p[f]) * (q[o] - p[o])); }
  return v;
}
function capStrip(smp) {
  const P = [], I = [];
  smp.forEach(([v, yb, yt], i) => { const b = capPos(v, yb), t = capPos(v, yt); P.push(b.x, b.y, b.z, t.x, t.y, t.z); if (i) { const a = 2 * i - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g;
}
function capOutline(smp) { const pts = smp.map(([v, , yt]) => capPos(v, yt)); for (let i = smp.length - 1; i >= 0; i--) pts.push(capPos(smp[i][0], smp[i][1])); pts.push(pts[0].clone()); return new T.BufferGeometry().setFromPoints(pts); }
function rmLabel(o) { o.d.remove(); const i = L.indexOf(o); if (i >= 0) L.splice(i, 1); }
function buildCaps() {
  for (const c of [...capG.children]) { capG.remove(c); c.geometry.dispose(); if (![capGMat, capEMat, capUMat, skirtMat].includes(c.material)) c.material.dispose(); }
  capLbls.forEach(rmLabel); capLbls = [];
  for (const a of AIR) a.caps = [];
  if (capMode === 'off') return;
  const tY = v => { const [x, n] = capPt(v); return terrM(x, n) * 0.001 * EX; };
  { // Erdreich im Schnitt: fester Boden statt Blick in den hohlen Kasten
    const lo = capMode === 'ns' ? X0 : N0, hi = capMode === 'ns' ? X1 : N1, P = [], Nn = [], A = [], I = [], nx = capMode === 'ns' ? 0 : 1, nz = 1 - nx;
    let i = 0;
    for (let v = lo; v <= hi + 1e-6; v += ST, i++) { const t = capPos(v, tY(v)), b = capPos(v, BASE); P.push(t.x, t.y, t.z, b.x, b.y, b.z); Nn.push(nx, 0, nz, nx, 0, nz); A.push(0, 1); if (i) { const a = 2 * i - 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); g.setIndex(I);
    capG.add(new T.Mesh(g, skirtMat));
  }
  for (const a of AIR) {
    const vs = [a.ring, ...(a.holes || [])].flatMap(cutHits).sort((p, q) => p - q);
    for (let i = 0; i + 1 < vs.length; i += 2) {
      const v0 = vs[i], v1 = vs[i + 1], m = Math.max(1, Math.ceil((v1 - v0) / 0.25)), smp = [];
      for (let k = 0; k <= m; k++) { const v = v0 + (v1 - v0) * k / m; smp.push([v, a.lo <= 0 ? tY(v) : yOf(a.lo), yOf(a.hi)]); }
      const mesh = new T.Mesh(capStrip(smp), new T.MeshBasicMaterial({ color: COL[a.cls], transparent: true, opacity: 0.3, depthWrite: false, side: T.DoubleSide }));
      const line = new T.Line(capOutline(smp), new T.LineBasicMaterial({ color: COL[a.cls], transparent: true, opacity: 0.9 }));
      mesh.renderOrder = line.renderOrder = 5; capG.add(mesh, line); a.caps.push(mesh, line);
      if (v1 - v0 > 2.2) { const vm = (v0 + v1) / 2, yb = a.lo <= 0 ? tY(vm) : yOf(a.lo), o = mkLabel(`<b>${a.cls}</b>${a.kind === 'ctr' ? 'CTR' : a.grp === 'zh' ? a.sec : 'MIL'}<small>${lim(a.lo, a.hi)}</small>`, 'capl', () => capPos(vm, a.lo <= 0 ? (yb + yOf(a.hi)) / 2 : yb + Math.min(yOf(1500), (yOf(a.hi) - yb) / 2)), { cap: a }); o.d.style.setProperty('--c', COL[a.cls]); capLbls.push(o); }
    }
  }
  const lo = capMode === 'ns' ? X0 : N0, hi = capMode === 'ns' ? X1 : N1, segs = [];
  let cur = null;
  for (let v = lo; v <= hi + 1e-6; v += 0.25) {
    const [x, n] = capPt(v);
    if (CTRS.some(c => inAirExact(c, x, n))) { cur = null; continue; }
    if (!cur) { cur = []; segs.push(cur); }
    const t = terrFt(x, n), f = floorAt(x, n), g = Math.min(t + 2000, f);
    cur.push([v, t, g, Math.max(g, Math.min(f, 10000))]);
  }
  for (const s of segs) {
    if (s.length < 2) continue;
    const gm = new T.Mesh(capStrip(s.map(([v, t, g]) => [v, yOf(t), yOf(g)])), capGMat), em = new T.Mesh(capStrip(s.map(([v, , g, e]) => [v, yOf(g), yOf(e)])), capEMat);
    gm.renderOrder = em.renderOrder = 4; capG.add(gm, em);
    const len = s[s.length - 1][0] - s[0][0];
    for (let q = 1; q <= Math.floor(len / 22) + (len > 8 ? 1 : 0); q++) {
      const pick = s[Math.round(s.length * q / (Math.floor(len / 22) + 2))] || s[s.length >> 1], [v, t, g, e] = pick;
      const og = mkLabel('<b>G</b>', 'capl', () => capPos(v, (yOf(t) + yOf(g)) / 2), { capCls: 'G' }); og.d.style.setProperty('--c', COL.G);
      capLbls.push(og);
      if (e - g > 900) { const oe = mkLabel('<b>E</b>', 'capl', () => capPos(v, (yOf(g) + yOf(e)) / 2), { capCls: 'E' }); oe.d.style.setProperty('--c', COL.E); capLbls.push(oe); }
    }
  }
  const um = new T.Mesh(capStrip([[lo, yOf(10000), yOf(19500)], [hi, yOf(10000), yOf(19500)]]), capUMat); um.renderOrder = 3; um.userData.up = true; capG.add(um);
}

/* ---------- Wolken: weiche Quellwolken aus beleuchteten Ballen, flache Unterseite, Schatten am Boden ---------- */
// Wolkenfeld (Schönwetter-Cumulus): fest die Wolke der VMC-Lektion (Untergrenze 6000 ft, 1000 ft über dem VFR-Flug),
// dazu ein zufälliges, aber immer gleiches Feld; über höherem Gelände liegen die Untergrenzen höher.
const CLOUDS = (() => { const R = rng(31), out = [[-32.6, 9.7, 6000, 2.8]];
  const near = (x, n, d) => out.some(c => Math.hypot(c[0] - x, c[1] - n) < d);
  let tries = 0;
  while (out.length < 64 && tries++ < 4000) {
    const x = X0 + 4 + R() * (X1 - X0 - 8), n = N0 + 4 + R() * (N1 - N0 - 8), size = 2.4 + 3.6 * R() * R();
    if (Math.hypot(x, n) < 7 || near(x, n, size * 1.1 + 2.2)) continue;
    if (Math.hypot(x + 34, n - 8) < 6) continue;                    // Umgebung der VMC-Wolke frei lassen
    const t = terrFt(x, n), base = Math.round((6000 + Math.max(0, t - 1600) * 0.55 + (R() - 0.5) * 600) / 50) * 50;
    out.push([x, n, base, size]);
  }
  return out; })();
function puffTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = rng(11);
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * 128 + 64, oy = (k >> 1) * 128 + 64;
    for (let i = 0; i < 34; i++) {
      const a = R() * 6.283, d = Math.sqrt(R()) * 28, x = ox + Math.cos(a) * d, y = oy + Math.sin(a) * d, r = 13 + R() * 17, v = 200 + (R() * 55 | 0);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(${v},${v},${v},0.42)`); gr.addColorStop(0.5, `rgba(${v},${v},${v},0.2)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill();
    }
  }
  const t = new T.CanvasTexture(c); t.generateMipmaps = true; return t;
}
const cloudU = share({ tPuff: { value: puffTexture() }, uSunV: { value: new T.Vector3() }, uTopC: { value: new T.Color() }, uBotC: { value: new T.Color() }, uSunC: { value: new T.Color() }, uOp: { value: 1 } }, 'uFogC', 'uFogD', 'uClip', 'uClipOn');
const cloudMat = new T.ShaderMaterial({
  uniforms: cloudU, transparent: true, depthWrite: false,
  vertexShader: `attribute vec3 aC; attribute vec2 aQ; attribute vec4 aR;
uniform float uFogD; uniform vec4 uClip; uniform float uClipOn;
varying vec2 vQ; varying vec2 vUv; varying float vHf; varying float vBase; varying float vWy; varying float vFog; varying float vHz;
void main(){
  vHz = uClipOn > 0.5 ? smoothstep(0.2, 13.0, dot(aC, uClip.xyz) + uClip.w) : 0.0;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 w = aC + (right * aQ.x + up * aQ.y) * aR.x;
  vQ = aQ; vHf = aR.y; vBase = aR.z; vWy = w.y;
  float cell = floor(aR.w * 4.0); float ang = fract(aR.w * 4.0) * 6.2832;
  vec2 q = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * aQ;
  vUv = (vec2(mod(cell, 2.0), floor(cell / 2.0)) + q * 0.5 + 0.5) * 0.5;
  vFog = 1.0 - exp(-length(cameraPosition - aC) * uFogD);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
  if (uClipOn > 0.5 && dot(aC, uClip.xyz) + uClip.w < 0.0) gl_Position = vec4(0.0, 0.0, -2.0, 1.0);
}`,
  fragmentShader: `uniform sampler2D tPuff; uniform vec3 uSunV; uniform vec3 uTopC; uniform vec3 uBotC; uniform vec3 uSunC; uniform vec3 uFogC; uniform float uOp;
varying vec2 vQ; varying vec2 vUv; varying float vHf; varying float vBase; varying float vWy; varying float vFog; varying float vHz;
void main(){
  float r2 = dot(vQ, vQ); if (r2 > 1.0) discard;
  vec4 tx = texture2D(tPuff, vUv);
  float a = tx.a * smoothstep(vBase - 0.01, vBase + 0.1, vWy);
  if (a < 0.004) discard;
  vec3 nr = vec3(vQ, sqrt(1.0 - r2));
  float l = dot(nr, uSunV);
  float k = clamp(0.22 + 0.55 * vHf + 0.38 * l, 0.0, 1.0);
  vec3 c = mix(uBotC, uTopC, smoothstep(0.0, 1.0, k)) * (0.9 + 0.1 * tx.r);
  c += uSunC * pow(max(l, 0.0), 4.0) * 0.12;
  gl_FragColor = vec4(mix(c, uFogC, vFog * 0.85), a * uOp * (1.0 - 0.9 * vHz));
}`,
});
const cloudGeo = new T.BufferGeometry();
const clouds = new T.Mesh(cloudGeo, cloudMat); clouds.frustumCulled = false; clouds.renderOrder = 6; scene.add(clouds);
let puffs = [], cloudsOn = true;
function buildClouds() {
  const R = rng(5), exc = Math.min(2.5, Math.max(1, EX * 0.5)) * FT;
  puffs = [];
  const sh = terrU.uCl.value;
  CLOUDS.forEach(([cx, cn, base, size], ci) => {
    const thick = 900 + size * 420 + R() * 500, w = size / 2, by = yOf(base), vs = thick * exc;
    const add = (cnt, spread, f0, f1, s0, s1) => { for (let i = 0; i < cnt; i++) {
      const a = R() * 6.283, r = Math.sqrt(R()) * w * spread, f = f0 + R() * (f1 - f0), s = (s0 + R() * (s1 - s0)) * size;
      puffs.push({ x: cx + Math.cos(a) * r, y: by + f * vs + s * 0.18, z: -(cn + Math.sin(a) * r * 0.8), s, hf: f, base: by, rnd: R() });
    } };
    add(Math.round(6 + size * size * 1.3), 0.92, 0.0, 0.22, 0.15, 0.23);
    add(Math.round(3 + size * size * 0.8), 0.62, 0.2, 0.6, 0.14, 0.22);
    add(Math.round(2 + size * size * 0.35), 0.36, 0.55, 0.95, 0.12, 0.18);
    if (ci < MAXCL) sh[ci].set(cx, by + vs * 0.3, -cn, size * 0.55);
  });
  terrU.uNCl.value = Math.min(MAXCL, CLOUDS.length);
  const n = puffs.length, C = new Float32Array(n * 12), Q = new Float32Array(n * 8), Rr = new Float32Array(n * 16), QC = [-1, -1, 1, -1, 1, 1, -1, 1];
  puffs.forEach((p, i) => { for (let v = 0; v < 4; v++) { const k = i * 4 + v; C.set([p.x, p.y, p.z], k * 3); Q[k * 2] = QC[v * 2]; Q[k * 2 + 1] = QC[v * 2 + 1]; Rr.set([p.s, p.hf, p.base, p.rnd], k * 4); } });
  cloudGeo.setAttribute('aC', new T.BufferAttribute(C, 3)); cloudGeo.setAttribute('aQ', new T.BufferAttribute(Q, 2)); cloudGeo.setAttribute('aR', new T.BufferAttribute(Rr, 4));
  cloudGeo.setAttribute('position', new T.BufferAttribute(C, 3));
  cloudGeo.setIndex(new T.BufferAttribute(new Uint32Array(n * 6), 1));
  sortClouds(true);
}
const camDir = new T.Vector3();
let lastSort = '';
function sortClouds(force) {
  const key = camera.position.toArray().map(v => v.toFixed(1)).join();
  if (!force && key === lastSort) return; lastSort = key;
  camera.getWorldDirection(camDir);
  const cp = camera.position, order = puffs.map((p, i) => [i, (p.x - cp.x) * camDir.x + (p.y - cp.y) * camDir.y + (p.z - cp.z) * camDir.z]).sort((a, b) => b[1] - a[1]);
  const idx = cloudGeo.index.array;
  order.forEach(([i], k) => { const v = i * 4; idx.set([v, v + 1, v + 2, v, v + 2, v + 3], k * 6); });
  cloudGeo.index.needsUpdate = true;
}
function showClouds(on) { cloudsOn = on; clouds.visible = on; terrU.uClS.value = on ? 0.5 : 0; $('#cloudBtn').checked = on; dirty = true; }

/* ---------- Beschriftungen ---------- */
const labels = $('#labels');
const L = [];
function mkLabel(html, cls, get, extra) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const o = Object.assign({ d, get }, extra || {}); L.push(o); return o; }
for (const a of AIR) {
  const full = `${a.name}<small>${a.cls}${a.mil ? ' · military' : ''} · ${lim(a.lo, a.hi)}${a.hx ? ' · HX' : ''}</small>`;
  const short = a.kind === 'ctr' ? full : `<b>${a.short}</b> ${fmtFt(a.lo)}`;
  a.lbl = mkLabel(`<span class="f">${full}</span><span class="s">${short}</span>`, 'vol', () => new T.Vector3(a.at[0], a.kind === 'ctr' ? yOf(a.id === 'LSZH' ? 3000 : 6000) : yOf(a.lo) + 0.2, -a.at[1]), { a });
  a.lbl.d.style.setProperty('--c', COL[a.cls]);
}
const aptLbl = Z.apt.map(p => { const o = mkLabel(p.big ? `Zurich airport<small>LSZH · ${APT_FT} ft</small>` : `${p.name} <i>${p.icao}</i>`, p.big ? 'big' : 'apt', () => new T.Vector3(p.x, terrM(p.x, p.n) * 0.001 * EX + (p.big ? 0.9 : 0.05), -p.n), { apt: p }); return o; });
const CITIES = [['Zürich', -0.35, -9.04], ['Winterthur', 13.18, 4.72], ['Baden', -18.06, 1.45], ['Schaffhausen', 6.08, 26.64], ['Zug', -2.0, -32.5], ['Rapperswil', 20.84, -25.41], ['Aarau', -37.91, -7.72],
  ['Konstanz', 46.84, 23.33], ['St. Gallen', 62.57, -2.53], ['Frauenfeld', 26.25, 11.04], ['Wil', 37.44, 0.98], ['Uster', 13.24, -12.15]];
CITIES.forEach(([t, x, n]) => mkLabel(t, 'city', () => new T.Vector3(x, terrM(x, n) * 0.001 * EX + 0.05, -n), { city: true }));
const egLbl = [mkLabel('Class E<small>from 2000 ft above ground</small>', 'vol', () => new T.Vector3(-56, yOf(terrFt(-56, 33) + 2000) + 0.9, -33), { sheet: 'E' }), mkLabel('Class G<small>ground to 2000 ft above ground</small>', 'vol', () => new T.Vector3(-56, yOf(terrFt(-56, 33) + 1000), -29), { sheet: 'G' })];
egLbl[0].d.style.setProperty('--c', COL.E); egLbl[1].d.style.setProperty('--c', COL.G);
const upLbl = mkLabel('Class C above FL100<small>Swiss control area · Swiss Radar</small>', 'vol', () => new T.Vector3(-45, yOf(14500), -36), { up: true }); upLbl.d.style.setProperty('--c', COL.C);
// Höhenskala
const SCALE = [0, 3000, 4500, 5500, 7500, 10000, 19500];
const scaleMat = new T.LineBasicMaterial({ color: 0x33404f });
const scaleLine = new T.LineSegments(new T.BufferGeometry(), scaleMat); scene.add(scaleLine);
let scaleAt = [X0, 0];
const scaleLbls = SCALE.map(ft => mkLabel(ft === 0 ? 'MSL' : fmtFt(ft), 'alt', () => new T.Vector3(scaleAt[0], yOf(ft), scaleAt[1]), { scale: true, ft }));
function placeScale() {
  const top = upMesh.visible ? 19500 : 10000, [x, z] = scaleAt, pts = [new T.Vector3(x, 0, z), new T.Vector3(x, yOf(top), z)];
  for (const ft of SCALE) if (ft <= top) pts.push(new T.Vector3(x, yOf(ft), z), new T.Vector3(x - 1.4, yOf(ft), z));
  scaleLine.geometry.dispose(); scaleLine.geometry = new T.BufferGeometry().setFromPoints(pts);
}

/* ---------- Flugzeug, Flüge ---------- */
function makePlane(fin) {
  const g = new T.Group(), white = new T.MeshLambertMaterial({ color: 0xf2f4f7 }), acc = new T.MeshLambertMaterial({ color: fin });
  const body = new T.Mesh(new T.CylinderGeometry(0.075, 0.06, 1.1, 14), white); body.rotation.z = Math.PI / 2; g.add(body);
  const nose = new T.Mesh(new T.SphereGeometry(0.075, 14, 10), white); nose.scale.set(2, 1, 1); nose.position.x = 0.55; g.add(nose);
  const tc = new T.Mesh(new T.ConeGeometry(0.06, 0.32, 14), white); tc.rotation.z = Math.PI / 2; tc.position.x = -0.71; g.add(tc);
  const flat = (pts, depth, mat, y) => { const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }), mat); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
  g.add(flat([[0.26, 0], [-0.1, 0.8], [-0.24, 0.8], [-0.1, 0], [-0.24, -0.8], [-0.1, -0.8]], 0.025, white, -0.01));
  g.add(flat([[-0.58, 0], [-0.74, 0.3], [-0.84, 0.3], [-0.78, 0], [-0.84, -0.3], [-0.74, -0.3]], 0.02, white, 0.02));
  const fs = new T.Shape([new T.Vector2(-0.56, 0.04), new T.Vector2(-0.78, 0.36), new T.Vector2(-0.88, 0.36), new T.Vector2(-0.82, 0.04)]);
  const fm = new T.Mesh(new T.ExtrudeGeometry(fs, { depth: 0.022, bevelEnabled: false }), acc); fm.position.z = -0.011; g.add(fm);
  return g;
}
const plane = makePlane(0xd6246e); plane.visible = false; scene.add(plane);
/* VMC-Zylinder: 1500 m waagrecht, 1000 ft senkrecht um das Flugzeug */
const vmcG = new T.Group(); vmcG.visible = false; scene.add(vmcG);
const vmcSide = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 1, 72, 1, true), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color(0x2f6fe4) } }, transparent: true, depthWrite: false, side: T.DoubleSide,
  vertexShader: 'varying vec3 vN; varying vec3 vW;\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * vec3(normal.x, 0.0, normal.z)); gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; varying vec3 vN; varying vec3 vW;\nvoid main(){ float r = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))); gl_FragColor = vec4(uC, 0.05 + 0.42 * r * r * r); }' }));
vmcSide.renderOrder = 7; vmcG.add(vmcSide);
const vmcCap = new T.Mesh(new T.CircleGeometry(1.5, 72), new T.MeshBasicMaterial({ color: 0x2f6fe4, transparent: true, opacity: 0.05, depthWrite: false, side: T.DoubleSide }));
vmcCap.rotation.x = -Math.PI / 2; vmcCap.position.y = 0.5; vmcCap.renderOrder = 7; vmcG.add(vmcCap);
const vmcLineMat = new T.LineBasicMaterial({ color: 0x2f6fe4, transparent: true, opacity: 0.95 });
{ const ring = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * Math.PI * 2; ring.push(new T.Vector3(Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5)); }
  for (const y of [-0.5, 0.5]) { const l = new T.Line(new T.BufferGeometry().setFromPoints(ring), vmcLineMat); l.position.y = y; l.renderOrder = 8; vmcG.add(l); }
  const dim = new T.LineSegments(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(1.5, 0, 0), new T.Vector3(0, 0, 0), new T.Vector3(0, 0.5, 0)]), new T.LineBasicMaterial({ color: 0x1d4fb8, transparent: true, opacity: 0.95 }));
  dim.renderOrder = 8; vmcG.add(dim); }
const vmcLbl = [mkLabel('1500 m', 'dim', () => vmcG.localToWorld(new T.Vector3(0.75, 0, 0)), { vmc: true }), mkLabel('1000 ft', 'dim', () => vmcG.localToWorld(new T.Vector3(0, 0.25, 0)), { vmc: true })];
const FLIGHTS = {
  vfr: { name: 'VFR from Fricktal-Schupfart to Schaffhausen', rules: 'vfr', color: 0xe0337f,
    pts: [[-45.13, 5.17, 1790], [-42.5, 5.6, 3000], [-39.5, 6.2, 4500], [-35.0, 7.2, 5000], [-31.0, 8.2, 5000], [-25.5, 10.0, 3200], [-19.6, 13.0, 2800], [-16.0, 15.6, 2500], [-10.0, 20.0, 2500], [-5.5, 23.5, 2500], [-3.2, 25.0, 2000], [-1.97, 25.79, 1530]],
    legs: [
      { w: 0, t: 'Take-off at Fricktal-Schupfart', b: 'Class G from the ground up to 2000 ft above ground. No clearance; Zurich Information gives flight information on request. Above the aerodrome TMA 5B starts at 6500 ft.' },
      { w: 1, t: 'Climbing into class E', b: 'About 2000 ft above the ground the aircraft enters class E. As VFR you need no clearance, but now 1500 m and 1000 ft from cloud apply (the blue cylinder).' },
      { w: 3, t: 'Cruise below the TMA', b: 'TMA 4B starts at 5500 ft, so the flight cruises at 5000 ft. The cloud to the left has its base at 6000 ft: exactly the 1000 ft the rules ask for.' },
      { w: 4, t: 'Descend before TMA 2B', b: 'Ahead, the TMA floor steps down to 3500 ft. Descend in time, before the boundary, and keep away from the hills below.' },
      { w: 6, t: 'Under TMA 1: the squeeze', b: 'Here the floor is only 3000 ft and the ground about 1300 ft. Class G reaches up to the TMA. Fly 2500 ft with the current QNH and a margin below the TMA.' },
      { w: 10, t: 'Into Schaffhausen', b: 'Further north the floor rises to 4500 ft. Join the circuit and land at Schaffhausen, 1519 ft.' } ] },
  dep: { name: 'IFR departure from Zurich runway 32', rules: 'ifr', color: 0xf07a1a,
    pts: [[1.235, 0.366, 1416], [-0.29, 1.95, 1416], [-2.935, 4.68, 3000], [-7.1, 9.0, 5000], [-11.5, 11.0, 6000], [-20, 10, 7500], [-35, 8, 9500], [-48, 6, 11000], [-62, 4, 13000]],
    legs: [
      { w: 0, t: 'Take-off runway 32', b: 'Zurich Tower clears the flight for take-off. In the CTR (class D) IFR flights are separated from other IFR flights and get traffic information on VFR flights.' },
      { w: 2, t: 'Contact Zurich Departure', b: 'Soon after take-off the tower hands the flight over to Zurich Departure, still inside the control zone.' },
      { w: 3, t: 'Into the TMA', b: 'Above 4500 ft the flight is in TMA sector 3A, class C: now it is separated from all IFR and VFR flights.' },
      { w: 5, t: 'Climbing through the sectors', b: 'Turning west, the flight passes the sectors 1, 2B and 4B. Their floors are far below: it stays in controlled airspace all the time.' },
      { w: 6, t: 'Passing FL100', b: 'At FL100 the TMA ends and the Swiss control area (class C) begins. Swiss Radar takes over.' } ] },
  arr: { name: 'IFR arrival: ILS approach runway 14', rules: 'ifr', color: 0x14a37f,
    pts: [[30, 40, 12000], [12, 32, 10000], [-8, 26, 7000], [-20, 22, 5000], [-14.68, 17.37, 4900], [-7.86, 10.06, 3184], [-4.45, 6.41, 2325], [-1.04, 2.75, 1466], [0, 1.66, 1416]],
    legs: [
      { w: 0, t: 'Descending with Swiss Radar', b: 'Above FL100 the flight is in the Swiss control area, class C. Swiss Radar clears it down towards the TMA.' },
      { w: 1, t: 'Zurich Arrival', b: 'Entering the TMA below FL100. Zurich Arrival vectors the flight around to the north-west for the approach to runway 14. Class C sets no speed limit for IFR flights; the speeds come from the arrival procedure and from ATC.' },
      { w: 3, t: 'Intercepting the localizer', b: 'At 5000 ft in TMA 1 the flight turns onto the final course 136°. The TMA keeps the whole approach inside class C.' },
      { w: 4, t: 'Final approach on the glide path', b: 'From the final approach point (about 4900 ft) the flight follows the 3° glide path down into the control zone.' },
      { w: 5, t: 'Zurich Tower', b: 'In the CTR (class D) the flight talks to Zurich Tower, which gives the landing clearance.' } ] },
};
const fl = { id: null, t: 0, play: false };
let routeTube = null, routeCurtain = null;
const curtMat = new T.ShaderMaterial({ uniforms: share({ uC: { value: new T.Color() } }, 'uClip', 'uClipOn'), transparent: true, depthWrite: false, side: T.DoubleSide, extensions: { derivatives: true },
  vertexShader: 'attribute float aT; varying float vT; varying vec3 vW;\nvoid main(){ vT = aT; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform vec3 uC;\n${CLIP_FS}varying float vT; varying vec3 vW;\nvoid main(){ ${clipTest('vW')} vec3 nn = normalize(cross(dFdx(vW), dFdy(vW))); float f = abs(dot(nn, normalize(cameraPosition - vW)));
  gl_FragColor = vec4(uC, 0.26 * (1.0 - 0.75 * vT) * smoothstep(0.06, 0.4, f)); }` });
const tubeMat = new T.MeshBasicMaterial({ color: 0xffffff });
const pt3 = p => new T.Vector3(p[0], yOf(p[2]), -p[1]);
function buildRoute() {
  for (const m of [routeTube, routeCurtain]) if (m) { scene.remove(m); m.geometry.dispose(); }
  routeTube = routeCurtain = null;
  if (!fl.id) return;
  const F = FLIGHTS[fl.id], curve = new T.CatmullRomCurve3(F.pts.map(pt3), false, 'centripetal');
  fl.curve = curve;
  const div = (F.pts.length - 1) * 60, Ls = curve.getLengths(div);
  fl.wt = F.pts.map((p, i) => Ls[i * 60] / Ls[div]);
  tubeMat.color.set(F.color); tubeMat.clippingPlanes = clipList();
  routeTube = new T.Mesh(new T.TubeGeometry(curve, 500, 0.06, 6, false), tubeMat); routeTube.renderOrder = 4; scene.add(routeTube);
  const P = [], A = [], I = [], m = 260;
  for (let i = 0; i <= m; i++) { const p = curve.getPointAt(i / m), g = terrM(p.x, -p.z) * 0.001 * EX; P.push(p.x, p.y, p.z, p.x, Math.min(g, p.y), p.z); A.push(0, 1); if (i < m) { const a = 2 * i; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setAttribute('aT', new T.Float32BufferAttribute(A, 1)); cg.setIndex(I);
  curtMat.uniforms.uC.value.set(F.color);
  routeCurtain = new T.Mesh(cg, curtMat); routeCurtain.renderOrder = 4; routeCurtain.frustumCulled = false; scene.add(routeCurtain);
}
function flightState(t) {
  const p = fl.curve.getPointAt(t), d = fl.curve.getTangentAt(t);
  return { p, d, x: p.x, n: -p.z, ft: p.y / (FT * EX) };
}
const tlk = (as, rules, fid, ft) => {
  const a = as.a;
  if (rules === 'vfr') {
    if (a && a.id === 'LSZH') return 'Zurich Tower · clearance needed';
    if (a && a.grp === 'zh') return 'Zurich ATC · clearance needed';
    if (a) return 'Dübendorf (military) · clearance needed when active';
    if (as.cls === 'C') return 'Swiss Radar · clearance needed';
    if (as.cls === 'E') return 'No call required · Zurich Information on request';
    return 'Zurich Information on request';
  }
  if (a && a.id === 'LSZH') return fid === 'dep' && ft > APT_FT + 1200 ? 'Zurich Departure' : 'Zurich Tower';
  if (a && a.grp === 'zh') return fid === 'arr' ? 'Zurich Arrival' : 'Zurich Departure';
  if (a) return 'Dübendorf (military)';
  return as.cls === 'C' ? 'Swiss Radar' : 'Zurich ATC';
};
const planeLbl = mkLabel('', 'plane', () => plane.position.clone(), { plane: true });
const fmtAlt = ft => ft >= 7000 ? 'FL' + String(Math.round(ft / 100)).padStart(3, '0') : Math.round(ft / 50) * 50 + ' ft';
let hudKey = '';
function hud(st) {
  const F = FLIGHTS[fl.id], rules = F.rules, as = airspaceAt(st.x, st.n, st.ft), c = CLS[as.cls], ix = rules === 'ifr' ? 0 : 1;
  const v = vmc(st.ft, as.cls, as.t), yes = x => x ? '<span class="yes">Yes</span>' : '<span class="no">No</span>';
  const agl = Math.max(0, st.ft - as.t), spd = st.ft < 10000 && c.spd[ix];
  const html = `<h4><span class="cls" style="--c:${COL[as.cls]}">${as.cls}</span>${as.name}${as.a && as.a.hx ? ' (HX)' : ''}</h4>
    <dl><dt>Altitude</dt><dd>${fmtAlt(st.ft)}</dd><dt>Above ground</dt><dd>${Math.round(agl / 50) * 50} ft</dd>
    <dt>${rules.toUpperCase()} clearance</dt><dd>${yes(c.clr[ix])}</dd>
    <dt>Radio</dt><dd>${yes(c.radio[ix])}</dd>
    ${'CD'.includes(as.cls) ? '<dt>Transponder</dt><dd><span class="yes">Yes</span></dd>' : ''}
    <dt>Speed limit</dt><dd>${spd ? '250 kt IAS' : 'None'}</dd>
    ${rules === 'vfr' ? `<dt>Visibility</dt><dd>${v.vis}</dd><dt>From cloud</dt><dd>${v.cloud}</dd>` : `<dt>Separated from</dt><dd>${c.sep.split(';')[0]}</dd>`}
    <dt>Talk to</dt><dd>${tlk(as, rules, fl.id, st.ft)}</dd></dl>`;
  if (html !== hudKey) { $('#hud').innerHTML = html; hudKey = html; }
  $('#hud').hidden = false;
  planeLbl.d.textContent = rules.toUpperCase() + ' · ' + fmtAlt(st.ft);
  vmcG.visible = $('#vmcBox').checked && rules === 'vfr' && v.box;
  let li = 0; F.legs.forEach((l, i) => { if (fl.t >= fl.wt[l.w] - 0.002) li = i; });
  $$('#legs li').forEach((el, i) => el.classList.toggle('on', i === li));
  hiOnly(lesHi || (as.a ? [as.a.id] : [as.v.id]), true);
}
function placeFlight() {
  if (!fl.id) { plane.visible = false; vmcG.visible = false; $('#hud').hidden = true; planeLbl.d.style.visibility = 'hidden'; return; }
  const st = flightState(fl.t);
  plane.visible = !(clipOn && clipPlane.distanceToPoint(st.p) < -1.2);
  plane.position.copy(st.p);
  { const d = st.d, hz = Math.hypot(d.x, d.z) || 1e-6; plane.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y * Math.min(EX, 2) / EX, hz), 'YZX'); }
  vmcG.position.copy(st.p); vmcG.scale.set(1, yOf(2000), 1); { const h = st.d.clone().setY(0).normalize(); vmcG.rotation.y = Math.atan2(-h.z, h.x); } vmcG.updateMatrixWorld();
  $('#pos').value = Math.round(fl.t * 1000); $('#posOut').textContent = Math.round(fl.t * 100) + ' %';
  hud(st);
  if ($('#follow').checked && !tw) { const off = camera.position.clone().sub(controls.target); controls.target.copy(st.p); camera.position.copy(st.p).add(off.setLength(Math.min(off.length(), 26))); }
}
function setFlight(id, t) {
  fl.id = id; fl.play = false; $('#playBtn').textContent = 'Play';
  $$('#flightSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === id));
  buildRoute();
  fl.t = typeof t === 'string' ? fl.wt[+t.slice(1)] : t || 0;
  $('#legs').innerHTML = id ? FLIGHTS[id].legs.map((l, i) => `<li data-i="${i}"><span class="chipc" style="--c:var(--ar-primary);color:var(--ar-ptext)">${i + 1}</span><span><b>${l.t}</b>${l.b}</span></li>`).join('') : '';
  $$('#legs li').forEach(li => li.addEventListener('click', () => { lesHi = null; fl.t = fl.wt[FLIGHTS[fl.id].legs[+li.dataset.i].w] + 0.004; placeFlight(); dirty = true; }));
  if (!id) hiOnly(null, true);
  placeFlight(); dirty = true;
}

/* ---------- Hervorheben, Auswahl ---------- */
let hiSet = null, sel = null;
const isHi = id => !!hiSet && hiSet.includes(id);
function applyLook() {
  const k = OP / 0.45 * (clipOn ? 0.45 : 1), dk = U.uDark.value, lt = 1 - dk, any = !!(hiSet || sel);
  for (const a of AIR) {
    const strong = isHi(a.id) || sel === a, dim = any && !strong;
    a.mesh.visible = a.on;
    const base = (a.kind === 'ctr' ? 0.24 : a.grp === 'dub' ? 0.2 : 0.17) * (1 + 0.25 * lt);
    a.mat.uniforms.uA.value = base * k * (dim ? 0.25 : strong ? 1.8 : 1);
    a.mat.uniforms.uBand.value = dim ? 0.15 : strong ? 1.1 : 0.85;
    a.mat.uniforms.uTopA.value = (dim ? 0.02 : strong ? 0.13 : 0.06 + 0.03 * lt) * k;
    a.mat.uniforms.uHatch.value = strong ? 1 : 0;
    a.emat.opacity = (dim ? 0.1 : strong ? 0.95 : 0.72) * (clipOn ? 0.2 : 1);
    a.emat.clippingPlanes = clipList();
    a.lbl.d.classList.toggle('sel', sel === a);
    a.lbl.d.classList.toggle('cmp', !(strong || a.kind === 'ctr'));
    for (const c of a.caps || []) { c.visible = a.on; c.material.opacity = c.isLine ? (dim ? 0.2 : 0.95) : (dim ? 0.12 : strong ? 0.8 : 0.62); }
  }
  const upStrong = isHi('UP') || sel === VIRT.UP;
  upMesh.visible = VIRT.UP.on || upStrong;
  upMat.uniforms.uA.value = 0.08 * k * (upStrong ? 1.8 : 1); upMat.uniforms.uTopA.value = 0.04;
  upEdges.material.clippingPlanes = clipList();
  const gMode = isHi('G') || sel === VIRT.G, eMode = isHi('E') || sel === VIRT.E;
  sheet.visible = (sheetOn || ((gMode || eMode) && !fl.id)) && !clipOn;
  shMat.uniforms.uC.value.set(gMode && !eMode ? COL.G : COL.E);
  shMat.uniforms.uA.value = (gMode || eMode) ? 0.6 : 0.45;
  terrU.uG.value = gMode && !eMode && !clipOn ? 0.14 : 0;
  capGMat.opacity = gMode ? 0.8 : any ? 0.2 : 0.6; capEMat.opacity = eMode ? 0.66 : any ? 0.14 : 0.42; capUMat.opacity = upStrong ? 0.5 : 0.16;
  for (const c of capG.children) if (c.userData.up) c.visible = upMesh.visible;
  scaleMat.clippingPlanes = clipList(); tubeMat.clippingPlanes = clipList();
  placeScale();
  dirty = true;
}
function hiOnly(ids, quiet) { const n = ids && ids.length ? ids : null; if (quiet && JSON.stringify(n) === JSON.stringify(hiSet)) return; hiSet = n; applyLook(); }
function showUpper(on) { VIRT.UP.on = on; $('#upperBtn').checked = on; const r = $('#alist input[data-id=UP]'); if (r) r.checked = on; applyLook(); }
function showSheet(on) { sheetOn = on; $('#sheetBtn').checked = on; applyLook(); }
function select(o) {
  sel = o || null; applyLook();
  $$('.arow').forEach(r => r.classList.toggle('sel', !!o && r.dataset.id === o.id));
  const box = $('#info');
  if (!o) { box.innerHTML = ''; return; }
  const c = CLS[o.cls], yn = v => v ? 'Yes' : 'No';
  const limits = o.ring ? `<div><dt>Lower limit</dt><dd>${fmtFt(o.lo)}</dd></div><div><dt>Upper limit</dt><dd>${fmtFt(o.hi)}</dd></div>` : `<div><dt>Limits</dt><dd>${o.lim}</dd></div>`;
  box.innerHTML = `<div class="card"><h2><span class="chipc" style="--c:${COL[o.cls]}">${o.cls}</span>${o.name}</h2><p>${o.d}</p><dl class="facts">${limits}
    <div><dt>Clearance IFR / VFR</dt><dd>${yn(c.clr[0])} / ${yn(c.clr[1])}</dd></div><div><dt>Radio IFR / VFR</dt><dd>${yn(c.radio[0])} / ${yn(c.radio[1])}</dd></div><div><dt>Separation</dt><dd>${c.sep}</dd></div>
    ${o.hx ? '<div><dt>Active</dt><dd>HX: at irregular times</dd></div>' : ''}${o.mil ? '<div><dt>Active</dt><dd>During military flying</dd></div>' : ''}</dl></div>`;
}
function buildList() {
  const row = (o, cb) => `<div class="arow" data-id="${o.id}"><button type="button" data-id="${o.id}"><span class="chipc" style="--c:${COL[o.cls]}">${o.cls}</span><span class="nm">${o.name}${o.hx ? ' <i>HX</i>' : ''}</span><small>${o.ring ? lim(o.lo, o.hi) : o.lim}</small></button>${cb ? `<input type="checkbox" data-id="${o.id}" aria-label="Show ${o.name}" ${o.on ? 'checked' : ''}>` : '<span></span>'}</div>`;
  const zh = AIR.filter(a => a.grp === 'zh').sort((a, b) => a.lo - b.lo || a.sec.localeCompare(b.sec));
  $('#alist').innerHTML = `<p class="lgrp">Control zones</p>${CTRS.map(a => row(a, 1)).join('')}<p class="lgrp">TMA Zurich · class C · ${zh.length} sectors</p>${zh.map(a => row(a, 1)).join('')}<p class="lgrp">Dübendorf · military · class D</p>${AIR.filter(a => a.grp === 'dub').map(a => row(a, 1)).join('')}<p class="lgrp">Around them</p>${row(VIRT.E)}${row(VIRT.G)}${row(VIRT.UP, 1)}`;
  $('#cnt').textContent = AIR.length;
  const find = id => AID[id] || VIRT[id];
  $$('#alist button').forEach(b => b.addEventListener('click', () => { const o = find(b.dataset.id); if (o.ring && !o.on) { o.on = true; b.parentNode.querySelector('input').checked = true; } select(sel === o ? null : o); }));
  $$('#alist input').forEach(i => i.addEventListener('change', () => { const o = find(i.dataset.id); o.on = i.checked; if (o === VIRT.UP) $('#upperBtn').checked = i.checked; if (!o.on && sel === o) select(null); applyLook(); }));
  $('#classTable').innerHTML = classTable();
}

/* ---------- Kamera, Schnitt, Überhöhung ---------- */
const VIEWS = {
  over: [[30, 80, 115], [2, 2, -2]], side: [[-3, 7.9, 74.6], [-3, 4.8, 0], 10], top: [[2, 205, 0.01], [2, 0, -1]],
  ctr: [[21, 10, 37], [-1, 3, -1]], pilot: null,
  sq: [[-13, 5.4, 7.2], [-13, 3.9, -20], 10],
};
let tw = null, exTouched = false;
const CHASE = { back: 9, side: 3, up: 1.6, ahead: 3, dy: -0.3 };
function go(id, cam) {
  let p, t;
  if (id === 'pilot') {
    if (!fl.id) setFlight('vfr', 'w3');
    const c = Object.assign({}, CHASE, cam || {}), st = flightState(fl.t), d = st.d.clone().setY(0).normalize(), r = new T.Vector3(-d.z, 0, d.x);
    p = st.p.clone().addScaledVector(d, -c.back).addScaledVector(r, c.side).add(new T.Vector3(0, c.up, 0));
    t = st.p.clone().addScaledVector(d, c.ahead).add(new T.Vector3(0, c.dy, 0));
  } else if (id === 'route') {
    if (!fl.id) setFlight('vfr', 0);
    if (!exTouched && EX !== 4) setExag(4);
    const b = new T.Box3().setFromPoints(FLIGHTS[fl.id].pts.map(pt3)), sz = b.getSize(new T.Vector3()), r = Math.max(sz.x, sz.z, 14);
    t = b.getCenter(new T.Vector3()); t.y *= 0.5;
    const asp = stage.clientWidth / Math.max(1, stage.clientHeight);
    p = t.clone().add(new T.Vector3(0.18, 0.9, 1).normalize().multiplyScalar(r * (asp < 1 ? 2.2 : 1.45)));
  } else {
    const v = VIEWS[id]; if (!v) return;
    if (!exTouched) { const want = v[2] || (id === 'side' ? 7 : 4); if (want !== EX) setExag(want); }
    const s = EX / 4; p = new T.Vector3(v[0][0], v[0][1] * (id === 'side' || v[2] ? s : 1), v[0][2]); t = new T.Vector3(v[1][0], v[1][1] * s, v[1][2]);
    const asp = stage.clientWidth / Math.max(1, stage.clientHeight), far = asp < 1 ? 1.8 : asp < 1.3 ? 1.25 : 1;
    p.sub(t).multiplyScalar(far).add(t);
  }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p, t1: t, s: performance.now(), d: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1100 };
  $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
}
function setCut(x, at, sx) {
  clipOn = x !== 'off'; cutAt = at || 0;
  if (x === 'ns') clipPlane.set(new T.Vector3(0, 0, -1), -cutAt); else if (x === 'ew') clipPlane.set(new T.Vector3(-1, 0, 0), cutAt);
  U.uClip.value.set(clipPlane.normal.x, clipPlane.normal.y, clipPlane.normal.z, clipPlane.constant); U.uClipOn.value = clipOn ? 1 : 0;
  scaleAt = x === 'off' ? [X0, 0] : x === 'ew' ? [cutAt, -(sx ?? N0 + 6)] : [sx ?? -40, -cutAt];
  capMode = x; buildCaps();
  $$('#cutSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === x));
  applyLook(); if (fl.id) placeFlight();
}
function setExag(x) {
  EX = x; $('#exag').value = x; $('#exagOut').textContent = x + ' ×';
  setTerrainY(); buildSkirt(); placeVolumes(); placeSheet(); buildClouds(); placeScale(); buildCaps(); applyLook();
  if (fl.id) { const t = fl.t; buildRoute(); fl.t = t; placeFlight(); }
  dirty = true;
}

/* ---------- Lektionen ---------- */
const LESSONS = [
  { g: 'The structure' },
  { t: 'Reading the model', s: 'The real airspace around Zurich',
    b: '<p>This is the real airspace around Zurich airport, built from the official data of the Federal Office of Civil Aviation (FOCA) with the terrain and aerial images of swisstopo. The area is 140 km wide and 96 km deep, from Olten in the west to St. Gallen in the east.</p><ul><li>Each <b>block</b> is a volume of airspace between a lower and an upper limit; its <b>colour</b> shows the class.</li><li>Heights are <b>stretched</b>, four times in the 3D views and ten times in the cross-sections, so the thin layers stay visible (View → Vertical exaggeration).</li><li>Limits are in feet above mean sea level (ft) or flight levels (FL). <b>GND</b> means the airspace starts at the ground.</li></ul>',
    x: 'Vertical limits use three references: ft AMSL (altitude with QNH), ft AGL or GND (height above the ground) and flight levels (standard pressure 1013.25 hPa). The transition altitude in Switzerland is 7000 ft.',
    set: { view: 'over' },
    q: { q: 'What does «GND» or «SFC» mean as a lower limit?', a: ['The airspace starts at the ground', 'The airspace starts at sea level', 'The lower limit is a flight level'], c: 0, why: 'GND or SFC: the airspace reaches down to the ground, like a control zone.' } },
  { t: 'Controlled and uncontrolled', s: 'Switzerland uses four classes',
    b: '<p><b>Controlled airspace</b> is airspace in which air traffic control is provided: in Switzerland the classes <b>C, D and E</b>. <b>Uncontrolled airspace</b> is class <b>G</b>: no clearances, only flight information on request.</p><p>Of the seven ICAO classes Switzerland uses only these four: G near the ground, E above it, D in most control zones, C in the busy terminal areas of Zurich and Geneva and above FL100.</p>',
    x: 'Controlled airspace: classes A to E. Uncontrolled: F and G. Class F is rare in Europe.',
    set: { view: 'side', cut: 'ns' },
    q: { q: 'Which of these classes is controlled airspace?', a: ['E', 'F', 'G'], c: 0, why: 'A to E are controlled. In class E the control service covers IFR flights; VFR flights may fly there without a clearance.' } },
  { t: 'Classes A to G', s: 'Who is allowed, who is separated',
    b: '<p>The class decides which flights may enter, whether they need a clearance and radio, and from whom ATC separates them (SERA Appendix 4).</p><div id="clsInLesson"></div>',
    x: 'A memory aid: from A to G the service gets less. A: IFR only. B: everyone separated. C: IFR separated from everyone. D: IFR from IFR. E: VFR without clearance. F: advisory. G: information only.',
    set: { view: 'over' },
    q: { q: 'In which class are IFR flights separated only from other IFR flights, while VFR flights need a clearance and get traffic information?', a: ['Class C', 'Class D', 'Class E'], c: 1, why: 'Class D: clearance and radio for all, IFR separated from IFR only. In C, IFR is also separated from VFR; in E, VFR needs no clearance.' } },
  { g: 'Around Zurich' },
  { t: 'Control zone Zurich (CTR)', s: 'Class D from the ground to 4500 ft',
    b: '<p>The <b>CTR Zurich</b> reaches from the <b>ground up to 4500 ft</b> and is <b>class D</b>. It reaches about 15 km out from the airport, along the approach and departure paths of the runways 10/28, 14/32 and 16/34.</p><p>Every flight needs a <b>clearance from Zurich Tower</b> before it enters, also a VFR flight. When the weather is below VMC, the tower can allow a <b>special VFR</b> flight: at least 1500 m flight visibility, a ceiling of at least 600 ft, clear of cloud, in sight of the surface and at 140 kt or less.</p>',
    x: 'A control zone starts at the surface. ICAO Annex 11: it extends at least 5 NM (9.3 km) from the centre of the aerodrome in the directions from which approaches may be made.',
    set: { view: 'ctr', hi: ['LSZH'] },
    q: { q: 'What is the lower limit of a control zone?', a: ['The ground (surface)', '1000 ft above ground', 'The lower limit of the TMA'], c: 0, why: 'A control zone always starts at the surface; control areas like a TMA start at a height above the ground.' } },
  { t: 'Terminal area Zurich (TMA)', s: '17 sectors, class C, up to FL100',
    b: '<p>Around the control zone lies the <b>TMA Zurich</b>, class C, made of 17 sectors. All of them reach up to <b>FL100</b>, but their lower limits differ: <b>3000 ft</b> in the north-west, 3500 ft in the west, east and south-east, 4500 ft right on top of the CTR, and higher further out, up to 8500 ft.</p><p>This stepped shape, like an upside-down wedding cake, keeps climbing and descending IFR flights inside controlled airspace and leaves room for VFR flights underneath. Every flight in the TMA needs a <b>clearance</b>.</p>',
    x: 'A control area (CTA, TMA) never reaches down to the ground. Its lower limit is at least 200 m (700 ft) above the ground or water (ICAO Annex 11).',
    set: { view: 'side', hi: AIR.filter(a => a.grp === 'zh').map(a => a.id).concat('LSZH'), cut: 'ns' },
    q: { q: 'Why does the lower limit of the TMA rise with distance from Zurich?', a: ['IFR traffic is higher further out, and VFR gets room below', 'Radio coverage gets weaker with distance', 'The ground is always higher further out'], c: 0, why: 'The steps follow the climb and descent paths of the IFR traffic; below them VFR flights can fly in class G and E without a clearance.' } },
  { t: 'Class E', s: 'From 2000 ft above ground to FL100',
    b: '<p>Outside the control zones and the TMA, <b>class E</b> fills the controlled airspace from <b>2000 ft above ground</b> up to <b>FL100</b> (over the Alps up to FL130 or FL150). The violet grid shows where class E begins.</p><p>IFR flights need a clearance and are separated from each other. <b>VFR flights need no clearance</b>; Zurich Information gives flight information on request. An IFR flight may come out of the cloud next to you: see and avoid.</p>',
    x: 'Class E: IFR with clearance, separated from IFR. VFR without clearance, traffic information as far as practical. 250 kt below FL100 for all.',
    set: { view: 'over', hi: ['E'] },
    q: { q: 'A VFR flight in class E needs …', a: ['no clearance', 'a clearance, but no radio', 'a clearance and continuous radio'], c: 0, why: 'In class E VFR flights are not subject to an ATC clearance; ATC gives traffic information as far as practical.' } },
  { t: 'Class G', s: 'Uncontrolled, up to 2000 ft above ground',
    b: '<p><b>Class G</b> reaches from the ground up to <b>2000 ft (600 m) above ground</b> everywhere outside the control zones. So its top follows the terrain: higher over the hills, lower over the lakes and valleys.</p><p>Under a TMA sector with a lower floor, class G ends at the TMA: under TMA 1 it reaches only up to 3000 ft. In class G there is no clearance and no separation, only flight information.</p>',
    x: 'Class G low down (at or below 3000 ft AMSL or 1000 ft above ground, whichever is higher): 5 km visibility, clear of cloud and with the surface in sight. IFR needs radio, VFR does not (SERA).',
    set: { view: 'side', hi: ['G'], cut: 'ns' },
    q: { q: 'Up to which height does class G reach in Switzerland, outside the control zones?', a: ['2000 ft above ground, or the TMA floor if that is lower', '1000 ft above ground', 'FL100'], c: 0, why: 'Class G covers the lowest 600 m (2000 ft) above the ground; where a TMA starts lower, class G ends at the TMA.' } },
  { t: 'Above FL100', s: 'The Swiss control area, class C',
    b: '<p>Above the TMA, from <b>FL100</b>, the airspace over the Swiss Plateau is <b>class C</b>. Swiss Radar handles the en-route traffic there; VFR flights need a clearance as well.</p><p>Above <b>FL195</b> the airspace is class C too, and VFR flights are normally not permitted there.</p>',
    x: 'In the EU, VFR flights are not flown above FL195 (SERA), apart from exceptions the authority allows.',
    set: { view: 'over', hi: ['UP'], upper: true },
    q: { q: 'Which class starts at FL100 over the Swiss Plateau near Zurich?', a: ['C', 'E', 'G'], c: 0, why: 'At FL100 the TMA Zurich and the class E end; above them the Swiss control area is class C.' } },
  { t: 'Dübendorf and the HX sectors', s: 'Airspace that is not always active',
    b: '<p>South-east of the airport lies the military aerodrome <b>Dübendorf</b>. Its control zone reaches from the ground to FL100, its two TMA sectors start at 3500 ft and 5500 ft, all class D. These military airspaces are active during military flying.</p><p>The TMA Zurich has three special sectors to the south, <b>S1, S2 and S3</b>, marked <b>HX</b>: they are activated when they are needed. Check the status of such airspace before every flight, for example in the Daily Airspace Bulletin Switzerland (DABS).</p>',
    x: 'HX: no specific working hours. H24: continuous day and night. HJ: from sunrise to sunset.',
    set: { view: 'over', hi: ['LSMD', 'LSMD-1', 'LSMD-2', 'LSZH-S1', 'LSZH-S2', 'LSZH-S3'] },
    q: { q: 'What does «HX» mean for an airspace?', a: ['No specific working hours: active when needed', 'Active day and night', 'Active from sunrise to sunset'], c: 0, why: 'HX means no specific working hours. H24 is continuous, HJ is from sunrise to sunset.' } },
  { g: 'Close to the ground' },
  { t: 'The squeeze north of Zurich', s: 'Only 1700 ft between ground and TMA',
    b: '<p>North-west of Zurich the lower limit of TMA 1 is only <b>3000 ft</b>. The ground below is about 1100 to 1400 ft, so only about <b>1700 ft</b> of class G remain for VFR flights. A little too high and you are in class C without a clearance: an <b>airspace infringement</b>, a frequent safety problem around Zurich.</p><ul><li>Set the current <b>QNH</b>. Each hPa of error is about 30 ft: with the QNH set 10 hPa too low, the altimeter reads about 300 ft too low.</li><li>Plan a margin below the TMA floor and watch the rising ground.</li></ul>',
    x: 'Altimeter set too low: it reads too low, and you are higher than you think. About 30 ft per hPa near sea level.',
    set: { view: 'sq', hi: ['LSZH-1', 'LSZH-3B', 'LSZH-2A', 'G'], flight: 'vfr', t: 'w8', cut: 'ns', cutAt: 20, scaleX: -24.5 },
    q: { q: 'Your altimeter is set 10 hPa below the correct QNH. Where are you really?', a: ['About 300 ft higher than indicated', 'About 300 ft lower than indicated', 'Exactly at the indicated altitude'], c: 0, why: 'A setting that is too low makes the altimeter read too low: at an indicated 2800 ft you are already at about 3100 ft, inside TMA 1.' } },
  { g: 'Flying through' },
  { t: 'VMC minima', s: 'Visibility and distance from cloud',
    b: '<p>VFR flights must stay in visual meteorological conditions (SERA.5001):</p><ul><li><b>At and above FL100</b>: 8 km visibility, 1500 m horizontally and 1000 ft vertically from cloud</li><li><b>Below FL100</b>: 5 km visibility, 1500 m and 1000 ft from cloud</li><li><b>Class G at or below 3000 ft AMSL or 1000 ft above ground</b> (the higher): 5 km, clear of cloud and surface in sight</li></ul><p>The blue cylinder around the aircraft shows the 1500 m and 1000 ft. Here the flight cruises at 5000 ft in class E, and the nearest cloud has its base at 6000 ft.</p>',
    x: 'Below FL100: 5 km and 1500 m / 1000 ft from cloud in classes A to E, and in F and G above 3000 ft AMSL or 1000 ft above ground.',
    set: { view: 'pilot', hi: ['E'], flight: 'vfr', t: 'w3', cam: { back: 3.5, side: 9, up: 0.45, ahead: 1.6, dy: 0.55 } },
    q: { q: 'A VFR flight at 5000 ft in class E: how far from cloud must it stay?', a: ['1500 m horizontally and 1000 ft vertically', 'Clear of cloud with the surface in sight', '1000 m horizontally and 500 ft vertically'], c: 0, why: 'In class E the minima are 5 km visibility and 1500 m / 1000 ft from cloud at every height below FL100.' } },
  { t: '250 kt below FL100', s: 'Speed limit by class',
    b: '<p>Below FL100 the speed is limited to <b>250 kt IAS</b>:</p><ul><li>Class C: VFR flights only</li><li>Classes D, E, F and G: all flights</li><li>Classes A and B: no limit</li></ul><p>So in the CTR Zurich (D) the limit applies to everyone, in the TMA Zurich (C) only to VFR. Aircraft that cannot fly safely at this speed can be exempted.</p>',
    x: 'C: 250 kt for VFR only. D to G: for IFR and VFR. A and B: none.',
    set: { view: 'side', hi: ['LSZH', 'E', 'G'], cut: 'ns' },
    q: { q: 'For whom does the 250 kt limit apply in class C below FL100?', a: ['VFR flights only', 'IFR flights only', 'All flights'], c: 0, why: 'In class C, IFR flights are separated from all other traffic, so the limit applies only to VFR flights.' } },
  { t: 'A VFR flight under the TMA', s: 'Fricktal-Schupfart to Schaffhausen',
    b: '<p>The VFR flight climbs out of class G into class E, cruises at 5000 ft below TMA 4B and then steps down with the TMA floors: below 3500 ft before TMA 2B, below 3000 ft under TMA 1. It never needs a clearance, because it never enters the TMA or a control zone.</p><p>Use <b>Play</b> or drag the slider in <b>Fly</b>; the panel at the top right shows what applies at every point.</p>',
    x: 'Plan the vertical profile with the chart: every TMA floor along the route is a ceiling for a VFR flight without clearance.',
    set: { view: 'route', flight: 'vfr', t: 'w4', tab: 'fly' },
    q: { q: 'A VFR flight without clearance approaches a TMA sector with a lower limit of 3500 ft. What must it do?', a: ['Be below 3500 ft before the boundary', 'Call the tower when crossing 3500 ft', 'Nothing, VFR flights may enter class C freely'], c: 0, why: 'Class C needs a clearance for VFR flights too. Without one, the TMA floor is your ceiling.' } },
  { t: 'An IFR departure', s: 'Runway 32: Tower, Departure, Swiss Radar',
    b: '<p>The IFR flight departs runway 32 with a clearance from <b>Zurich Tower</b>, is handed over to <b>Zurich Departure</b> and climbs through the TMA sectors to FL100, where <b>Swiss Radar</b> takes over. From take-off to cruise it stays in controlled airspace and is always separated from other IFR flights, in class C also from VFR.</p>',
    x: 'IFR in class E: clearance and radio. IFR in class G: no clearance, but radio.',
    set: { view: 'route', flight: 'dep', t: 'w3', tab: 'fly' },
    q: { q: 'An IFR flight in class E needs …', a: ['a clearance and continuous radio', 'only a flight plan', 'nothing beyond the VMC minima'], c: 0, why: 'Class E is controlled airspace: IFR flights need an ATC clearance, continuous two-way radio and are separated from other IFR flights.' } },
  { t: 'An ILS approach', s: 'Runway 14 from the north-west',
    b: '<p>The arrival descends with <b>Swiss Radar</b>, enters the TMA below FL100 with <b>Zurich Arrival</b>, intercepts the localizer of runway 14 in TMA 1 and follows the 3° glide path into the control zone, where <b>Zurich Tower</b> clears it to land. The TMA sectors and the CTR are shaped so that the whole approach stays in controlled airspace.</p>',
    x: 'On a 3° glide path an aircraft descends about 300 ft per nautical mile (318 ft/NM).',
    set: { view: 'route', flight: 'arr', t: 'w4', tab: 'fly' },
    q: { q: 'At 5 NM from the threshold on a 3° glide path, how high above the threshold is the aircraft?', a: ['About 1600 ft', 'About 1000 ft', 'About 3000 ft'], c: 0, why: '318 ft per NM × 5 NM ≈ 1600 ft above the threshold.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1, lesHi = null;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.quiz').forEach(q => { const k = +q.closest('.lc').dataset.l, Q = lessonItems[k].q;
    q.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      q.querySelectorAll('button').forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
  const slot = $('#clsInLesson'); if (slot) slot.innerHTML = classTable();
}
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  select(null);
  VIRT.UP.on = !!s.upper; $('#upperBtn').checked = !!s.upper;
  setCut(s.cut || 'off', s.cutAt, s.scaleX);
  lesHi = null;
  if (s.flight) setFlight(s.flight, s.t); else if (fl.id) setFlight(null);
  if (s.flight && s.hi) lesHi = s.hi;
  hiOnly(s.hi);
  if (s.view) go(s.view, s.cam);
  if (s.tab) Rahmen.show(s.tab, true);
  const card = document.querySelector(`.lc[data-l="${k}"]`); if (card && !matchMedia('(max-width:820px)').matches) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* ---------- Info ---------- */
function buildInfo() {
  $('#specs').innerHTML = [['140 × 96 km', 'Area shown'], ['1416 ft', 'Zurich airport'], ['GND – 4500 ft', 'CTR Zurich (D)'], ['3000 ft – FL100', 'TMA Zurich (C), 17 sectors'], ['2000 ft AGL', 'Top of class G'], ['7000 ft', 'Transition altitude']].map(s => `<li><b>${s[0]}</b><span>${s[1]}</span></li>`).join('');
  $('#legend').innerHTML = [['C', 'Class C'], ['D', 'Class D'], ['E', 'Class E'], ['G', 'Class G']].map(([k, t]) => `<span><span class="chipc" style="--c:${COL[k]}">${k}</span>${t}</span>`).join('');
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { top: '#2f6fd0', hor: '#d3e2f1', bot: '#c2d1e1', sunC: '#fff3d6', glow: '#0a0806', fog: '#d0dff0', skyC: '#a9c9ec', cTop: '#ffffff', cBot: '#8f9db3', cSun: '#fff6e0', scale: 0x33404f, fogD: 0.0015 },
  dark: { top: '#040a1a', hor: '#2a3150', bot: '#141a2e', sunC: '#ffb27a', glow: '#7a3a1c', fog: '#232a45', skyC: '#33406a', cTop: '#c9d0e2', cBot: '#283046', cSun: '#ffcfa8', scale: 0xc7d2e0, fogD: 0.0019 },
};
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme() {
  const d = isDark(), th = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(th.top); skyU.uHor.value.set(th.hor); skyU.uBot.value.set(th.bot); skyU.uSunC.value.set(th.sunC); skyU.uGlow.value.set(th.glow);
  U.uFogC.value.set(th.fog); U.uFogD.value = th.fogD; U.uDark.value = d ? 1 : 0; terrU.uSkyC.value.set(th.skyC);
  cloudU.uTopC.value.set(th.cTop); cloudU.uBotC.value.set(th.cBot); cloudU.uSunC.value.set(th.cSun);
  scaleMat.color.set(th.scale);
  applyLook();
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Bedienung ---------- */
const ray = new T.Raycaster(), mouse = new T.Vector2();
function pick(ev) {
  const r = cv.getBoundingClientRect(); mouse.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const objs = AIR.filter(a => a.on).map(a => a.mesh); if (upMesh.visible) objs.push(upMesh);
  const hits = ray.intersectObjects(objs, false).filter(h => !clipOn || clipPlane.distanceToPoint(h.point) >= 0);
  const h = hits[0]; return h ? (h.object.userData.a || h.object.userData.v) : null;
}
let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; $('#hint').classList.add('gone'); });
cv.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const o = pick(e); select(o && o !== sel ? o : null); if (o) Rahmen.show('parts', true); });
cv.addEventListener('pointermove', e => { if (e.buttons) return; cv.classList.toggle('onpart', !!pick(e)); });
$$('#camSeg button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
$$('#cutSeg button').forEach(b => b.addEventListener('click', () => setCut(b.dataset.x)));
$$('#flightSeg button').forEach(b => b.addEventListener('click', () => { lesHi = null; setFlight(b.dataset.f, 0); }));
$('#playBtn').addEventListener('click', () => { lesHi = null; if (!fl.id) setFlight('vfr', 0); if (fl.t >= 1) fl.t = 0; fl.play = !fl.play; $('#playBtn').textContent = fl.play ? 'Pause' : 'Play'; });
$('#resetBtn').addEventListener('click', () => { lesHi = null; if (!fl.id) setFlight('vfr', 0); fl.t = 0; fl.play = false; $('#playBtn').textContent = 'Play'; placeFlight(); });
$('#pos').addEventListener('input', () => { lesHi = null; if (!fl.id) setFlight('vfr', 0); fl.t = $('#pos').value / 1000; fl.play = false; $('#playBtn').textContent = 'Play'; placeFlight(); dirty = true; });
$('#vmcBox').addEventListener('change', () => { placeFlight(); dirty = true; });
$('#exag').addEventListener('input', () => { exTouched = true; setExag(+$('#exag').value); });
$('#op').addEventListener('input', () => { OP = $('#op').value / 100; $('#opOut').textContent = OP < 0.25 ? 'light' : OP < 0.6 ? 'medium' : 'strong'; applyLook(); });
$('#lblBtn').addEventListener('change', () => { dirty = true; });
$('#scaleBtn').addEventListener('change', () => { scaleLine.visible = $('#scaleBtn').checked; dirty = true; });
$('#upperBtn').addEventListener('change', () => showUpper($('#upperBtn').checked));
$('#sheetBtn').addEventListener('change', () => showSheet($('#sheetBtn').checked));
$('#cloudBtn').addEventListener('change', () => showClouds($('#cloudBtn').checked));
addEventListener('keydown', e => {
  if (e.target.closest('input,select,textarea')) return;
  if (e.key === 'Escape') { select(null); hiOnly(null); }
  if (e.key === ' ' && fl.id) { e.preventDefault(); $('#playBtn').click(); }
});

/* ---------- Schleife ---------- */
let last = performance.now();
const v3 = new T.Vector3();
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
function lblVisible(o) {
  if (o.plane) return plane.visible;
  if (o.vmc) return vmcG.visible;
  if (o.scale) return $('#scaleBtn').checked && (o.ft <= (upMesh.visible ? 19500 : 10000));
  if (!$('#lblBtn').checked) return false;
  const any = !!(hiSet || sel);
  if (o.cap) return o.cap.on && (!any || isHi(o.cap.id) || sel === o.cap);
  if (o.capCls) return !any || isHi(o.capCls) || (sel && sel.id === o.capCls);
  if (o.a) return o.a.on && !clipOn && (!any || isHi(o.a.id) || sel === o.a);
  if (o.sheet) return sheet.visible;
  if (o.up) return upMesh.visible;
  if (o.apt) { if (o.apt.big) return true; if (fl.id === 'vfr' && ['LSZI', 'LSPF'].includes(o.apt.icao)) return true; return !any && camera.position.distanceTo(o.get()) < 75; }
  if (o.city) return !any && camera.position.distanceTo(o.get()) < 175;
  return true;
}
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of L) {
    let vis = lblVisible(o);
    if (vis && clipOn && !o.scale && clipPlane.distanceToPoint(o.get()) < -0.01) vis = false;
    if (!vis) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()).project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible';
    o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  declutter();
}
// Überlappende Beschriftungen: die wichtigere bleibt (Flugzeug, Auswahl, Kontrollzonen, Flughafen, Sektoren, Städte, Flugplätze).
function prio(o) { return o.plane ? 0 : (o.a && (sel === o.a || isHi(o.a.id))) || o.sheet || o.up ? 1 : (o.a && o.a.kind === 'ctr') || o.cap || o.capCls ? 2 : o.apt && o.apt.big ? 3 : o.scale ? 4 : o.a ? 5 : o.city ? 6 : 7; }
function declutter() {
  const shown = L.filter(o => o.d.style.visibility === 'visible').sort((a, b) => prio(a) - prio(b));
  const kept = [];
  for (const o of shown) {
    const r = o.d.getBoundingClientRect();
    if (kept.some(k => r.left < k.right + 3 && r.right > k.left - 3 && r.top < k.bottom + 2 && r.bottom > k.top - 2)) o.d.style.visibility = 'hidden';
    else kept.push(r);
  }
}
const compass = $('#compass');
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (tw) { const k = Math.min(1, (now - tw.s) / tw.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (k >= 1) tw = null; dirty = true; }
  if (fl.play && fl.id) { fl.t = Math.min(1, fl.t + dt / 55); if (fl.t >= 1) { fl.play = false; $('#playBtn').textContent = 'Play'; } placeFlight(); dirty = true; }
  if (controls.update()) dirty = true;
  if (dirty) {
    if (cloudsOn) sortClouds();
    cloudU.uSunV.value.copy(SUN).transformDirection(camera.matrixWorldInverse);
    renderer.render(scene, camera); updLabels();
    if (compass) { const a = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z); compass.style.transform = `rotate(${a}rad)`; }
    dirty = false;
  }
  requestAnimationFrame(tick);
}
controls.addEventListener('change', () => { dirty = true; });

/* ---------- Start ---------- */
Rahmen.init({ onLayout: resize, onTab() { dirty = true; } });
new ResizeObserver(resize).observe(stage);
buildList(); buildLessons(); buildInfo();
setExag(4); applyTheme(); resize(); go('over');
requestAnimationFrame(tick);
