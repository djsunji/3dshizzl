/* Flugprofil eines Linienflugs: Zürich–Lissabon (Dejan 12.12.2026: «flugprofil eines linienflugs», Strecke Zürich–Lissabon).
   Flugzeug: Dejans E195-E2 aus e195-e2 in ATPLReady-Bemalung (Dejan 12.12.2026: «nimm aber das 3d model vom embaer»), Werte E195-E2.
   Daten aus fp-data.js (werkzeug/profil.py): Gelände entlang des Grosskreises (Terrain Tiles, 2-km-Raster, ±260 km quer,
   150 km vor Zürich bis 150 km nach Lissabon), Profilpunkte alle 2 NM mit Höhe, Phase, CAS, Mach, TAS, GS, Zeit, Treibstoff und Masse.
   Bilder fp-relief.webp (Streifen, 0,5 km) und fp-map.webp (Europakarte rundum, 2 km) aus werkzeug/relief.py.
   Typische, gerundete Werte (kein Flughandbuch). Im Bild: X = Strecke (Zürich links, Lissabon rechts), Z = quer zur Strecke
   (+ = rechts der Flugrichtung, Nordnordwest), 1 Einheit = 10 km, Y = Höhe × Überhöhung EX. */
const T = THREE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const F = window.FP;
const stage = $('#stage'), cv = $('#cv');
function fail(msg) { const e = $('#err'); if (msg) e.textContent = msg; e.style.display = 'flex'; $('#load').classList.add('done'); }
if (!F) { fail('The flight data could not be loaded. Please reload the page.'); throw new Error('fp-data.js missing'); }

const NM = 1.852, KFT = 0.0003048, SC = 0.1, BASE = -0.8;
const TR = F.terrain, NA = TR.nx, NC = TR.nz, CELL = TR.cell_km, HALF = TR.half_km, A0 = TR.a0_km, LKM = TR.length_km, FP = F.fp, FU = FP.fuel;
const AEND = A0 + (NA - 1) * CELL;
const TEX = { nx: 4048, nz: 1041, cell: 0.5 };          // fp-relief.webp: 0,5-km-Pixel über dieselbe Fläche wie das Gelände
const MAP = { a0: -700, nx: 1562, nz: 1001, cell: 2 };   // fp-map.webp: Umgebung, 700 km vor und nach der Strecke, ±1000 km quer
const LNM = FP.L_nm, SPD = FP.SPD, AC = FP.AC;
const P = F.profile.slice(); P.push(Object.assign({}, P[P.length - 1], { d: LNM, ft: FP.elev[1], cas: 135, ph: 'app' }));
// Die Punkte liegen alle 2 NM, der ToD (807 NM) liegt dazwischen: als eigenen Punkt einfügen, damit dort genau FL380 steht
(() => { const d = FP.TOD, i = P.findIndex(p => p.d >= d); if (i > 0 && P[i].d !== d) { const a = P[i - 1], b = P[i], u = (d - a.d) / (b.d - a.d), q = {};
  for (const k in a) q[k] = typeof a[k] === 'number' ? a[k] + (b[k] - a[k]) * u : a[k];
  q.d = d; q.ft = a.ft; q.ph = 'des'; P.splice(i, 0, q); } })();
let EX = 20, dirty = true;
const xOf = akm => (akm - LKM / 2) * SC, zOf = ckm => ckm * SC;
const yM = m => m * 0.001 * SC * EX, yFt = ft => ft * KFT * SC * EX;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fmt = n => Math.round(n).toLocaleString('en-US');
const t1 = kg => (kg / 1000).toFixed(1) + ' t';
const hm = min => Math.floor(min / 60) + ':' + String(Math.round(min % 60)).padStart(2, '0');

/* ---------- Gelände (Meter, along × quer) ---------- */
const HM = (() => { const b = atob(TR.b64), a = new Int16Array(b.length >> 1); for (let i = 0; i < a.length; i++) { const v = b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8; a[i] = v > 32767 ? v - 65536 : v; } return a; })();
// Für die Form leicht geglättet (Gauss, etwa 2 km): Grate wirken bei 20-facher Überhöhung sonst wie Nadeln; die feinen Formen zeigt das Bild
const HS = (() => { const k = [0.06, 0.24, 0.4, 0.24, 0.06], a = Float32Array.from(HM, v => Math.max(0, v)), b = new Float32Array(a.length);
  for (let i = 0; i < NA; i++) for (let j = 0; j < NC; j++) { let s = 0; for (let q = -2; q <= 2; q++) s += a[i * NC + clamp(j + q, 0, NC - 1)] * k[q + 2]; b[i * NC + j] = s; }
  for (let i = 0; i < NA; i++) for (let j = 0; j < NC; j++) { let s = 0; for (let q = -2; q <= 2; q++) s += b[clamp(i + q, 0, NA - 1) * NC + j] * k[q + 2]; a[i * NC + j] = s; }
  return a; })();
function hAt(akm, ckm) {
  const fi = clamp((akm - A0) / CELL, 0, NA - 1.0001), fj = clamp((ckm + HALF) / CELL, 0, NC - 1.0001);
  const i = fi | 0, j = fj | 0, u = fi - i, v = fj - j, k = i * NC + j;
  const h = (HS[k] * (1 - v) + HS[k + 1] * v) * (1 - u) + (HS[k + NC] * (1 - v) + HS[k + NC + 1] * v) * u, f = flatK(akm, ckm);
  return f ? h + (f[1] - h) * f[0] : h;
}
// Am Rand läuft das Gelände in 60 km weich auf Meereshöhe aus und geht in die flache Karte über (kein Block mehr)
function taper(akm, ckm) { const e = Math.min(akm - A0, AEND - akm, HALF - Math.abs(ckm)), u = clamp(e / 60, 0, 1); return u * u * (3 - 2 * u); }
const gY = (akm, ckm) => yM(Math.max(0, hAt(akm, ckm))) * taper(akm, ckm);

/* ---------- Profil ---------- */
const PH = { clb: { n: 'Climb', c: '#0fa37f' }, crz: { n: 'Cruise', c: '#2563eb' }, des: { n: 'Descent', c: '#f08c1a' }, app: { n: 'Approach', c: '#e0364b' } };
const ACC = '#d6246e';
const grp = ph => ph === 'to' ? 'clb' : ph;
function st(d) {
  if (d < 0 || d > LNM) { // Startlauf und Ausrollen auf der Piste: Geschwindigkeit wächst bzw. sinkt gleichmässig mit der Strecke
    const s = st(clamp(d, 0, LNM)), k = d < 0 ? clamp(1 - d / D0, 0, 1) : clamp(1 - (d - LNM) / (DEND - LNM), 0.03, 1), v = (d < 0 ? s.cas : 135) * Math.sqrt(k);
    return Object.assign(s, { cas: v, tas: v, gs: v, m: v / 661.5 });
  }
  let i = Math.min(P.length - 2, Math.floor(d / 2)); while (i < P.length - 2 && P[i + 1].d < d) i++;
  const a = P[i], b = P[i + 1], u = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0, L = k => a[k] + (b[k] - a[k]) * u;
  return { d, ft: L('ft'), cas: L('cas'), m: L('m'), tas: L('tas'), gs: L('gs'), t: L('t'), fu: L('fu'), fob: L('fob'), mass: L('mass'), ph: u < 0.5 ? a.ph : b.ph };
}
function dAtFt(ft, down) { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (down ? a.ft >= ft && b.ft < ft && a.ph === 'des' : a.ft < ft && b.ft >= ft) return a.d + (b.d - a.d) * (ft - a.ft) / (b.ft - a.ft); } return 0; }
function phaseName(s) { const g = grp(s.ph); if (s.ph === 'to') return 'Take-off'; if (g === 'crz') return s.d >= FP.STEP[0] && s.d <= FP.STEP[1] ? 'Step climb' : 'Cruise'; if (g === 'app') return s.d >= LNM - 0.6 ? 'Landing' : 'Approach'; return PH[g].n; }
function lvl(s) { const useFl = s.d < LNM / 2 ? s.ft >= FP.TA[0] : s.ft >= 5000; return useFl ? 'FL' + String(Math.round(s.ft / 100)).padStart(3, '0') : fmt(Math.round(s.ft / 10) * 10) + ' ft'; }
const total = P[P.length - 1].t;
const XO = [dAtFt(FP.XOVER), dAtFt(FP.XOVER_D, true)];

/* ---------- Pisten und Bahn am Boden (Dejan 12.12.2026: «bei start landung noch die 3d piste einbauen») ----------
   Pistenenden aus OurAirports (runways.csv, Dezember 2026), umgerechnet in den Streckenrahmen wie korridor.py:
   km entlang des Grosskreises ab Zürich und km quer dazu (+ = rechts). Start auf Piste 28 in Zürich (276°, 34° rechts der Strecke),
   Landung auf Piste 20 in Lissabon (202°, 28° links der Strecke; Piste 02 ginge nur mit einer Schleife um die Stadt).
   Die Bahn biegt nach dem Start in einer Kurve auf die Strecke und vor dem Endanflug auf die verlängerte Pistenachse. */
const RAD = Math.PI / 180, RE = 6371.0088, GA = [47.4647, 8.5492], GB = [38.7742, -9.1342];
const gcB = (p, q) => { const a = p[0] * RAD, b = q[0] * RAD, l = (q[1] - p[1]) * RAD; return Math.atan2(Math.sin(l) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(l)); };
const gcD = (p, q) => { const a = p[0] * RAD, b = q[0] * RAD, h = Math.sin((b - a) / 2) ** 2 + Math.cos(a) * Math.cos(b) * Math.sin((q[1] - p[1]) * RAD / 2) ** 2; return 2 * Math.asin(Math.sqrt(h)); };
const G12 = gcB(GA, GB);
function toAC(p) { const d = gcD(GA, p), t = gcB(GA, p) - G12, xt = Math.asin(Math.sin(d) * Math.sin(t)); return [Math.acos(clamp(Math.cos(d) / Math.cos(xt), -1, 1)) * (Math.cos(t) < 0 ? -1 : 1) * RE, xt * RE]; }
// n: Bezeichnung am Ende a und b, w: Breite m, dt: versetzte Schwelle (m) an den Enden a und b; use: in Betrieb, Richtung von b nach a
const RWY = [
  { apt: 0, n: ['10', '28'], p: [[47.4589005, 8.53746987], [47.4566002, 8.57044983]], w: 60, dt: [0, 0], use: 'dep' },
  { apt: 0, n: ['14', '32'], p: [[47.483101, 8.53473], [47.4613, 8.56446]], w: 60, dt: [150, 0] },
  { apt: 0, n: ['16', '34'], p: [[47.475601, 8.53595], [47.4454, 8.55673]], w: 60, dt: [0, 470] },
  { apt: 1, n: ['02', '20'], p: [[38.765678, -9.144302], [38.797313, -9.127376]], w: 45, dt: [88, 597], use: 'arr' },
];
RWY.forEach(r => { r.a = toAC(r.p[0]); r.b = toAC(r.p[1]); const dx = r.b[0] - r.a[0], dz = r.b[1] - r.a[1]; r.len = Math.hypot(dx, dz); r.u = [dx / r.len, dz / r.len]; });
const DEP = RWY.find(r => r.use === 'dep'), ARR = RWY.find(r => r.use === 'arr');
const add2 = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
const uD = [-DEP.u[0], -DEP.u[1]], uA = [-ARR.u[0], -ARR.u[1]], hD = Math.atan2(uD[1], uD[0]), hA = Math.atan2(uA[1], uA[0]);
const ROLL = 1.3, ROLLOUT = 1.1;                       // km: Startlauf bis zum Abheben (E195-E2, 54 t), Ausrollen nach dem Aufsetzen
const S0 = DEP.b, L0 = add2(S0, uD, ROLL);              // Beginn des Startlaufs (Schwelle 28), Abheben
const THR = add2(ARR.b, uA, ARR.dt[1] / 1000), TD = add2(THR, uA, 0.45); // Schwelle 20 (versetzt), Aufsetzpunkt 450 m danach
const D0 = -ROLL / NM, DEND = LNM + ROLLOUT / NM, DM = 16, DB = FP.GS_INT - 36;
const FAP = add2(TD, uA, -(LNM - FP.GS_INT) * NM);      // Beginn des Endanflugs auf dem Gleitweg
function herm(P0, d0, P1, d1, t) { // kubische Hermite-Kurve, Tangenten so lang wie die Sehne; liefert km entlang, km quer, Kurs
  const c = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]), t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2], g = [6 * t2 - 6 * t, 3 * t2 - 4 * t + 1, -6 * t2 + 6 * t, 3 * t2 - 2 * t];
  const f = (w, i) => w[0] * P0[i] + w[1] * c * d0[i] + w[2] * P1[i] + w[3] * c * d1[i];
  return [f(h, 0), f(h, 1), Math.atan2(f(g, 1), f(g, 0))];
}
// Abflug: nach dem Abheben 1,5 NM geradeaus auf Pistenkurs, dann Linkskurve mit 3 km Radius (rund 15–20° Querneigung)
// auf 3° zur Strecke hin, danach flach zurück auf die Strecke (bei DM)
const DS = 1.5, R_TURN = 3, HX = -3 * RAD, P_DS = add2(L0, uD, DS * NM), CT = add2(P_DS, [Math.sin(hD), -Math.cos(hD)], R_TURN);
const D_ARC = DS + R_TURN * (hD - HX) / NM, P_X = [CT[0] - R_TURN * Math.sin(HX), CT[1] + R_TURN * Math.cos(HX)];
function posAt(d) { // Lage über Grund bei d NM: [km entlang, km quer, Kurs gegenüber der Strecke (rad, + = nach rechts)]
  if (d <= 0) return [...add2(S0, uD, (d - D0) * NM), hD];
  if (d <= DS) return [...add2(L0, uD, d * NM), hD];
  if (d <= D_ARC) { const h = hD - (d - DS) * NM / R_TURN; return [CT[0] - R_TURN * Math.sin(h), CT[1] + R_TURN * Math.cos(h), h]; }
  if (d < DM) return herm(P_X, [Math.cos(HX), Math.sin(HX)], [DM * NM, 0], [1, 0], (d - D_ARC) / (DM - D_ARC));
  if (d <= DB) return [d * NM, 0, 0];
  if (d < FP.GS_INT) return herm([DB * NM, 0], [1, 0], FAP, uA, (d - DB) / (FP.GS_INT - DB));
  return [...add2(TD, uA, (d - LNM) * NM), hA];
}
// Flughäfen eben: im Umkreis der Pisten liegt das Gelände auf Platzhöhe, sonst stünden die Pisten in echter Grösse halb im Boden
const APT = [0, 1].map(i => { const e = RWY.filter(r => r.apt === i).flatMap(r => [r.a, r.b]), c = [0, 1].map(j => e.reduce((s, p) => s + p[j], 0) / e.length);
  const r0 = Math.max(...e.map(p => Math.hypot(p[0] - c[0], p[1] - c[1]))) + 1; return { c, r0, r1: r0 + 3, h: FP.elev[i] * 0.3048 }; });
function flatK(akm, ckm) { for (const a of APT) { const r = Math.hypot(akm - a.c[0], ckm - a.c[1]); if (r < a.r1) { const u = clamp((r - a.r0) / (a.r1 - a.r0), 0, 1); return [1 - u * u * (3 - 2 * u), a.h]; } } return null; }

/* ---------- Renderer, Szene, Kamera ---------- */
let renderer;
try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { fail(); throw e; }
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
renderer.localClippingEnabled = true;
const scene = new T.Scene();
// Alles, was mit der Überhöhung mitgeht, liegt in «world»: in der Ansicht «Aircraft» wird es nahe am Boden auf echte Höhe gestaucht
const world = new T.Group(); scene.add(world);
scene.fog = new T.Fog(0xdce7f3, 200, 600);
const camera = new T.PerspectiveCamera(34, 1, 0.3, 5000);
const controls = new T.OrbitControls(camera, cv);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.maxDistance = 560; controls.minDistance = 0.008; controls.maxPolarAngle = Math.PI * 0.49; controls.zoomSpeed = 1.15;
// Sonne von der Zürcher Seite und von Südsüdost: in der Hauptansicht (Blick nach Südsüdost) kommt das Licht von oben links
const SUN = new T.Vector3(-0.45, 0.66, -0.6).normalize(), SUN_CUT = new T.Vector3(-0.35, 0.8, 0.5).normalize();
const hemi = new T.HemisphereLight(0xffffff, 0x7d7262, 0.85); scene.add(hemi);
const sunL = new T.DirectionalLight(0xffffff, 0.6); sunL.position.copy(SUN).multiplyScalar(100); scene.add(sunL);
const clipPlane = new T.Plane(new T.Vector3(0, 0, -1), 0);
let cutOn = false;

/* ---------- Himmel ---------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uBot: { value: new T.Color() }, uSunC: { value: new T.Color() }, uGlow: { value: new T.Color() }, uSun: { value: SUN }, uDark: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(1, 64, 32), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false, depthTest: false,
  vertexShader: 'varying vec3 vD;\nvoid main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position * 10.0, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; uniform vec3 uBot; uniform vec3 uSunC; uniform vec3 uGlow; uniform vec3 uSun; uniform float uDark;
varying vec3 vD;
float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.11, 0.23, 0.37)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void main(){
  vec3 d = normalize(vD); float h = d.y;
  vec3 c = h > 0.0 ? mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.5)) : mix(uHor, uBot, smoothstep(0.0, 0.3, -h));
  float s = max(dot(d, uSun), 0.0);
  c += uSunC * (smoothstep(0.99955, 0.9998, s) * 1.2 + pow(s, 24.0) * 0.25 + pow(s, 4.0) * 0.06) * smoothstep(-0.03, 0.02, h);
  c += uGlow * exp(-abs(h) * 8.0) * 0.5;
  if (uDark > 0.5 && h > 0.05) { float st = step(0.9982, hash(floor(d * 420.0))); c += vec3(0.85) * st * smoothstep(0.05, 0.35, h); }
  gl_FragColor = vec4(c, 1.0);
}`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

/* ---------- Gelände: Relief mit Schummerung, weich auslaufend; Schnitt entlang der Strecke in der Profilansicht ---------- */
const tPos = new Float32Array(NA * NC * 3), tUv = new Float32Array(NA * NC * 2), TAP = new Float32Array(NA * NC);
for (let i = 0; i < NA; i++) for (let j = 0; j < NC; j++) {
  const k = i * NC + j, a = A0 + i * CELL, c = -HALF + j * CELL;
  tPos[3 * k] = xOf(a); tPos[3 * k + 2] = zOf(c);
  tUv[2 * k] = ((a - A0) / TEX.cell + 0.5) / TEX.nx; tUv[2 * k + 1] = ((c + HALF) / TEX.cell + 0.5) / TEX.nz;
  TAP[k] = taper(a, c);
}
const tIdx = new Uint32Array((NA - 1) * (NC - 1) * 6);
{ let n = 0; for (let i = 0; i < NA - 1; i++) for (let j = 0; j < NC - 1; j++) { const a = i * NC + j, b = a + 1, c = a + NC, d = c + 1; tIdx.set([a, b, c, b, d, c], n); n += 6; } }
const terrGeo = new T.BufferGeometry();
terrGeo.setAttribute('position', new T.BufferAttribute(tPos, 3)); terrGeo.setAttribute('uv', new T.BufferAttribute(tUv, 2)); terrGeo.setIndex(new T.BufferAttribute(tIdx, 1));
// Farbe aus dem Bild (dort ist die Schummerung schon drin), dazu nur eine leichte Beleuchtung relativ zur Ebene: flache Flächen bleiben wie im Bild
const terrU = T.UniformsUtils.merge([T.UniformsLib.fog, { uMap: { value: null }, uHas: { value: 0 }, uSun: { value: new T.Vector3() }, uRel: { value: 0.32 }, uTint: { value: new T.Color(1, 1, 1) }, uDet: { value: null }, uCamP: { value: new T.Vector3() } }]);
terrU.uSun.value.copy(SUN);
const terrMat = new T.ShaderMaterial({
  uniforms: terrU, fog: true, clipping: true,
  vertexShader: `#include <common>
#include <fog_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vUv = uv; vN = normal; vW = (modelMatrix * vec4(position, 1.0)).xyz;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
  #include <fog_vertex>
}`,
  fragmentShader: `#include <common>
#include <fog_pars_fragment>
#include <clipping_planes_pars_fragment>
uniform sampler2D uMap; uniform float uHas; uniform vec3 uSun; uniform float uRel; uniform vec3 uTint; uniform sampler2D uDet; uniform vec3 uCamP;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  #include <clipping_planes_fragment>
  vec3 c = uHas > 0.5 ? texture2D(uMap, vUv).rgb : vec3(0.55, 0.6, 0.5);
  // ganz nah (Start und Landung in echter Grösse): feine Struktur über dem groben Bild
  float k = 1.0 - smoothstep(0.04, 0.5, distance(vW.xz, uCamP.xz));
  if (k > 0.0) { float n = texture2D(uDet, vW.xz * 160.0).r * 0.55 + texture2D(uDet, vW.xz * 21.0).r * 0.45; c *= mix(1.0, 0.72 + n * 0.56, k); }
  float l = 1.0 + uRel * (dot(normalize(vN), uSun) - uSun.y);
  gl_FragColor = vec4(c * clamp(l, 0.55, 1.3) * uTint, 1.0);
  #include <fog_fragment>
}`,
});
const terr = new T.Mesh(terrGeo, terrMat); world.add(terr);
function setTerrainY() {
  for (let i = 0; i < NA; i++) for (let j = 0; j < NC; j++) { const k = i * NC + j, f = flatK(A0 + i * CELL, -HALF + j * CELL); tPos[3 * k + 1] = yM(f ? HS[k] + (f[1] - HS[k]) * f[0] : HS[k]) * TAP[k]; }
  terrGeo.attributes.position.needsUpdate = true; terrGeo.computeVertexNormals(); terrGeo.computeBoundingSphere();
}
let toLoad = 2;
const loaded = () => { if (--toLoad <= 0) $('#load').classList.add('done'); dirty = true; };
new T.TextureLoader().load('fp-relief.webp', t => { t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); terrU.uMap.value = t; terrU.uHas.value = 1; loaded(); }, undefined, loaded);
/* Umgebung als flache Karte, Ränder blenden in den Dunst aus */
const mapW = MAP.nx * MAP.cell * SC, mapH = MAP.nz * MAP.cell * SC;
const mapMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 8 });
const mapMesh = new T.Mesh(new T.PlaneGeometry(mapW, mapH), mapMat);
mapMesh.rotation.x = -Math.PI / 2; mapMesh.position.set(xOf(MAP.a0 - MAP.cell / 2) + mapW / 2, -0.03, 0); mapMesh.renderOrder = -5; mapMesh.visible = false; world.add(mapMesh);
new T.TextureLoader().load('fp-map.webp', t => { t.flipY = false; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); mapMat.map = t; mapMat.needsUpdate = true; mapMesh.visible = true; loaded(); }, undefined, loaded);
/* Schnittfläche entlang der Strecke (nur in der Profilansicht) */
const capMat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
const cap = new T.Mesh(new T.BufferGeometry(), capMat); cap.visible = false; world.add(cap);
const CAPC = { top: new T.Color(), bot: new T.Color(), sea: new T.Color() };
function buildCap() {
  const pos = [], col = [], idx = [], jm = (NC - 1) / 2;
  for (let i = 0; i < NA; i++) {
    const k = i * NC + jm, x = xOf(A0 + i * CELL), top = HM[k] > 0 ? CAPC.top : CAPC.sea;
    pos.push(x, yM(HS[k]) * TAP[k], 0, x, BASE, 0); col.push(top.r, top.g, top.b, CAPC.bot.r, CAPC.bot.g, CAPC.bot.b);
    if (i) { const a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  cap.geometry.dispose(); cap.geometry = g;
}
function setCut(on) {
  cutOn = on; const cp = on ? [clipPlane] : [];
  // Im Schnitt schaut man auf die Hänge, die zur Kamera zeigen: Licht von vorne oben, weniger Relief-Schatten
  terrU.uSun.value.copy(on ? SUN_CUT : SUN); terrU.uRel.value = on ? 0.22 : 0.32;
  terrMat.clippingPlanes = cp; mapMat.clippingPlanes = cp; terrMat.needsUpdate = mapMat.needsUpdate = true; cap.visible = on; trackG.visible = !on; dirty = true;
}

/* ---------- Bahn, Vorhang, Bodenspur, Marken, Höhenlinien ---------- */
const pt3 = p => { const [a, c] = posAt(p.d); return new T.Vector3(xOf(a), yFt(p.ft), zOf(c)); };
// Bahnpunkte alle 2 NM, nahe den Flughäfen alle 0,25 NM: dort biegt die Bahn von der Piste auf die Strecke und zurück
const PD = (() => { const ds = new Set(P.map(p => p.d)); for (let d = 0.25; d < DM + 2; d += 0.25) ds.add(+d.toFixed(2)); for (let d = DB - 2; d < LNM; d += 0.25) ds.add(+d.toFixed(2));
  return [...ds].sort((a, b) => a - b).map(d => P.find(p => p.d === d) || st(d)); })();
const pathG = new T.Group(); world.add(pathG);
let tubeR = 0.3;
function buildPath() {
  for (const o of [...pathG.children]) { o.geometry.dispose(); pathG.remove(o); }
  let cur = null, pts = [];
  const flush = () => { if (pts.length < 2) return; const curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), n = Math.max(8, pts.length * 3);
    pathG.add(new T.Mesh(new T.TubeGeometry(curve, n, tubeR, 12, false), new T.MeshLambertMaterial({ color: PH[cur].c, emissive: PH[cur].c, emissiveIntensity: 0.45 })));
    const halo = new T.Mesh(new T.TubeGeometry(curve, n, tubeR * 2.2, 12, false), new T.MeshBasicMaterial({ color: PH[cur].c, transparent: true, opacity: 0.16, depthWrite: false })); halo.renderOrder = 2; pathG.add(halo); };
  for (const p of PD) { const g = grp(p.ph), v = pt3(p); if (g !== cur) { if (pts.length) { pts.push(v); flush(); } cur = g; pts = [v]; } else pts.push(v); }
  flush();
}
const curMat = new T.ShaderMaterial({
  transparent: true, depthWrite: false, side: T.DoubleSide, vertexColors: true,
  uniforms: { uA: { value: 0.3 } },
  vertexShader: 'attribute float aT; varying float vT; varying vec3 vC;\nvoid main(){ vT = aT; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform float uA; varying float vT; varying vec3 vC;\nvoid main(){ gl_FragColor = vec4(vC, uA * pow(vT, 1.25)); }',
});
const curtain = new T.Mesh(new T.BufferGeometry(), curMat); curtain.renderOrder = 1; world.add(curtain);
function buildCurtain() {
  const pos = [], col = [], at = [], idx = [];
  PD.forEach((p, n) => { const [a, q] = posAt(p.d), x = xOf(a), z = zOf(q), c = new T.Color(PH[grp(p.ph)].c); pos.push(x, yFt(p.ft), z, x, gY(a, q) + 0.02, z); col.push(c.r, c.g, c.b, c.r, c.g, c.b); at.push(1, 0); if (n) { const a = 2 * n - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(at, 1)); g.setIndex(idx);
  curtain.geometry.dispose(); curtain.geometry = g;
}
/* Bodenspur: gestrichelte weisse Linie auf dem Gelände unter der Bahn */
const trackMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false });
const trackG = new T.Mesh(new T.BufferGeometry(), trackMat); trackG.renderOrder = 1; world.add(trackG);
function buildTrack() {
  const pos = [], idx = [], w = Math.max(0.05, tubeR * 0.5); let n = 0;
  for (let a = 4; a < LKM - 4; a += 20) {
    const b = Math.min(LKM - 4, a + 11), steps = Math.max(2, Math.ceil((b - a) / 2));
    for (let s = 0; s <= steps; s++) { const [ak, ck, hd] = posAt((a + (b - a) * s / steps) / NM), nx = -Math.sin(hd) * w, nz = Math.cos(hd) * w, y = Math.max(gY(ak, ck - w * 10), gY(ak, ck), gY(ak, ck + w * 10)) + 0.03, X = xOf(ak), Z = zOf(ck);
      pos.push(X - nx, y, Z - nz, X + nx, y, Z + nz); if (s) { const q = n + 2 * s - 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    n += 2 * (steps + 1);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  trackG.geometry.dispose(); trackG.geometry = g;
}
const MK = [
  { id: 'fl100c', d: FP.FL100[0], c: PH.clb.c, t: 'FL100', s: `250 kt below, then ${SPD.clb_cas} kt`, p: 2 },
  { id: 'xoc', d: XO[0], c: PH.clb.c, t: 'Crossover FL' + Math.round(FP.XOVER / 100), s: `${SPD.clb_cas} kt = Mach ${SPD.clb_m}`, p: 2 },
  { id: 'toc', d: FP.TOC, c: PH.clb.c, t: 'Top of climb', s: 'FL360 · ' + FP.TOC + ' NM · ' + Math.round(st(FP.TOC).t) + ' min', p: 1 },
  { id: 'step', d: FP.STEP[0], c: PH.crz.c, t: 'Step climb', s: 'FL360 to FL380', p: 1 },
  { id: 'tod', d: FP.TOD, c: PH.des.c, t: 'Top of descent', s: Math.round(LNM - FP.TOD) + ' NM to go', p: 1 },
  { id: 'xod', d: XO[1], c: PH.des.c, t: 'Crossover FL' + Math.round(FP.XOVER_D / 100), s: `Mach ${SPD.des_m}, then ${SPD.des_cas} kt`, p: 2 },
  { id: 'fl100d', d: FP.FL100[1], c: PH.des.c, t: 'FL100', s: '250 kt below', p: 2 },
  { id: 'gs', d: FP.GS_INT, c: PH.app.c, t: 'Glide path 3°', s: 'ILS runway 20', p: 2 },
];
const mkG = new T.Group(); world.add(mkG);
const dropMat = new T.LineDashedMaterial({ color: 0x0e1b2c, dashSize: 0.35, gapSize: 0.3, transparent: true, opacity: 0.4 });
let mkR = 0.6, mkShow = null;
function buildMarkers() {
  for (const o of [...mkG.children]) { o.traverse(c => c.geometry && c.geometry.dispose()); mkG.remove(o); }
  for (const m of MK) {
    const s = st(m.d), [ak, ck] = posAt(m.d), x = xOf(ak), z = zOf(ck), y = yFt(s.ft), g = new T.Group();
    const ball = new T.Mesh(new T.SphereGeometry(mkR, 20, 14), new T.MeshBasicMaterial({ color: 0xffffff })); ball.position.set(x, y, z); g.add(ball);
    const ring = new T.Mesh(new T.SphereGeometry(mkR * 1.5, 20, 14), new T.MeshBasicMaterial({ color: m.c })); ring.position.copy(ball.position); ring.renderOrder = -1; g.add(ring);
    const ln = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(x, y - mkR * 1.5, z), new T.Vector3(x, gY(ak, ck), z)]), dropMat); ln.computeLineDistances(); g.add(ln);
    m.g = g; g.visible = !mkShow || mkShow.includes(m.id); mkG.add(g);
  }
}
const LEVELS = [10000, 20000, 30000];
const gridMat = new T.LineBasicMaterial({ color: 0x33404f, transparent: true, opacity: 0.3 });
const tropoMat = new T.LineDashedMaterial({ color: 0x6d4bd6, dashSize: 1.4, gapSize: 0.9, transparent: true, opacity: 0.75 });
const gridG = new T.Group(); world.add(gridG);
function buildGrid() {
  for (const o of [...gridG.children]) { o.geometry.dispose(); gridG.remove(o); }
  const xa = xOf(0) - 3, xb = xOf(LKM) + 3;
  for (const ft of LEVELS) gridG.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(xa, yFt(ft), 0), new T.Vector3(xb, yFt(ft), 0)]), gridMat));
  const tp = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(xa, yFt(36089), 0), new T.Vector3(xb, yFt(36089), 0)]), tropoMat); tp.computeLineDistances(); gridG.add(tp);
  const ax = []; for (let n = 0; n <= 900; n += 100) { const x = xOf(n * NM); ax.push(new T.Vector3(x, BASE, 0.02), new T.Vector3(x, BASE - 0.7, 0.02)); }
  ax.push(new T.Vector3(xOf(0), BASE, 0.02), new T.Vector3(xOf(LKM), BASE, 0.02));
  gridG.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(ax), gridMat));
}

/* ---------- Flugzeug: Dejans E195-E2 aus e195-e2 (ATPLReady-Bemalung), Fahrwerk und Klappen je nach Flugphase ---------- */
// makeE195 kommt beim Bauen aus e195-e2/index.html (src/e195-auszug.js). Massstab: 41,5 m lang = 1,5 Einheiten bei planeS 1
const K195 = 1.5 / 41.5, WHEEL = 3.75; // Rumpfmitte 3,9 m über der Radunterkante (0,15 m)
let E195 = null;
function makePlane() {
  const o = new T.Group();
  try {
    E195 = window.makeE195(T, renderer);
    // Glühpunkte und Lichtkegel gehören zur Nacht der E195-Seite: hier aus
    E195.ROOT.traverse(c => { if (c.isSprite || (c.userData && c.userData.kind === 'beam')) c.visible = false; });
    E195.ROOT.scale.setScalar(K195);
    E195.ROOT.position.set(-(E195.OX - 20.5) * K195, -3.9 * K195, 0); // Rumpfmitte (Station 20,5 m, 3,9 m hoch) im Ursprung
    o.add(E195.ROOT);
  } catch (e) { console.error('E195', e); }
  return o;
}
const plane = makePlane(); scene.add(plane);
// Schrift der Bemalung (Montserrat) kommt später: dann neu zeichnen
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(() => { dirty = true; }, 120));
const smooth = (x, a, b) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
// Fahrwerk und Klappen (typische Lehrwerte): nach dem Start Fahrwerk bis 400 ft über Grund eingefahren, Klappen 2 bis 1500 ft, 1 bis 3000 ft.
// Im Anflug Klappen 1 unter 6000 ft, 2 unter 4000 ft, 3 unter 2500 ft, Fahrwerk bei 2000 ft, Klappen FULL unter 1800 ft über dem Platz.
function configAt(s) {
  if (s.d < LNM / 2) { const h = s.ft - FP.elev[0]; return { g: 1 - smooth(h, 50, 400), f: h < 1500 ? 2 : h < 3000 ? 1 : 0, h }; }
  const h = s.ft - FP.elev[1]; return { g: 1 - smooth(h, 1900, 2300), f: h < 1800 ? 6 : h < 2500 ? 3 : h < 4000 ? 2 : h < 6000 ? 1 : 0, h };
}
let cfgKey = '';
function poseE195(c) { // wie update() der E195-Seite, aber sofort
  if (!E195) return;
  const key = c.g.toFixed(3) + '/' + c.f; if (key === cfgKey) return; cfgKey = key;
  const R = Math.PI / 180, fl = E195.FLAPS[c.f], g = c.g < 0.5 ? 4 * c.g ** 3 : 1 - Math.pow(-2 * c.g + 2, 3) / 2;
  for (const f of E195.surfs) { let a = 0; if (f.type === 'flap') a = f.sd * fl[1] * R; else if (f.type === 'slat') a = -f.sd * fl[2] * R; f.piv.quaternion.setFromAxisAngle(f.axis, a); }
  if (E195.gearN) E195.gearN.grp.rotation.z = (1 - g) * 92 * R;
  for (const m of E195.gearM) { m.grp.rotation.x = m.sd * (1 - g) * 88 * R; m.grp.position.set(m.pv.x, m.pv.y - (1 - g) * 0.3, m.pv.z - m.sd * (1 - g) * 0.6); }
  for (const b of E195.braces) b.visible = c.g > 0.55;
  const nd = Math.sin(Math.PI * clamp(c.g, 0, 1)); for (const d of E195.ngDoors) d.piv.quaternion.setFromAxisAngle(d.axis, -d.sd * nd * 85 * R);
}
let planeS = 2, pilot = null; // pilot: Versatz der Kamera zum Flugzeug in der Ansicht «Aircraft»
const fl = { d: 512, play: false };
/* ---------- Pisten in echter Grösse: Markierungen und Befeuerung wie im Modell «piste» (ICAO Annex 14, vereinfacht) ---------- */
const PM = 0.0001; // 1 m in Einheiten des Modells (1 km = 0,1)
const rnd = (a, b) => a + Math.random() * (b - a);
function cnvT(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); return t; }
const speck = (base, col, n) => (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { x.fillStyle = col(); x.fillRect(Math.random() * w, Math.random() * h, rnd(1, 2.6), rnd(1, 2.6)); } };
const RT = {
  asph: cnvT(256, 256, speck('#3e4146', () => { const v = rnd(44, 86) | 0; return `rgba(${v},${v},${v + 4},.55)`; }, 6500)),
  rub: cnvT(512, 64, (x, w, h) => { for (let i = 0; i < 1100; i++) { const y = h / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * h * 0.45; x.fillStyle = `rgba(12,12,14,${rnd(0.05, 0.16)})`; x.fillRect(Math.random() * w, y, rnd(20, 140), rnd(1, 3)); } }),
  glow: cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [0.1, 1], [0.22, 0.72], [0.4, 0.27], [0.66, 0.08], [1, 0]].forEach(([s, a]) => g.addColorStop(s, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  shadow: cnvT(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.5)'); g.addColorStop(0.55, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }),
  det: cnvT(256, 256, speck('#808080', () => { const v = rnd(70, 190) | 0; return `rgba(${v},${v},${v},.5)`; }, 9000)),
};
[RT.asph, RT.det].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
terrU.uDet.value = RT.det;
// flache Schichten mit polygonOffset sauber übereinander (Gras, Schulter, Belag, Abrieb, Farbe)
// Pistenflächen schreiben keine Tiefe und liegen in Schichten (renderOrder k) über dem Gelände: so verdecken sie die Lichter
// in der Ferne nicht (polygonOffset zieht flach gesehene Flächen weit nach vorn); das Flugzeug verdeckt sie weiterhin
const lamb = (c, k, o) => { const m = new T.MeshLambertMaterial(Object.assign({ color: c, polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -4 * k, depthWrite: false }, o || {})); m.userData.ro = k; return m; };
const RM = { sh: lamb(0x5c5f65, 2), rwy: lamb(0xffffff, 3, { map: RT.asph }), rub: lamb(0xffffff, 4, { map: RT.rub, transparent: true, depthWrite: false }), white: lamb(0xf2f2f2, 5) };
const NUMT = {};
function drawNum(c, s) { const x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); x.font = '700 400px "Barlow Condensed","Arial Narrow",Arial,sans-serif';
  const m = x.measureText(s), a = m.actualBoundingBoxAscent || 300, d = m.actualBoundingBoxDescent || 0; x.save(); x.fillStyle = '#fff'; x.translate(w / 2, h / 2); x.scale(w * 0.94 / m.width, h * 0.96 / (a + d)); x.textAlign = 'center'; x.fillText(s, 0, (a - d) / 2); x.restore(); }
function numMat(s) { if (!NUMT[s]) { const c = document.createElement('canvas'); c.width = 500; c.height = 600; drawNum(c, s); const t = new T.CanvasTexture(c); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); NUMT[s] = { c, t, m: lamb(0xf2f2f2, 5, { map: t, transparent: true, depthWrite: false }) }; } return NUMT[s].m; }
// Ziffern in Barlow Condensed: die Schrift kommt erst nach dem Laden, dann neu zeichnen
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { for (const s in NUMT) { drawNum(NUMT[s].c, s); NUMT[s].t.needsUpdate = true; } dirty = true; });
function quads(q, mat, s) { // Vierecke in der Ebene (x, z in m), nach oben gerichtet
  const p = [], u = [], t = (a, b, c) => { if ((b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) < 0) [b, c] = [c, b]; for (const v of [a, b, c]) { p.push(v[0], 0, v[1]); u.push(v[0] * s, v[1] * s); } };
  for (let i = 0; i < q.length; i += 8) { const v = [[q[i], q[i + 1]], [q[i + 2], q[i + 3]], [q[i + 4], q[i + 5]], [q[i + 6], q[i + 7]]]; t(v[0], v[1], v[2]); if (v[3][0] !== v[2][0] || v[3][1] !== v[2][1]) t(v[0], v[2], v[3]); }
  const g = new T.BufferGeometry(), n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1;
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  const m = new T.Mesh(g, mat); m.renderOrder = mat.userData.ro || 0; return m;
}
const rc = (q, x0, x1, z0, z1) => q.push(x0, z0, x1, z0, x1, z1, x0, z1);
const sg = (q, x0, z0, x1, z1, w) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; q.push(x0 + nx, z0 + nz, x1 + nx, z1 + nz, x1 - nx, z1 - nz, x0 - nx, z0 - nz); };
// Leuchtpunkte: heller Kern, weicher Hof; Grösse in Metern, auf dem Bildschirm begrenzt
const LC = { w: 0xfff0c8, y: 0xffaa1e, r: 0xff2b18, g: 0x20ff6e };
function glowMat(size, minPx, maxPx) {
  const m = new T.PointsMaterial({ size: size * PM, map: RT.glow, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true, fog: false });
  // Lichter 0,5 % näher zur Kamera rücken (gleicher Bildort): sonst verschwinden sie in der Ferne im Pistenbelag, auf dem sie liegen
  m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tmvPosition.xyz *= 0.995;\n\tgl_Position = projectionMatrix * mvPosition;')
    .replace('if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );', `if ( isPerspective ) gl_PointSize = clamp( gl_PointSize * ( scale / - mvPosition.z ), ${minPx.toFixed(1)}, ${maxPx.toFixed(1)} );`); };
  return m;
}
const LM = glowMat(4, 3, 16), PAM = glowMat(6, 4, 20);
function pts(list, mat) { const n = list.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new T.Color();
  list.forEach((l, i) => { p.set([l[0], l[1], l[2]], 3 * i); k.setHex(l[3]); c.set([k.r, k.g, k.b], 3 * i); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3));
  const o = new T.Points(g, mat); o.renderOrder = 6; o.frustumCulled = false; return o; }
const PAPI_A = [3.5, 3 + 10 / 60, 2 + 50 / 60, 2.5]; // Einstellwinkel, Einheit an der Piste zuerst
function buildRunway(r) { // Piste in Metern: x von Ende a nach Ende b, z quer (+ = rechts mit Blick nach b), y oben
  const g = new T.Group(), L = r.len * 1000, W = r.w, H = W / 2, SH = 7.5; let q;
  q = []; rc(q, 0, L, H, H + SH); rc(q, 0, L, -H - SH, -H); g.add(quads(q, RM.sh, 0.025));
  q = []; rc(q, 0, L, -H, H); g.add(quads(q, RM.rwy, 1 / 20));
  const E = [{ x: r.dt[0], s: 1, n: r.n[0], dt: r.dt[0] }, { x: L - r.dt[1], s: -1, n: r.n[1], dt: r.dt[1] }]; // Schwellen; s zeigt ins Pisteninnere
  const X = (e, a, b) => e.s > 0 ? [e.x + a, e.x + b] : [e.x - b, e.x - a];
  const ns = W >= 60 ? 8 : 6, half = Math.min(H - 3, 27), gap = half / ns - 1.8;
  q = [];
  for (const e of E) {
    for (let k = 0; k < ns; k++) { const z0 = gap + k * (1.8 + gap); for (const sd of [1, -1]) rc(q, ...X(e, 6, 36), Math.min(sd * z0, sd * (z0 + 1.8)), Math.max(sd * z0, sd * (z0 + 1.8))); }
    for (const sd of [1, -1]) rc(q, ...X(e, 400, 460), Math.min(sd * 9, sd * 19), Math.max(sd * 9, sd * 19));
    for (const p of [150, 300, 600, 750, 900]) for (const sd of [1, -1]) rc(q, ...X(e, p, p + 22.5), Math.min(sd * 9, sd * 12), Math.max(sd * 9, sd * 12));
    if (e.dt > 0) { // versetzte Schwelle: Querbalken, davor Pfeile auf der Achse
      rc(q, ...X(e, -1.8, 0), -H + 1, H - 1);
      for (let a = 20; a + 40 < e.dt; a += 60) { const tip = e.x - e.s * a; sg(q, tip - e.s * 30, 0, tip - e.s * 2, 0, 0.9); sg(q, tip, 0, tip - e.s * 10, 3.6, 0.9); sg(q, tip, 0, tip - e.s * 10, -3.6, 0.9); }
    }
  }
  const c0 = E[0].x + 69, c1 = E[1].x - 69, nc = Math.floor((c1 - c0 + 20) / 50), off = c0 + ((c1 - c0 + 20) - nc * 50) / 2;
  for (let i = 0; i < nc; i++) { const x = off + i * 50; rc(q, x, x + 30, -0.45, 0.45); }
  rc(q, 0, L, H - 0.9, H); rc(q, 0, L, -H, -H + 0.9);
  g.add(quads(q, RM.white, 0.025));
  for (const e of E) {
    const m = new T.Mesh(new T.PlaneGeometry(7.6, 9), numMat(e.n)); m.rotation.set(-Math.PI / 2, 0, e.s > 0 ? -Math.PI / 2 : Math.PI / 2); m.position.set(e.x + e.s * 52.5, 0, 0); m.renderOrder = 5; g.add(m);
    const pg = new T.PlaneGeometry(750, W * 0.62); pg.rotateX(-Math.PI / 2); pg.translate(e.x + e.s * 625, 0, 0); const rm = new T.Mesh(pg, RM.rub); rm.renderOrder = 4; g.add(rm);
  }
  if (r.use) { // in Betrieb, Richtung von b nach a: Befeuerung wie bei einer Präzisionspiste
    const LT = [], add = (x, y, z, c) => LT.push([x, y, z, c]), tb = E[1].x;
    for (let x = 60; x < L; x += 60) for (const sd of [1, -1]) add(x, 0.35, sd * (H + 1), x <= 600 ? LC.y : LC.w); // Rand, die letzten 600 m gelb
    let k = 0; for (let x = L - 7.5; x > 0; x -= 15, k++) add(x, 0.04, 0.6, x <= 300 ? LC.r : x <= 900 ? (k % 2 ? LC.r : LC.w) : LC.w); // Achse, Ende rot-weiss, dann rot
    if (r.use === 'arr') for (let a = 60; a <= 900; a += 60) for (const sd of [1, -1]) for (const o of [9, 10.5, 12]) add(tb - a, 0.04, sd * o, LC.w); // Aufsetzzone
    for (let a = 30; a <= 900; a += 30) for (const o of [-2, -1, 0, 1, 2]) add(tb + a, tb + a > L ? 1 : 0.04, o, LC.w); // Anflug: Barretten bis 900 m
    for (const sd of [1, -1]) for (let o = 4.5; o <= 15; o += 1.5) add(tb + 300, tb + 300 > L ? 1 : 0.04, sd * o, LC.w); // Querbalken bei 300 m
    for (let i = 0, n = Math.round(W / 3); i <= n; i++) add(0.3, 0.04, -H + i * W / n, LC.r); // Pistenende a: rot
    g.add(pts(LT, LM));
    const thr = [], end = []; for (let i = 0, n = Math.round(W / 3); i <= n; i++) { const z = -H + i * W / n; thr.push([tb + 0.3, 0.04, z, LC.g]); end.push([L - 0.3, 0.04, z, LC.r]); }
    r.thrL = pts(thr, LM); r.endL = pts(end, LM); r.tb = tb; g.add(r.thrL, r.endL); // Schwelle grün von aussen, Pistenende b rot von innen
    r.papi = pts(PAPI_A.map((a, i) => [tb - 330, 0.9, H + 15 + i * 9, LC.r]), PAM); g.add(r.papi); // PAPI links, 330 m nach der Schwelle
    const pk = [tb - 330, H + 15 + 13.5]; r.papiAC = [r.a[0] + (r.u[0] * pk[0] - r.u[1] * pk[1]) / 1000, r.a[1] + (r.u[1] * pk[0] + r.u[0] * pk[1]) / 1000];
  }
  g.position.set(xOf(r.a[0]), 0, zOf(r.a[1])); g.rotation.y = Math.atan2(-r.u[1], r.u[0]); g.scale.setScalar(PM);
  r.obj = g; r.mid = new T.Vector3(xOf((r.a[0] + r.b[0]) / 2), 0, zOf((r.a[1] + r.b[1]) / 2)); scene.add(g);
}
RWY.forEach(buildRunway);
// Schatten unter dem Flugzeug, nahe am Boden
const shadow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: RT.shadow, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 }));
shadow.rotation.order = 'YXZ'; shadow.visible = false; scene.add(shadow);
const lp = new T.Vector3(), pcol = new T.Color();
function updRunways() {
  const exE = EX * world.scale.y, s = st(fl.d), [ak, ck] = posAt(fl.d);
  for (const r of RWY) {
    const y = FP.elev[r.apt] * KFT * SC * exE + 0.3 * PM; r.obj.position.y = y; r.mid.y = y;
    r.obj.visible = camera.position.distanceTo(r.mid) < 9;
    if (!r.obj.visible || !r.use) continue;
    r.obj.updateMatrixWorld(); lp.copy(camera.position); r.obj.worldToLocal(lp);
    r.thrL.visible = lp.x > r.tb; r.endL.visible = lp.x < r.len * 1000 - 0.3;
    // PAPI: Höhenwinkel des Flugzeugs über der Anlage; Einheit weiss, wenn das Flugzeug höher ist als ihr Einstellwinkel
    const hm = Math.hypot(ak - r.papiAC[0], ck - r.papiAC[1]) * 1000, el = Math.atan2((s.ft - FP.elev[r.apt]) * 0.3048 - 0.9, Math.max(hm, 1)) / RAD;
    const c = r.papi.geometry.attributes.color; PAPI_A.forEach((a, i) => { pcol.setHex(r.use === 'arr' ? (el > a ? LC.w : LC.r) : (i < 2 ? LC.r : LC.w)); c.setXYZ(i, pcol.r, pcol.g, pcol.b); }); c.needsUpdate = true;
  }
}

/* Ansicht «Aircraft»: am Boden und bis 1000 ft über dem Platz alles in echter Grösse (Flugzeug, Piste, Höhe ohne Überhöhung);
   bis 15 000 ft wächst die Darstellung stetig in die Reiseflug-Ansicht (Flugzeug gross, Höhe 6-fach). Die Kamera bleibt gleich weit
   hinter dem Flugzeug, gemessen in Flugzeuglängen. Z.s: 0 = echt … 1 = Reiseflug; Z.f: Grösse von Flugzeug und Kameraabstand; Z.r: Anteil der Überhöhung */
const PS_REAL = PM / K195, ZH0 = 1000, ZH1 = 15000;
const Z = { s: 1, f: 1, r: 1 };
function zoomS(s, d) { const h = d <= 0 || d >= LNM ? 0 : s.ft - FP.elev[d < LNM / 2 ? 0 : 1], u = clamp(Math.log(Math.max(h, ZH0) / ZH0) / Math.log(ZH1 / ZH0), 0, 1); return u * u * (3 - 2 * u); }
function setZoom(S) { Z.s = S; Z.f = Math.pow(PS_REAL / PILOT_S, 1 - S); Z.r = (1 + (EX - 1) * S) / EX; world.scale.y = Z.r; }
plane.rotation.order = 'YZX'; // Kurs, dann Längsneigung, dann Querneigung
function placePlane() {
  const s = st(fl.d), a = st(fl.d - 1.5), b = st(fl.d + 1.5), c = configAt(s), air = smooth(c.h, 0, 300), [ak, ck, hd] = posAt(fl.d);
  poseE195(c);
  if (pilot) { setZoom(zoomS(s, fl.d)); planeS = PILOT_S * Z.f; }
  // Längsneigung aus der Bahn (mit der Überhöhung), nahe am Boden dazu der Anstellwinkel; Querneigung aus der Kurve
  const pitch = air * (Math.atan2((yFt(b.ft) - yFt(a.ft)) * Z.r, (b.d - a.d) * NM * SC) + (1 - Z.s) * 5 * RAD);
  const v = s.tas * 0.5144, kap = (posAt(fl.d + 0.2)[2] - posAt(fl.d - 0.2)[2]) / (0.4 * NM * 1000), bank = air * clamp(Math.atan(v * v * kap / 9.81), -0.45, 0.45);
  // am Boden stehen die Räder auf der Piste; in der Luft liegt die Bahn in der Rumpfmitte
  plane.position.set(xOf(ak), yFt(s.ft) * Z.r + (1 - air) * WHEEL * K195 * planeS, zOf(ck));
  plane.rotation.set(bank, -hd, pitch);
  plane.scale.setScalar(planeS);
  // Schatten unter dem Flugzeug, solange es nahe am Boden und in echter Grösse ist
  const sh = pilot && Z.s < 0.2 ? (1 - smooth(c.h, 0, 400)) * (1 - Z.s / 0.2) : 0; shadow.visible = sh > 0.01;
  if (shadow.visible) { shadow.material.opacity = sh; shadow.position.set(plane.position.x, gY(ak, ck) * Z.r + 0.4 * PM, plane.position.z); shadow.rotation.set(-Math.PI / 2, -hd, 0); shadow.scale.set(44 * PM * planeS / PS_REAL, 36 * PM * planeS / PS_REAL, 1); }
  if (pilot && !tw) { const [cp, ct] = pilotCam(); camera.position.copy(cp); controls.target.copy(ct); }
  hud(s);
  $('#pos').value = Math.round(fl.d); $('#posOut').textContent = Math.round(clamp(fl.d, 0, LNM)) + ' NM';
  chartPos(s);
  dirty = true;
}

/* ---------- Beschriftungen ---------- */
const labels = $('#labels'), L = [];
function mkLabel(html, cls, get, extra) { const d = document.createElement('div'); d.className = 'lbl' + (cls ? ' ' + cls : ''); d.innerHTML = html; labels.appendChild(d); const o = Object.assign({ d, get }, extra || {}); L.push(o); return o; }
MK.forEach(m => { m.lbl = mkLabel(`${m.t}<small>${m.s}</small>`, 'mk', () => { const [ak, ck] = posAt(m.d); return new T.Vector3(xOf(ak), yFt(st(m.d).ft) + mkR * 1.5, zOf(ck)); }, { mk: m }); m.lbl.d.style.setProperty('--c', m.c); });
F.airports.forEach(a => { a.lbl = mkLabel(`${a.name}<small>${a.icao} · ${a.altn ? 'alternate' : fmt(a.icao === 'LSZH' ? FP.elev[0] : FP.elev[1]) + ' ft'}</small>`, a.altn ? 'ap altn' : 'ap', () => new T.Vector3(xOf(a.at), gY(a.at, a.xt) + 0.15, zOf(a.xt)), { apt: a }); });
const CITIES = ['Geneva', 'Lyon', 'Toulouse', 'Bordeaux', 'Bilbao', 'Madrid'];
CITIES.forEach(n => { const [ak, ck] = F.places[n]; mkLabel(n, 'city', () => new T.Vector3(xOf(ak), gY(ak, ck) + 0.1, zOf(ck)), { place: { ak, ck } }); });
const REG = [['Alps', 205, -120], ['Massif Central', 470, -8], ['Pyrenees', 800, -110], ['Iberian Plateau', 1290, -55], ['Bay of Biscay', 985, 230, 1], ['Mediterranean', 565, -300, 1], ['Atlantic Ocean', 1660, 205, 1]];
REG.forEach(([n, ak, ck, sea]) => mkLabel(n, 'reg' + (sea ? ' sea' : ''), () => new T.Vector3(xOf(ak), gY(ak, ck) + 0.6, zOf(ck)), { reg: { ak, ck } }));
let refEnd = false;
const scaleL = [[0, 'MSL'], ...LEVELS.map(f => [f, 'FL' + f / 100]), [36089, 'Tropopause']].map(([ft, t]) => mkLabel(t, 'ref', () => new T.Vector3(refEnd ? xOf(LKM) + 3.4 : xOf(0) - 3.4, yFt(ft), 0), { grid: true }));
const atmL = [['Troposphere', 24000], ['Stratosphere', 44500]].map(([t, ft]) => mkLabel(t, 'atm', () => new T.Vector3(xOf(300 * NM), yFt(ft), 0), { atm: true }));
const nmL = []; for (let n = 0; n <= 900; n += 100) nmL.push(mkLabel(n + ' NM', 'nm', () => new T.Vector3(xOf(n * NM), BASE - 0.7, 0), { axis: true }));
['Geneva', 'Lyon', 'Clermont-Ferrand', 'Biarritz', 'Burgos', 'Valladolid', 'Salamanca'].forEach(n => { const [ak] = F.places[n]; mkLabel(n, 'trk', () => new T.Vector3(xOf(ak), BASE - 0.7, 0), { axis: true, trk: true }); });
F.airports.filter(a => !a.altn).forEach(a => mkLabel(`<b>${a.name}</b>`, 'trk', () => new T.Vector3(xOf(a.at), BASE - 0.7, 0), { aptAx: true }));
/* Ausweichflugplatz: Durchstarten in Lissabon, dann nach Porto (Alternate fuel) */
const altnG = new T.Group(); altnG.visible = false; world.add(altnG);
function buildAltn() {
  for (const o of [...altnG.children]) { o.geometry.dispose(); altnG.remove(o); }
  const A = F.airports.find(a => a.icao === 'LPPT'), B = F.airports.find(a => a.altn), pts = [];
  for (let k = 0; k <= 60; k++) { const u = k / 60, ak = A.at + (B.at - A.at) * u, ck = A.xt + (B.xt - A.xt) * u, ft = 355 + Math.sin(Math.PI * u) * 14000; pts.push(new T.Vector3(xOf(ak), Math.max(yFt(ft), gY(ak, ck) + 0.05), zOf(ck))); }
  const curve = new T.CatmullRomCurve3(pts), N = 26, mat = new T.MeshBasicMaterial({ color: 0x7c5cf0 });
  for (let k = 0; k < N; k += 2) { const seg = []; for (let q = 0; q <= 4; q++) seg.push(curve.getPoint((k + q / 4) / N)); altnG.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(seg), 6, tubeR * 0.8, 8, false), mat)); }
}
const altnL = mkLabel(`To the alternate<small>Porto · ${t1(FU.altn)} alternate fuel</small>`, 'mk', () => { const A = F.airports.find(a => a.icao === 'LPPT'), B = F.airports.find(a => a.altn), ak = (A.at + B.at) / 2, ck = (A.xt + B.xt) / 2; return new T.Vector3(xOf(ak), yFt(14355), zOf(ck)); }, { altn: true, mk: { p: 1 } });
altnL.d.style.setProperty('--c', '#7c5cf0');
const planeL = mkLabel('', 'plane', () => plane.position.clone().add(new T.Vector3(0, -0.12 * planeS, 0)), { plane: true });

/* ---------- Anzeige oben rechts ---------- */
const hudEl = $('#hud');
let hudKey = '';
const SEGS = [['clb', 0, FP.TOC], ['crz', FP.TOC, FP.TOD], ['des', FP.TOD, FP.GS_INT], ['app', FP.GS_INT, LNM]];
const routeBar = SEGS.map(([g, a, b]) => `<i style="width:${((b - a) / LNM * 100).toFixed(2)}%;background:${PH[g].c}"></i>`).join('');
function hud(s) {
  const g = grp(s.ph), name = phaseName(s), mach = s.ft > FP.XOVER - 50 && s.d < FP.TOD + 40 || s.ph === 'des' && s.ft > FP.XOVER_D;
  const res = FU.cont + FU.altn + FU.fres, trip = Math.max(0, s.fob - res), pos = s.d / LNM * 100;
  const key = [name, lvl(s), mach, s.m.toFixed(2), Math.round(s.cas), Math.round(s.gs), Math.round(s.d), Math.round(s.fob / 10)].join('|'); if (key === hudKey) return; hudKey = key;
  hudEl.innerHTML = `<div class="top"><span class="ph" style="--c:${PH[g].c}">${name}</span><span class="lv">${lvl(s)}</span></div>
<div class="tiles"><div${mach ? ' class="on"' : ''}><b>M${s.m.toFixed(2)}</b><span>Mach</span></div><div${mach ? '' : ' class="on"'}><b>${Math.round(s.cas)} kt</b><span>CAS</span></div><div><b>${Math.round(s.gs)} kt</b><span>Ground speed</span></div></div>
<div class="rt"><div class="bar">${routeBar}</div><div class="rest" style="width:${(100 - pos).toFixed(2)}%"></div><div class="pin" style="left:${pos.toFixed(2)}%"></div></div>
<div class="row"><span><b>${Math.round(s.d)} NM</b> flown</span><span><b>${Math.round(LNM - s.d)} NM</b> to go</span></div>
<div class="row"><span>Time <b>${hm(s.t)}</b> of ${hm(total)}</span><span>TAS <b>${Math.round(s.tas)} kt</b></span></div>
<div class="fuel"><span>Fuel</span><div class="gauge" title="Fuel on board: reserves (red) and trip fuel left (blue)"><i style="width:${(res / FU.tof * 100).toFixed(2)}%;background:${PH.app.c}"></i><i style="width:${(trip / FU.tof * 100).toFixed(2)}%;background:${PH.crz.c}"></i></div><b>${fmt(s.fob)} kg</b></div>
<div class="row"><span>Mass</span><span><b>${t1(s.mass)}</b></span></div>
<p class="sum">${Math.round(s.d)} NM · ${hm(s.t)} · ${t1(s.fob)} fuel · ${t1(s.mass)}</p>`;
  planeL.d.textContent = AC + ' · ' + lvl(s);
}

/* ---------- Diagramm, Phasen, Treibstoff, Info ---------- */
const CH = { x0: 36, x1: 304, y0: 136, y1: 18 };
const cx = d => CH.x0 + (CH.x1 - CH.x0) * d / LNM, cyFt = ft => CH.y0 - (CH.y0 - CH.y1) * ft / 40000, cyKg = kg => CH.y0 - (CH.y0 - CH.y1) * kg / 10000;
function buildChart() {
  let s = '<defs>' + Object.entries(PH).map(([k, p]) => `<linearGradient id="cg-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.c}" stop-opacity=".32"/><stop offset="1" stop-color="${p.c}" stop-opacity=".03"/></linearGradient>`).join('') + '</defs>';
  for (const ft of [10000, 20000, 30000, 40000]) s += `<line x1="${CH.x0}" x2="${CH.x1}" y1="${cyFt(ft)}" y2="${cyFt(ft)}" stroke="currentColor" stroke-opacity=".1"/><text x="${CH.x0 - 5}" y="${cyFt(ft) + 3}" text-anchor="end">FL${ft / 100}</text>`;
  for (const kg of [2500, 5000, 7500, 10000]) s += `<text x="${CH.x1 + 5}" y="${cyKg(kg) + 3}">${kg / 1000} t</text>`;
  for (let n = 0; n <= 900; n += 200) s += `<text x="${cx(n)}" y="${CH.y0 + 14}" text-anchor="middle">${n}</text>`;
  s += `<text x="${CH.x1}" y="${CH.y0 + 28}" text-anchor="end">NM</text>`;
  s += `<line x1="${CH.x0}" x2="${CH.x1}" y1="${CH.y0}" y2="${CH.y0}" stroke="currentColor" stroke-opacity=".3"/>`;
  let cur = null, pts = [];
  const flush = () => { if (pts.length < 2) return; const c = PH[cur].c, poly = pts.map(p => `${cx(p.d).toFixed(1)},${cyFt(p.ft).toFixed(1)}`).join(' ');
    s += `<polygon points="${cx(pts[0].d).toFixed(1)},${CH.y0} ${poly} ${cx(pts[pts.length - 1].d).toFixed(1)},${CH.y0}" fill="url(#cg-${cur})"/><polyline points="${poly}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`; };
  for (const p of P) { const g = grp(p.ph); if (g !== cur) { if (pts.length) { pts.push(p); flush(); } cur = g; pts = [p]; } else pts.push(p); }
  flush();
  s += `<polyline points="${P.filter((p, i) => i % 3 === 0 || i === P.length - 1).map(p => `${cx(p.d).toFixed(1)},${cyKg(p.fob).toFixed(1)}`).join(' ')}" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  for (const [d, t] of [[FP.TOC, 'ToC'], [FP.TOD, 'ToD']]) s += `<text x="${cx(d)}" y="${CH.y1 - 6}" text-anchor="middle" class="k">${t}</text>`;
  s += `<line id="chCur" x1="0" x2="0" y1="${CH.y1 - 2}" y2="${CH.y0}" stroke="${ACC}" stroke-width="1.5"/><circle id="chDot" r="4.5" fill="${ACC}" stroke="#fff" stroke-width="1.5"/>`;
  $('#chart').innerHTML = s; $('#chart').style.color = 'var(--ar-text)';
  $('#chartLegend').innerHTML = Object.values(PH).map(p => `<span><i style="--c:${p.c}"></i>${p.n}</span>`).join('') + '<span><i style="--c:var(--ar-muted);height:0;border-top:2px dashed var(--ar-muted);background:none"></i>Fuel on board (right scale)</span>';
}
function chartPos(s) { const l = $('#chCur'), c = $('#chDot'); if (!l) return; l.setAttribute('x1', cx(s.d)); l.setAttribute('x2', cx(s.d)); c.setAttribute('cx', cx(s.d)); c.setAttribute('cy', cyFt(s.ft)); }
function buildLegs() {
  const seg = [['clb', 'Climb', 0, FP.TOC], ['crz', 'Cruise FL360', FP.TOC, FP.STEP[0]], ['crz', 'Step climb to FL380', FP.STEP[0], FP.STEP[1]], ['crz', 'Cruise FL380', FP.STEP[1], FP.TOD], ['des', 'Descent', FP.TOD, FP.GS_INT], ['app', 'Approach and landing', FP.GS_INT, LNM]];
  $('#legs').innerHTML = seg.map(([g, n, a, b]) => { const A = st(a), B = st(b); return `<li data-d="${a}"><span class="sw" style="--c:${PH[g].c}"></span><span><b>${n}</b>${Math.round(a)}–${Math.round(b)} NM · ${Math.round(B.t - A.t)} min</span><em>${fmt(B.fu - A.fu)} kg</em></li>`; }).join('');
  $$('#legs li').forEach(li => li.addEventListener('click', () => { fl.play = false; fl.d = +li.dataset.d + 0.5; placePlane(); }));
}
const FCOL = { taxi: '#8c9cab', trip: PH.crz.c, cont: '#6fa0f5', altn: '#7c5cf0', fres: PH.app.c, extra: PH.clb.c, disc: '#9bd3b8' };
function buildFuel() {
  const rows = [['taxi', 'Taxi', 'Engine start and taxi in Zurich'], ['trip', 'Trip fuel', 'Take-off to landing in Lisbon'], ['cont', 'Contingency', '5 % of the trip fuel, at least 5 minutes holding'], ['altn', 'Destination alternate', 'Missed approach in Lisbon, then to Porto'], ['fres', 'Final reserve', '30 minutes holding at 1500 ft'], ['extra', 'Extra fuel', 'For expected delays, set by the operator'], ['disc', 'Discretionary fuel', 'At the commander’s discretion']];
  const v = k => k === 'extra' || k === 'disc' ? 0 : FU[k];
  $('#stack').innerHTML = rows.filter(r => v(r[0])).map(([k]) => `<i style="--c:${FCOL[k]};width:${v(k) / FU.block * 100}%"></i>`).join('');
  $('#fuelTab').innerHTML = rows.map(([k, n, s]) => `<tr><td><i style="--c:${FCOL[k]}"></i>${n}<small>${s}</small></td><td>${fmt(v(k))} kg</td></tr>`).join('') + `<tr class="sum"><td>Block fuel</td><td>${fmt(FU.block)} kg</td></tr>`;
  $('#massBox').innerHTML = [[FP.ZFM, 'Zero fuel mass', 'aircraft, crew, passengers, cargo'], [FP.TOM, 'Take-off mass', 'ZFM + take-off fuel ' + t1(FU.tof)], [FP.LM, 'Landing mass', 'TOM − trip fuel ' + t1(FU.trip)]].map(([m, n, s]) => `<div><b>${t1(m)}</b><span><b style="display:inline;font-size:12px">${n}</b><br>${s}</span></div>`).join('');
}
function buildInfo() {
  $('#specs').innerHTML = [[fmt(LNM) + ' NM', 'Great circle, 1724 km'], [hm(total) + ' h', 'Take-off to landing'], ['FL360 · FL380', 'Cruise with step climb'], ['M' + SPD.crz_m.toFixed(2).slice(1), 'Cruise speed'], [t1(FU.trip), 'Trip fuel'], ['25 kt', 'Headwind in cruise']].map(s => `<li><b>${s[0]}</b><span>${s[1]}</span></li>`).join('');
}

/* ---------- Lektionen ---------- */
const LESSONS = [
  { g: 'The flight' },
  { t: 'Reading the profile', s: `Zurich to Lisbon: ${fmt(LNM)} NM in ${hm(total)} h`, set: { view: 'over', d: 512 },
    b: `<p>The model shows a typical ${AC} flight from Zurich (LSZH, 1416 ft) to Lisbon (LPPT, 355 ft) along the great circle: ${fmt(LNM)} NM, initial true track 242°. The coloured path is the vertical profile.</p>
<ul><li><b class="phw"><i style="background:${PH.clb.c}"></i>Climb</b> to the top of climb</li><li><b class="phw"><i style="background:${PH.crz.c}"></i>Cruise</b> at FL360, later FL380</li><li><b class="phw"><i style="background:${PH.des.c}"></i>Descent</b> from the top of descent</li><li><b class="phw"><i style="background:${PH.app.c}"></i>Approach</b> and landing</li></ul>
<p>Heights are stretched 20 times, in the profile view 30 times: otherwise the cruise at 11.6 km would be a thin line over 1724 km.</p>`, acts: [['over', 'Overview'], ['prof', 'Profile']],
    x: 'In flight planning the climb and the descent are taken from tables or graphs (time, fuel and distance). The cruise is what remains of the distance between top of climb and top of descent.',
    q: { q: 'In which phase does the aircraft burn the most fuel per hour?', a: ['Take-off and climb', 'Cruise', 'Descent'], c: 0, why: 'Take-off and climb need high thrust. The cruise needs much less, and the descent is flown with the thrust levers near idle.' } },
  { t: 'Take-off and climb to FL100', s: '250 kt below FL100', set: { view: 'climb', d: 12 }, acts: [['fly:to', 'Watch the take-off']],
    b: `<p>The ${AC} takes off from runway 28, turns left towards the south-west and climbs at 250 kt CAS. The crew retracts the gear after lift-off and the flaps by about 3000 ft above the airport. Below FL100 the usual speed limit in Europe is 250 kt; the flight management system uses it as its default.</p><p>Passing the transition altitude of Zurich (7000 ft) the crew sets 1013.25 hPa. From now on the height is a flight level.</p>`,
    x: 'SERA Appendix 4: at most 250 kt IAS below 10,000 ft AMSL in airspace classes D, E, F and G, and for VFR flights also in class C. Classes A and B, and IFR flights in class C, have no SERA speed limit; departure procedures and ATC often set one.',
    q: { q: 'Under SERA, an IFR flight in class D airspace below 10,000 ft AMSL may fly at most …', a: ['250 kt IAS', '250 kt groundspeed', 'any speed'], c: 0, why: 'SERA Appendix 4: 250 kt IAS below 10,000 ft AMSL in classes D to G (VFR also in class C).' } },
  { t: 'Climb: first CAS, then Mach', s: 'Crossover at FL' + Math.round(FP.XOVER / 100), set: { view: 'climb', d: Math.round(XO[0]) },
    b: `<p>At FL100 the aircraft accelerates to ${SPD.clb_cas} kt CAS and keeps this speed. Climbing at constant CAS, the Mach number rises: the air gets colder and the speed of sound smaller.</p><p>At about FL${Math.round(FP.XOVER / 100)} ${SPD.clb_cas} kt equal Mach ${SPD.clb_m}: the <b>crossover altitude</b>. Above it the aircraft climbs at constant Mach ${SPD.clb_m}, and the CAS falls. In the cruise it flies at Mach ${SPD.crz_m}.</p>`,
    x: 'Climbing at constant CAS, the Mach number and the TAS increase. Climbing at constant Mach, the CAS decreases; the TAS decreases up to the tropopause and stays constant above it, where the temperature no longer changes.',
    q: { q: 'Above the crossover altitude the aircraft climbs at constant Mach. What does the CAS do?', a: ['It increases', 'It stays the same', 'It decreases'], c: 2, why: 'At constant Mach the CAS falls with height, because the air pressure falls faster than the speed of sound.' } },
  { t: 'Top of climb and cruise level', s: 'FL360: even levels westbound', set: { view: 'climb', d: FP.TOC },
    b: `<p>After ${FP.TOC} NM and ${Math.round(st(FP.TOC).t)} minutes the ${AC} levels off at FL360: the <b>top of climb</b> (ToC).</p><p>The magnetic track is about 240°. Under the semicircular rule tracks from 180° to 359° use the even levels (FL340, FL360, FL380 …), tracks from 000° to 179° the odd levels. Between FL290 and FL410 the levels are 1000 ft apart (RVSM).</p>`,
    x: 'Semicircular rule (SERA Appendix 3): magnetic track 000° to 179° odd levels, 180° to 359° even levels. In RVSM airspace (FL290 to FL410) the levels are 1000 ft apart: eastbound FL290, 310, 330 …, westbound FL300, 320, 340 …',
    q: { q: 'IFR flight in RVSM airspace, magnetic track 240°. Which level is correct?', a: ['FL350', 'FL360', 'FL370'], c: 1, why: 'Westbound (180° to 359°) means an even level: FL360.' } },
  { t: 'Step climb', s: 'Lighter aircraft, higher level: FL380', set: { view: 'prof', d: FP.STEP[1] },
    b: `<p>As the fuel burns the aircraft gets lighter and its optimum level rises. After ${FP.STEP[0]} NM, with ${t1(st(FP.STEP[0]).fu)} burnt, the crew climbs to FL380. Westbound the next level is 2000 ft higher: even to even.</p>`,
    x: 'The lighter the aircraft, the higher its optimum altitude. The maximum altitude is limited by the thrust available and by the margin to buffet: the aircraft must still be able to pull 1.3 g without buffet.',
    q: { q: 'Why does the optimum altitude rise during a long flight?', a: ['The air gets warmer', 'The aircraft gets lighter as it burns fuel', 'The headwind gets weaker'], c: 1, why: 'Less mass needs less lift, so the aircraft can fly at its best angle of attack in thinner air.' } },
  { g: 'Arrival' },
  { t: 'Top of descent', s: '3 NM per 1000 ft', set: { view: 'desc', d: FP.TOD },
    b: `<p>The descent starts ${Math.round(LNM - FP.TOD)} NM before Lisbon: the <b>top of descent</b> (ToD). Rule of thumb: 3 NM per 1000 ft to lose, plus about 10 NM to slow down.</p><p>(38,000 − 355) ft ÷ 1000 × 3 ≈ 113 NM, plus 10 NM ≈ 123 NM.</p>`,
    x: 'On a 3° path the aircraft loses about 300 ft per NM: height to lose ÷ 300 = distance in NM. The rate of descent is about 5 × groundspeed in ft/min, so a tailwind needs a higher rate of descent or an earlier top of descent.',
    q: { q: 'Cruise at FL350, airport at sea level. With 3 NM per 1000 ft, how far out does the descent start (without the extra for slowing down)?', a: ['35 NM', '105 NM', '350 NM'], c: 1, why: '35,000 ft ÷ 1000 × 3 = 105 NM.' } },
  { t: 'Descent: first Mach, then CAS', s: `M${SPD.des_m.toFixed(2).slice(1)}, ${SPD.des_cas} kt, 250 kt below FL100`, set: { view: 'desc', d: Math.round(XO[1]) },
    b: `<p>The descent starts at Mach ${SPD.des_m}. Lower down the same Mach means more CAS: at about FL${Math.round(FP.XOVER_D / 100)} Mach ${SPD.des_m} equals ${SPD.des_cas} kt. Below it the aircraft descends at ${SPD.des_cas} kt and slows to 250 kt before FL100.</p>`,
    x: 'The relation between CAS and Mach depends only on pressure. So the crossover altitude depends only on the CAS and Mach chosen, not on the temperature or the mass.',
    q: { q: 'The aircraft descends at constant Mach. What does the CAS do?', a: ['It increases', 'It stays the same', 'It decreases'], c: 0, why: 'Lower down the air pressure is higher, so the same Mach number means a higher CAS.' } },
  { t: 'Approach and landing', s: 'ILS runway 20 at Lisbon', set: { view: 'desc', d: FP.GS_INT }, acts: [['fly:app', 'Watch the landing']],
    b: `<p>About 10 NM out, 3000 ft above the airport, the aircraft intercepts the 3° glide path of runway 20: about 300 ft per NM. The flaps come out in steps, the gear goes down at about 2000 ft above the airport, and the ${AC} lands with full flaps at about 130 kt.</p><p>The threshold of runway 20 is displaced: the arrows mark a part of the runway that may be used for take-off and for the landing roll from the other direction, but not for touching down.</p>`,
    x: 'Rate of descent on a 3° glide path ≈ 5 × groundspeed: at 140 kt about 700 ft/min. With a tailwind the groundspeed and the rate of descent are higher.',
    q: { q: 'Groundspeed 140 kt on a 3° glide path. About what rate of descent?', a: ['420 ft/min', '700 ft/min', '1400 ft/min'], c: 1, why: 'Rule of thumb: 5 × groundspeed = 5 × 140 = 700 ft/min.' } },
  { g: 'Fuel and mass' },
  { t: 'The fuel plan', s: `${t1(FU.block)} in the tanks at the gate`, set: { view: 'plan', d: 0 }, acts: [['tab:fuel', 'Open the fuel plan']],
    b: `<p>Taxi ${fmt(FU.taxi)} kg, trip fuel ${t1(FU.trip)}, contingency ${fmt(FU.cont)} kg, destination alternate fuel to Porto ${t1(FU.altn)} and the final reserve for 30 minutes (${t1(FU.fres)}): together ${t1(FU.block)} block fuel.</p>`,
    x: 'Basic fuel scheme (Regulation (EU) 2021/1296, CAT.OP.MPA.181): contingency fuel is the higher of 5 % of the trip fuel and 5 minutes of holding at 1500 ft above the destination. Final reserve for turbine aeroplanes: 30 minutes of holding at 1500 ft above the aerodrome.',
    q: { q: 'Trip fuel 4000 kg. Five minutes of holding need 130 kg. How much contingency fuel?', a: ['130 kg', '200 kg', '400 kg'], c: 1, why: 'The higher of 5 % of the trip fuel (200 kg) and 5 minutes of holding (130 kg): 200 kg.' } },
  { t: 'Fuel and mass en route', s: `From ${t1(FP.TOM)} to ${t1(FP.LM)}`, set: { view: 'arr', d: LNM - 0.2 }, acts: [['tab:fuel', 'Fuel and masses']],
    b: `<p>Take-off mass = zero fuel mass ${t1(FP.ZFM)} + take-off fuel ${t1(FU.tof)} = ${t1(FP.TOM)}. Every kilogram burnt makes the aircraft lighter: landing mass ${t1(FP.LM)}. The reserves of ${t1(FU.cont + FU.altn + FU.fres)} are still in the tanks.</p>`,
    x: 'The highest allowed take-off mass is the lowest of three: the maximum take-off mass, the maximum landing mass + trip fuel, and the maximum zero fuel mass + take-off fuel.',
    q: { q: 'Zero fuel mass 48.0 t, take-off fuel 6.0 t, trip fuel 4.0 t. What is the landing mass?', a: ['44.0 t', '50.0 t', '54.0 t'], c: 1, why: 'Take-off mass 48.0 + 6.0 = 54.0 t, landing mass 54.0 − 4.0 = 50.0 t.' } },
];
const lessonItems = LESSONS.filter(l => !l.g);
let curLes = -1;
function buildLessons() {
  let i = 0;
  $('#lessons').innerHTML = LESSONS.map(l => l.g ? `<p class="lgrp">${l.g}</p>` : (() => { const k = i++; return `<div class="lc" data-l="${k}"><button type="button" aria-expanded="false"><span class="n">${k + 1}</span><span><b>${l.t}</b><small>${l.s}</small></span></button><div class="lb">${l.b}${l.acts ? `<div class="acts">${l.acts.map(([v, n]) => `<button type="button" class="btn" data-go="${v}">${n}</button>`).join('')}</div>` : ''}${l.x ? `<div class="ar-exam"><b>Exam tip</b> ${l.x}</div>` : ''}${l.q ? `<div class="quiz"><p class="q">${l.q.q}</p>${l.q.a.map((a, j) => `<button type="button" data-j="${j}">${a}</button>`).join('')}<p class="why"></p></div>` : ''}</div></div>`; })()).join('');
  $$('.lc>button').forEach(b => b.addEventListener('click', () => { const k = +b.parentNode.dataset.l; openLesson(curLes === k ? -1 : k); }));
  $$('.lc [data-go]').forEach(b => b.addEventListener('click', () => { const g = b.dataset.go; if (g.startsWith('tab:')) Rahmen.show(g.slice(4), true); else if (g.startsWith('fly:')) fly(g.slice(4)); else go(g); }));
  $$('.quiz').forEach(q => { const Q = lessonItems[+q.closest('.lc').dataset.l].q;
    q.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const j = +b.dataset.j;
      q.querySelectorAll('button').forEach(x => { x.disabled = true; const jj = +x.dataset.j; if (jj === Q.c) x.classList.add('ok'); else if (jj === j) x.classList.add('bad'); });
      q.querySelector('.why').innerHTML = (j === Q.c ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + Q.why; })); });
}
function fly(w) { // Start oder Landung in der Ansicht «Aircraft» abspielen, ab Beginn des Startlaufs bzw. ab dem Gleitweg
  fl.d = w === 'to' ? D0 : FP.GS_INT; go('pilot'); fl.play = true; $('#playBtn').textContent = 'Pause';
}
function openLesson(k) {
  curLes = k;
  $$('.lc').forEach(c => { const on = +c.dataset.l === k; c.classList.toggle('on', on); c.querySelector('button').setAttribute('aria-expanded', on); });
  if (k < 0) return;
  const s = lessonItems[k].set || {};
  fl.play = false; $('#playBtn').textContent = 'Play';
  if (s.d !== undefined) { fl.d = s.d; placePlane(); }
  if (s.view) go(s.view);
  if (s.tab) Rahmen.show(s.tab, true);
}

/* ---------- Kamera, Überhöhung ---------- */
const VIEWS = {
  over: { ex: 20, cut: false, grid: false, mk: ['toc', 'step', 'tod'], p: [-150, 118, 170], t: [0, 8, -22] },
  plan: { ex: 20, cut: false, grid: false, altn: true, mk: [], p: [-150, 118, 170], t: [0, 8, -22] },
  prof: { ex: 30, cut: true, grid: true, mk: ['fl100c', 'toc', 'step', 'tod', 'fl100d'], p: [-7, 56, 270], t: [-7, 35, -6] },
  top: { ex: 20, cut: false, grid: false, mk: ['toc', 'step', 'tod'], p: [0, 300, -0.01], t: [0, 0, 0] },
  climb: { ex: 30, cut: true, grid: true, mk: ['fl100c', 'xoc', 'toc'], p: [xOf(150), 34, 102], t: [xOf(150), 14, -6] },
  desc: { ex: 20, cut: true, grid: true, refEnd: true, mk: ['tod', 'xod', 'fl100d', 'gs'], p: [xOf(1635), 29, 70], t: [xOf(1635), 9, -6] },
  arr: { ex: 20, cut: false, grid: false, altn: true, mk: ['gs'], p: [xOf(1655) - 24, 63, -88], t: [xOf(1655), 3, 6] },
};
// Handy (Bild fast quadratisch): eigene Blickwinkel, damit die ganze Strecke Platz hat
const PHONE = {
  over: { mk: [], p: [120, 237, 154], t: [0, 0, -5] },
  prof: { ex: 50, mk: ['toc', 'tod'], p: [-13, 58, 365], t: [-13, 40, -6] },
  top: { p: [0, 330, -0.01], t: [0, 0, 0] },
  climb: { p: [xOf(160), 46, 170], t: [xOf(160), 20, -6] },
  desc: { p: [xOf(1608), 34, 110], t: [xOf(1608), 9, -6] },
};
let tw = null, exTouched = false, gridOn = false;
function setMk(list) { mkShow = list || null; MK.forEach(m => { if (m.g) m.g.visible = !mkShow || mkShow.includes(m.id); }); dirty = true; }
function go(id) {
  let p, t;
  pilot = null;
  if (id === 'pilot') {
    // Hinter und neben dem Flugzeug, das Flugzeug in fester Grösse; beim Abspielen fliegt die Kamera mit
    setCut(false); trackG.visible = false; gridOn = false; gridG.visible = false; altnG.visible = false; setMk(['toc', 'step', 'tod']); refEnd = false; scaleL.forEach(o => o.d.classList.remove('end'));
    // weniger überhöht als die Übersicht: sonst steigt das Flugzeug nach dem Start fast senkrecht
    if (!exTouched && EX !== PILOT_EX) setExag(PILOT_EX);
    pilot = { off: new T.Vector3(-6.4, 2.3, 2.4), look: new T.Vector3(6, -1.2, -0.4), offG: new T.Vector3(-6.4, 1.6, 1.0), lookG: new T.Vector3(7, -0.6, -0.15) }; curtain.visible = false;
    placePlane(); [p, t] = pilotCam();
  } else {
    curtain.visible = $('#curBtn').checked; setZoom(1); pathG.visible = true;
    const v = VIEWS[id]; if (!v) return;
    const asp = stage.clientWidth / Math.max(1, stage.clientHeight), ph = asp < 1.15 && PHONE[id], ex = (ph && ph.ex) || v.ex;
    if (!exTouched && ex !== EX) setExag(ex);
    setCut(v.cut); gridOn = v.grid; refEnd = !!v.refEnd; scaleL.forEach(o => o.d.classList.toggle('end', refEnd)); gridG.visible = gridOn && $('#gridBtn').checked; altnG.visible = !!v.altn; setMk(ph && ph.mk || v.mk);
    p = new T.Vector3(...(ph ? ph.p : v.p)); t = new T.Vector3(...(ph ? ph.t : v.t));
    if (!ph && asp < 1.15) p.sub(t).multiplyScalar(1.9).add(t);
  }
  tw = { p0: camera.position.clone(), t0: controls.target.clone(), p1: p, t1: t, s: performance.now(), d: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 1100 };
  $$('#camSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === id));
}
function setExag(x) {
  EX = x; $('#exag').value = x; $('#exagOut').textContent = x + ' ×';
  setTerrainY(); buildCap(); buildPath(); buildCurtain(); buildTrack(); buildMarkers(); buildGrid(); buildAltn(); placePlane(); dirty = true;
}
const PILOT_S = 1.3, PILOT_EX = 6;
function pilotCam() { // Kamera folgt dem Kurs und 60 % der Längsneigung, Abstand mit dem Zoom; bleibt über dem Gelände
  // nahe am Boden (Z.s 0) sitzt die Kamera tiefer und fast genau hinter dem Flugzeug: Piste und Anflugbefeuerung liegen voraus in der Bildmitte
  const q = new T.Quaternion().setFromEuler(new T.Euler(0, plane.rotation.y, plane.rotation.z * 0.6, 'YZX'));
  const off = pilot.offG.clone().lerp(pilot.off, Z.s), look = pilot.lookG.clone().lerp(pilot.look, Z.s);
  const p = plane.position.clone().add(off.multiplyScalar(Z.f).applyQuaternion(q)), t = plane.position.clone().add(look.multiplyScalar(Z.f).applyQuaternion(q));
  const g = gY(p.x / SC + LKM / 2, p.z / SC) * Z.r + 0.5 * Z.f; if (p.y < g) { t.y += g - p.y; p.y = g; }
  return [p, t];
}
function sizeToView() { // Bahn, Marken und Flugzeug wachsen mit dem Abstand der Kamera, damit sie lesbar bleiben
  // ganz nah (unter 2 Einheiten, z. B. nach Start oder Landung in echter Grösse) werden Bahn und Flugzeug weiter kleiner, bis zur echten Grösse
  const dist = camera.position.distanceTo(controls.target), r = pilot ? 0.025 * Z.f : dist < 2 ? dist * 0.025 : clamp(dist * 0.0016, 0.05, 0.42), ps = dist < 2 ? Math.max(PS_REAL, dist * 0.175) : clamp(dist * 0.024, 0.35, 6.5);
  if (Math.abs(r / tubeR - 1) > 0.25) { tubeR = r; mkR = r * 1.9; buildPath(); buildMarkers(); buildAltn(); buildTrack(); }
  if (!pilot && Math.abs(ps / planeS - 1) > 0.15) { planeS = ps; placePlane(); }
  pathG.visible = !pilot || Z.s > 0.3; // nahe am Boden in echter Grösse ohne Bahn-Schlauch
  if (pilot) { const k = Math.sqrt(Z.f); scene.fog.near = 40 * k; scene.fog.far = 320 * k; } else { scene.fog.near = dist * (cutOn ? 0.9 : 0.9); scene.fog.far = dist * (cutOn ? 1.35 : 2.8); }
  const near = clamp(dist * 0.004, 0.00005, 1.5); if (Math.abs(near / camera.near - 1) > 0.2) { camera.near = near; camera.updateProjectionMatrix(); }
}

/* ---------- Hell und dunkel ---------- */
const THEME = {
  light: { top: '#3b7bd4', hor: '#dde8f3', bot: '#d3dfeb', sunC: '#fff3d6', glow: '#0a0806', fog: '#dde8f3', hemi: 0.85, sun: 0.6, grid: 0x33404f, drop: 0x0e1b2c, tint: [1, 1, 1], map: [1, 1, 1], capTop: '#a5845f', capBot: '#5a4734', sea: '#4a8fd0', track: 0xffffff },
  dark: { top: '#040a1a', hor: '#232c4a', bot: '#161c31', sunC: '#ffb27a', glow: '#7a3a1c', fog: '#1e2742', hemi: 0.45, sun: 0.32, grid: 0xc7d2e0, drop: 0xdfe8f5, tint: [0.52, 0.58, 0.75], map: [0.44, 0.5, 0.66], capTop: '#6c5741', capBot: '#2b2219', sea: '#2b5e90', track: 0xdfe8f5 },
};
function isDark() { const t = document.documentElement.getAttribute('data-theme'); return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; }
function applyTheme() {
  const d = isDark(), th = THEME[d ? 'dark' : 'light'];
  skyU.uTop.value.set(th.top); skyU.uHor.value.set(th.hor); skyU.uBot.value.set(th.bot); skyU.uSunC.value.set(th.sunC); skyU.uGlow.value.set(th.glow); skyU.uDark.value = d ? 1 : 0;
  scene.fog.color.set(th.fog); hemi.intensity = th.hemi; sunL.intensity = th.sun; gridMat.color.set(th.grid); dropMat.color.set(th.drop);
  hemi.color.set(d ? 0x9fb0d8 : 0xffffff); terrU.uTint.value.setRGB(...th.tint); mapMat.color.setRGB(...th.map); trackMat.color.set(th.track);
  CAPC.top.set(th.capTop); CAPC.bot.set(th.capBot); CAPC.sea.set(th.sea); buildCap();
  LM.opacity = d ? 1 : 0.6; PAM.opacity = d ? 1 : 0.85; dirty = true;
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ---------- Bedienung ---------- */
cv.addEventListener('pointerdown', () => $('#hint').classList.add('gone'));
$$('#camSeg button').forEach(b => b.addEventListener('click', () => go(b.dataset.v)));
$('#playBtn').addEventListener('click', () => { if (fl.d >= DEND - 0.01) fl.d = D0; fl.play = !fl.play; $('#playBtn').textContent = fl.play ? 'Pause' : 'Play'; });
$('#resetBtn').addEventListener('click', () => { fl.d = D0; fl.play = false; $('#playBtn').textContent = 'Play'; placePlane(); });
$('#pos').addEventListener('input', () => { const v = +$('#pos').value; fl.d = v <= 0 ? D0 : v >= Math.ceil(LNM) ? DEND : v; fl.play = false; $('#playBtn').textContent = 'Play'; placePlane(); });
$('#exag').addEventListener('input', () => { exTouched = true; setExag(+$('#exag').value); });
$('#lblBtn').addEventListener('change', () => { dirty = true; });
$('#curBtn').addEventListener('change', () => { curtain.visible = $('#curBtn').checked; dirty = true; });
$('#gridBtn').addEventListener('change', () => { gridG.visible = gridOn && $('#gridBtn').checked; dirty = true; });
$('#placeBtn').addEventListener('change', () => { dirty = true; });
addEventListener('keydown', e => { if (e.target.closest('input,select,textarea')) return; if (e.key === ' ') { e.preventDefault(); $('#playBtn').click(); } });

/* ---------- Schleife ---------- */
let last = performance.now();
const v3 = new T.Vector3();
function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
function lblVisible(o) {
  if (o.plane) return !pilot; // in der Ansicht «Aircraft» zeigt die Anzeige oben rechts die Höhe
  if (pilot && Z.s < 0.35) return false; // in echter Grösse nahe am Boden keine Namen
  if (pilot && !o.mk && o.get().distanceTo(plane.position) > 70 * Math.max(Z.f, 0.15)) return false; // dort nur Namen in der Nähe
  if (o.grid) return gridG.visible;
  if (o.atm) return gridG.visible && cutOn;
  if (o.axis || o.aptAx) return cutOn;
  if (!$('#lblBtn').checked) return false;
  if (o.altn) return altnG.visible;
  if (o.mk) return !mkShow || mkShow.includes(o.mk.id);
  if (o.apt) return o.apt.altn ? altnG.visible : !cutOn;
  if (!$('#placeBtn').checked || cutOn) return false;
  return true;
}
// Umriss des Flugzeugs (E195-E2: 41,5 m lang, 35,1 m Spannweite, 10,9 m hoch) in Einheiten des Modells
const PBOX = new T.Box3(new T.Vector3(-0.78, -0.16, -0.66), new T.Vector3(0.78, 0.28, 0.66)), PC = [...Array(8)].map(() => new T.Vector3());
function planeRect(w, h) { // Fläche des Flugzeugs auf dem Bildschirm (aus seinen 8 Eckpunkten)
  const r = stage.getBoundingClientRect(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  PC.forEach((c, i) => { c.set(i & 1 ? PBOX.max.x : PBOX.min.x, i & 2 ? PBOX.max.y : PBOX.min.y, i & 4 ? PBOX.max.z : PBOX.min.z).applyEuler(plane.rotation).multiplyScalar(plane.scale.x).add(plane.position).project(camera);
    const sx = r.left + (c.x + 1) / 2 * w, sy = r.top + (1 - c.y) / 2 * h; x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); });
  return { left: x0, right: x1, top: y0, bottom: y1 };
}
function prio(o) { return o.plane ? 0 : o.mk ? o.mk.p : o.apt ? 1 : o.aptAx || o.grid || o.axis && !o.trk ? 3 : o.trk ? 4 : o.reg ? 5 : o.atm ? 7 : 6; }
function updLabels() {
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const o of L) {
    if (!lblVisible(o)) { o.d.style.visibility = 'hidden'; continue; }
    v3.copy(o.get()); if (!o.plane) v3.y *= Z.r; v3.project(camera);
    if (v3.z > 1 || Math.abs(v3.x) > 1.02 || Math.abs(v3.y) > 1.02) { o.d.style.visibility = 'hidden'; continue; }
    o.d.style.visibility = 'visible'; o.d.style.left = ((v3.x + 1) / 2 * w).toFixed(1) + 'px'; o.d.style.top = ((1 - v3.y) / 2 * h).toFixed(1) + 'px';
  }
  const shown = L.filter(o => o.d.style.visibility === 'visible').sort((a, b) => prio(a) - prio(b)), kept = [];
  if (pilot) kept.push(planeRect(w, h));
  for (const o of shown) { const r = o.d.getBoundingClientRect(); if (kept.some(k => r.left < k.right + 4 && r.right > k.left - 4 && r.top < k.bottom + 3 && r.bottom > k.top - 3)) o.d.style.visibility = 'hidden'; else kept.push(r); }
}
const compass = $('#compass');
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (tw && pilot) { const [cp, ct] = pilotCam(); tw.p1.copy(cp); tw.t1.copy(ct); } // Flugzeug bewegt sich während der Kamerafahrt
  if (tw) { const k = Math.min(1, (now - tw.s) / tw.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; camera.position.lerpVectors(tw.p0, tw.p1, e); controls.target.lerpVectors(tw.t0, tw.t1, e); if (k >= 1) tw = null; dirty = true; }
  if (fl.play) { fl.d = Math.min(DEND, fl.d + dt * LNM / 60 * (pilot ? Math.pow(Z.f, 0.6) : 1)); if (fl.d >= DEND) { fl.play = false; $('#playBtn').textContent = 'Play'; } placePlane(); }
  if (controls.update()) dirty = true;
  if (dirty) {
    sizeToView(); updRunways(); terrU.uCamP.value.copy(camera.position);
    renderer.render(scene, camera); updLabels();
    // Kompass: +X zeigt in Flugrichtung (rechtweisend 242°), +Z nach rechts davon (332°); Peilung der Blickrichtung = 242° + Winkel von +X nach +Z
    if (compass) { const brg = 242 + Math.atan2(controls.target.z - camera.position.z, controls.target.x - camera.position.x) * 180 / Math.PI; compass.style.transform = `rotate(${-brg}deg)`; }
    dirty = false;
  }
  requestAnimationFrame(tick);
}
controls.addEventListener('change', () => { dirty = true; });
controls.addEventListener('start', () => { if (pilot) { pilot = null; curtain.visible = $('#curBtn').checked; trackG.visible = !cutOn; } tw = null; });

/* ---------- Start ---------- */
Rahmen.init({ onLayout: resize, onTab() { dirty = true; } });
new ResizeObserver(resize).observe(stage);
buildLessons(); buildChart(); buildLegs(); buildFuel(); buildInfo();
applyTheme(); resize(); setExag(20);
camera.position.set(...VIEWS.over.p); controls.target.set(...VIEWS.over.t); go('over');
requestAnimationFrame(tick);
window.FPX = { altn: on => { altnG.visible = on; dirty = true; }, cam: (p, t, ex, cut, grid, mk) => { if (ex && ex !== EX) setExag(ex); setCut(!!cut); gridOn = !!grid; gridG.visible = gridOn; setMk(mk); tw = null; camera.position.set(...p); controls.target.set(...t); controls.update(); dirty = true; }, xOf, yFt, go, openLesson, setPos: d => { fl.d = d; placePlane(); }, setExag, Rahmen: window.Rahmen, VIEWS, PHONE };
