// Rumpftonne im Prüfstand: Haut mit Fenstern und Überlappstoss, Spante, Stringer, Kabinenboden, Druckschott.
// Wahre Masse (Radius 1,975 m, Spantabstand 0,533 m, Niete alle 25 mm); nur das Aufblähen und die Rissöffnung sind übertrieben.
// θ ab oben (0) zur Kameraseite (+z); s = θ · R ist der Weg auf der Haut.
const FUS = group(scene);
const FC = 3.1, FR = R.RAD, FX0 = -3.2, BAYN = 12, LAP = 1.655, ROW = LAP - 0.025, CX = -1.3375, WINS = 2.78, CUTX = 0.36;
const fuU = Object.assign(crackU(), { uSw: { value: 0 }, uSq: { value: 0 }, uCorr: { value: 0 }, uFlap: { value: 0 }, uFx0: { value: 0 }, uFx1: { value: 0 }, uFH: { value: 0.42 }, uCutX: { value: CUTX } });
fuU.uCx.value = CX; fuU.uCs.value = ROW; fuU.uMx0.value = FX0 + BAY0(1); fuU.uMx1.value = FX0 + BAY0(5);
function BAY0(k) { return k * 0.53333; }
{
  const swell = 'vec2 d = vec2(p.y - 3.1, p.z); float r = length(d); d /= max(r, 0.001); float bp = sin(3.14159 * (p.x + 3.2) / 0.53333); float kk = smoothstep(1.2, 1.9, r) * step(-3.25, p.x); p.yz += d * uSw * kk * (0.030 + 0.016 * bp * bp * smoothstep(1.90, 1.955, r));';
  const vdecl = 'uniform float uSw, uFlap, uFx0, uFx1, uFH;';
  // Haut: Farbe aussen weiss, innen Grundierung; Fenster, Riss, Niete, Stoss, Korrosion und Spannung im Schattierer
  const fdecl = CRACK_GLSL + `
uniform float uSq, uCorr, uFlap, uFx0, uFx1, uFH, uCutX;
float winD(vec2 q, out float cor){ float x = (fract((q.x + 3.2) / 0.53333) - 0.5) * 0.53333; vec2 p = vec2(x, abs(q.y) - 2.78); vec2 b = mix(vec2(0.115, 0.17), vec2(0.19, 0.19), uSq); float r = mix(0.112, 0.022, uSq); vec2 k = abs(p) / b; cor = min(k.x, k.y); vec2 e = abs(p) - b + r; return length(max(e, 0.0)) + min(max(e.x, e.y), 0.0) - r; }`;
  const skinF = flap => `
    vec2 q = vS; float hoop = uHoop, sc = 1.0;
    ${flap ? '' : 'if (q.x > uCutX && q.y > -1.1 && q.y < 3.95) discard; if (uFlap > 0.0 && q.x > uFx0 && q.x < uFx1 && q.y < uCs && q.y > uCs - uFH) discard;'}
    float cor; float wd = winD(q, cor); if (wd < 0.0) discard;
    vec2 ck = ${flap ? 'vec2(0.25, 1.0)' : 'crack(q)'}; float gap = step(ck.y, 0.0);
    float bay = abs(fract((q.x + 3.2) / 0.53333 + 0.5) - 0.5) * 0.53333;
    // aussen und innen
    vec3 outC = vec3(0.52, 0.55, 0.58); float band = step(3.35, abs(q.y)); outC = mix(outC, vec3(0.33, 0.36, 0.40), band);
    outC = mix(outC, vec3(0.015, 0.06, 0.22), smoothstep(0.004, 0.0, abs(abs(q.y) - 3.35) - 0.035));
    diffuseColor.rgb = gl_FrontFacing ? outC : vec3(0.33, 0.37, 0.10);
    // Niete: zwei Reihen je Spant, je Stringer eine, drei am Stoss
    vec2 rv = rivet(vec2(q.y, bay - 0.018), 0.028, 0.0045);
    float sg = abs(fract(q.y / 0.20682 + 0.5) - 0.5) * 0.20682; if (abs(abs(q.y) - 2.78) > 0.26) rv = max(rv, rivet(vec2(q.x, sg), 0.028, 0.0045));
    float lp = q.y - ${LAP.toFixed(3)};
    if (abs(lp) < 0.05) rv = max(rv * step(0.012, abs(abs(lp) - 0.0)), max(rivet(vec2(q.x, lp + 0.025), 0.025, 0.0048), max(rivet(vec2(q.x, lp), 0.025, 0.0048), rivet(vec2(q.x, lp - 0.025), 0.025, 0.0048))));
    float ed = fwidth(q.y); float edge = smoothstep(0.0028 + ed, 0.0, abs(lp - 0.043)); float shade = smoothstep(0.03, 0.0, lp - 0.043) * step(0.043, lp);
    diffuseColor.rgb *= 1.0 - 0.55 * edge - 0.16 * shade; diffuseColor.rgb *= 1.0 - 0.72 * rv.x; diffuseColor.rgb *= 1.0 - 0.13 * rv.y; rgh -= 0.12 * rv.y;
    diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.012, 0.0, wd) * step(0.0, wd);
    // Korrosion: weisses Pulver und braune Ränder um die Niete, vor allem am Stoss
    if (uCorr > 0.0) { float nz = vns(q * 47.0) * 0.4 + vns(q * 118.0) * 0.35 + vns(q * 310.0) * 0.25, nb = vns(q * 6.0 + 3.0); float z = smoothstep(0.11, 0.0, abs(lp)) * 0.55 + smoothstep(0.62, 0.8, nb) * 0.28; float k = smoothstep(0.72, 0.3, nz + 0.32 - z) * uCorr * step(0.05, z); float pw = vns(q * 150.0 + 9.0) * 0.5 + vns(q * 420.0) * 0.5; vec3 rc = mix(vec3(0.36, 0.30, 0.23), vec3(0.66, 0.67, 0.62), smoothstep(0.32, 0.6, pw)); rc *= 1.0 - 0.55 * smoothstep(0.66, 0.78, vns(q * 230.0 + 5.0)); diffuseColor.rgb = mix(diffuseColor.rgb, rc, k * 0.9); rgh += 0.4 * k; hh.z *= 1.0 - 0.6 * k; }
    // Spannung: Umfangsspannung, am Spant etwas kleiner, um Fenster und Riss erhöht
    float s = hoop * (0.86 + 0.14 * smoothstep(0.0, 0.12, bay));
    float wk = mix(0.55 * exp(-max(wd, 0.0) / 0.05), 0.35 * exp(-max(wd, 0.0) / 0.05) + 2.1 * pow(clamp(cor, 0.0, 1.0), 5.0) * exp(-max(wd, 0.0) / 0.03), uSq); s *= 1.0 + wk;
    s *= mix(1.0, ck.x, 1.0); if (abs(lp) < 0.05) s *= 1.0 + 0.35 * exp(-abs(lp + 0.025) / 0.01);
    float am = abs(ck.y); if (uA > 0.0) diffuseColor.rgb *= 1.0 - 0.75 * smoothstep(0.0016 + ed * 0.6, 0.0, am) * step(abs(ck.x), 2.9) * step(ck.y, 0.5);
    hh.x = s; hh.z = (gl_FrontFacing ? 0.9 : 0.55) * (uCorr > 0.0 ? 0.0 : 1.0); if (gap > 0.5) { diffuseColor.rgb = vec3(0.004); hh.z = 0.0; rgh = 1.0; }`;
  const sm = (flap, o) => patch(new T.MeshStandardMaterial(Object.assign({ color: 0xffffff, roughness: 0.42, metalness: 0.05, side: T.DoubleSide, envMapIntensity: 0.6 }, o)), { key: flap ? 'fusF' : 'fusS', u: fuU, vdecl: vdecl + 'uniform float uCs;', uv: true, fdecl, frag: skinF(flap),
    flex: (flap ? `{ vec2 d0 = normalize(vec2(p.y - 3.1, p.z)); float v = uv.y; float w = uFx1 - uFx0; p.x = mix(uFx0, uFx1, uv.x); float th = (uCs - uFH * v) / 1.975; d0 = vec2(cos(th), sin(th)); vec2 tg = vec2(-sin(th), cos(th)); float o = 1.0 - v; float lift = uFlap * uFH * (0.95 * o * o) * (0.8 + 0.2 * sin(3.14159 * uv.x)); p.y = 3.1 + d0.x * (1.977 + lift) - tg.x * uFlap * uFH * o * 0.35; p.z = d0.y * (1.977 + lift) - tg.y * uFlap * uFH * o * 0.35; vS = vec2(p.x, th * 1.975); }` : '') + swell });
  const grid = (nx, nt) => { const pos = [], nor = [], uv = [], idx = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nt; j++) { const x = FX0 + i / nx * 6.4, t = -Math.PI + j / nt * TAU; pos.push(x, FC + Math.cos(t) * FR, Math.sin(t) * FR); nor.push(0, Math.cos(t), Math.sin(t)); uv.push(x, t * FR); if (i < nx && j < nt) { const a = i * (nt + 1) + j, b = a + nt + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; };
  FUS.userData.skin = mesh(grid(96, 200), sm(false), FUS);
  { const n = 24, pos = [], nor = [], uv = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const th = (ROW - 0.42 * j / n) / FR; pos.push(CX, FC + Math.cos(th) * FR, Math.sin(th) * FR); nor.push(0, Math.cos(th), Math.sin(th)); uv.push(i / n, j / n); if (i < n && j < n) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); FUS.userData.flap = mesh(g, sm(true), FUS); FUS.userData.flap.frustumCulled = false; }
  const inner = (c, key, o, heat) => patch(mStd(c, Object.assign({ roughness: 0.55, metalness: 0.2, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }, o)), { key: 'fus' + key, u: fuU, vdecl: vdecl + 'uniform float uHoop;', flex: swell + (heat ? `h.x = uHoop * ${heat}; h.z = 0.7;` : '') });
  // Spante: Z-Profil, alle 0,533 m
  const fr = ringGeo([[1.965, -0.02], [1.965, 0.02], [1.961, 0.02], [1.961, 0.003], [1.875, 0.003], [1.875, -0.022], [1.871, -0.022], [1.871, -0.001], [1.961, -0.001], [1.961, -0.02]], -Math.PI, Math.PI, 120), frL = [];
  for (let i = 0; i <= BAYN; i++) { const g = fr.clone(); g.translate(FX0 + BAY0(i), FC, 0); frL.push(g); }
  FUS.userData.frames = mesh(mergeG(frL), inner('#7f97b5', 'F', {}, '0.35'), FUS); FUS.userData.frames.castShadow = true;
  // Rissstopper: Bänder unter der Haut an jedem Spant
  const bd = ringGeo([[1.9715, -0.035], [1.9715, 0.035], [1.967, 0.035], [1.967, -0.035]], -Math.PI, Math.PI, 120), bdL = []; for (let i = 0; i <= BAYN; i++) { const g = bd.clone(); g.translate(FX0 + BAY0(i), FC, 0); bdL.push(g); }
  FUS.userData.strap = mesh(mergeG(bdL), inner('#b01858', 'B', { roughness: 0.55 }), FUS);
  // Stringer: Hutprofil, 60 Stück, nicht durch die Fenster
  const sL = []; for (let k = -30; k < 30; k++) { const s = k * TAU * FR / 60; if (Math.abs(Math.abs(s) - WINS) < 0.25) continue; const t = s / FR; for (const [w, h, dr, dt] of [[0.018, 0.003, 0.012, -0.022], [0.018, 0.003, 0.012, 0.022], [0.003, 0.026, 0.025, -0.013], [0.003, 0.026, 0.025, 0.013], [0.028, 0.003, 0.038, 0]]) { const g = boxG(6.4, h, w, 0, FR - dr, dt, 24, 1, 1); g.rotateX(t); g.translate(0, FC, 0); sL.push(g); } }
  FUS.userData.str = mesh(mergeG(sL), inner('#9fa84e', 'S', {}, '0.45'), FUS); FUS.userData.str.castShadow = true;
  // Fensterrahmen (oval) mit Scheiben
  const wf = [], wg = []; for (let k = 0; k < BAYN; k++) for (const sd of [1, -1]) { if (sd > 0 && FX0 + BAY0(k + 0.5) > CUTX) continue; const t = sd * WINS / FR, x = FX0 + BAY0(k + 0.5); const sh = new T.Shape(); const rr = (w, h, r, P2) => { P2.moveTo(-w + r, -h); P2.lineTo(w - r, -h); P2.quadraticCurveTo(w, -h, w, -h + r); P2.lineTo(w, h - r); P2.quadraticCurveTo(w, h, w - r, h); P2.lineTo(-w + r, h); P2.quadraticCurveTo(-w, h, -w, h - r); P2.lineTo(-w, -h + r); P2.quadraticCurveTo(-w, -h, -w + r, -h); }; rr(0.155, 0.21, 0.15, sh); const ho = new T.Path(); rr(0.11, 0.165, 0.108, ho); sh.holes.push(ho);
    const put = g => { g.rotateX(-Math.PI / 2); g.translate(0, FR - 0.022, 0); g.rotateX(t); g.translate(x, FC, 0); return g; }; wf.push(put(new T.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: false, curveSegments: 10 }))); const pg = new T.Shape(); rr(0.112, 0.167, 0.108, pg); wg.push(put(new T.ShapeGeometry(pg, 10))); }
  FUS.userData.wf = mesh(mergeG(wf), inner('#aeb8c2', 'W', { metalness: 0.7 }), FUS); FUS.userData.wg = mesh(mergeG(wg), new T.MeshPhysicalMaterial({ color: lin('#26394d'), roughness: 0.05, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false, clearcoat: 1 }), FUS);
  // Kabinenboden: Querträger, Stützen, Schienen, Platten (nur links), Sitze als Massstab
  const FY = -0.62, half = Math.sqrt(1.87 ** 2 - FY ** 2), fl = []; for (let i = 0; i <= BAYN; i++) { const x = FX0 + BAY0(i); fl.push(boxG(0.006, 0.13, half * 2, x, FC + FY, 0), boxG(0.05, 0.006, half * 2, x, FC + FY + 0.065, 0), boxG(0.05, 0.006, half * 2, x, FC + FY - 0.065, 0)); for (const z of [-1.1, 1.1]) fl.push(boxG(0.045, 0.86, 0.045, x, FC + FY - 0.49, z)); }
  for (const z of [-1.35, -0.55, 0.55, 1.35]) fl.push(boxG(6.4, 0.03, 0.05, 0, FC + FY + 0.085, z));
  FUS.userData.floor = mesh(mergeG(fl), mStd('#a8b2bd', { metalness: 0.55, roughness: 0.42 }), FUS); FUS.userData.floor.castShadow = true;
  mesh(new T.BoxGeometry(3.6, 0.018, half * 2 - 0.1), mStd('#5d6875', { roughness: 0.9 }), FUS, [FX0 + 1.8, FC + FY + 0.11, 0]).receiveShadow = true;
  const seat = []; for (const x of [-2.6, -1.8, -1.0]) for (const z of [-1.4, -0.92, -0.44]) { const c = boxG(0.44, 0.13, 0.43, x, FC + FY + 0.5, z), b = boxG(0.1, 0.72, 0.43, 0, 0.36, 0); b.rotateZ(0.2); b.translate(x - 0.22, FC + FY + 0.52, z); const hd = boxG(0.09, 0.18, 0.3, x - 0.39, FC + FY + 1.3, z); seat.push(c, b, hd, boxG(0.05, 0.4, 0.05, x, FC + FY + 0.28, z)); }
  mesh(mergeG(seat), mStd('#27466f', { roughness: 0.8 }), FUS).castShadow = true;
  // hinteres Druckschott: Kugelschale mit Rippen, nach links gewölbt
  const dome = new T.SphereGeometry(2.6, 64, 16, 0, TAU, 0, Math.asin(1.955 / 2.6)); dome.rotateZ(Math.PI / 2); dome.translate(FX0 + Math.sqrt(2.6 ** 2 - 1.955 ** 2), FC, 0);
  FUS.userData.dome = mesh(dome, patch(mStd('#a3ab55', { side: T.DoubleSide, roughness: 0.5, metalness: 0.2 }), { key: 'fusD', u: fuU, vdecl: vdecl + 'uniform float uHoop;', flex: 'float r = length(vec2(p.y - 3.1, p.z)) / 1.955; p.x -= uSw * 0.03 * (1.0 - r * r); h.x = uHoop * 0.55; h.z = 0.8;' }), FUS); FUS.userData.dome.castShadow = true;
  const ribs = []; for (let i = 0; i < 16; i++) { const g = new T.TorusGeometry(2.61, 0.018, 6, 24, Math.asin(1.955 / 2.6)); g.translate(0, 0, 0); g.rotateZ(Math.PI); g.rotateZ(-Math.asin(1.955 / 2.6)); g.rotateX(i / 16 * TAU); g.translate(FX0 + Math.sqrt(2.6 ** 2 - 1.955 ** 2), FC, 0); ribs.push(g); }
  mesh(mergeG(ribs), M.alu, FUS);
  // Gestell
  const cy = mStd('#e0a81c', { roughness: 0.55 }); for (const x of [-2.4, 2.4]) { const g = ringGeo([[2.12, x - 0.12], [2.12, x + 0.12], [2.005, x + 0.12], [2.005, x - 0.12]], Math.PI * 0.72, Math.PI * 1.28, 30); g.translate(0, FC, 0); mesh(g, cy, FUS).castShadow = true; cy.side = T.DoubleSide; for (const z of [-1.2, 1.2]) { const L = mesh(new T.BoxGeometry(0.2, 1.4, 0.2), cy, FUS, [x, 0.7, z]); L.castShadow = true; } mesh(new T.BoxGeometry(0.24, 0.12, 3.2), cy, FUS, [x, 0.06, 0]).castShadow = true; }
}
// Pfeile: Umfangs- und Längsspannung auf der Haut, Druck von innen
const FA = { hoop: [arrow('#d9480f', 0.022), arrow('#d9480f', 0.022)], lon: [arrow('#7c3aed', 0.022), arrow('#7c3aed', 0.022)], pr: [] };
for (let i = 0; i < 7; i++) FA.pr.push(arrow('#1d9bf0', 0.02)); [...FA.hoop, ...FA.lon, ...FA.pr].forEach(a => FUS.add(a));
const skinP = (x, s, off) => { const t = s / FR, r = FR + (off || 0); return V(x, FC + Math.cos(t) * r, Math.sin(t) * r); };
// Luftstrahlen aus dem Loch
const JETS = (() => { const n = 60, im = new T.InstancedMesh(new T.CylinderGeometry(0.006, 0.002, 0.5, 5), new T.MeshBasicMaterial({ color: lin('#eaf4ff'), transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }), n); im.frustumCulled = false; im.visible = false; FUS.add(im); const it = Array.from({ length: n }, () => ({ x: rnd(), s: rnd(), u: rnd(), v: 0.7 + rnd() * 0.8, j: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5) })); return { im, it }; })();
const FS = {};                                                       // Zustand fürs Schild und die Werte
function placeFus(dt) {
  const mode = S.fus, cyc = mode === 'crack' || mode === 'msd' || mode === 'win';
  let dp = S.dp; FS.fl = null;
  if (mode === 'flight') { FS.fl = R.flight(S.t); dp = FS.fl.dp; }
  const vis = cyc && S.play && S.N < cycMax() ? 0.62 + 0.38 * Math.sin(simT * 5) : 1;   // Atmen mit jedem Flug
  FS.dp = dp; const h = dp / R.DPN;
  let burst = false, a = 0, x0 = 0, x1 = 0, msd = 0, H = 0.42;
  fuU.uCx.value = CX; fuU.uCs.value = ROW;
  if (mode === 'crack') { const nc = R.nOf(R.aCrit(S.dp), S.dp); a = R.aOf(S.N, S.dp); burst = S.N >= nc; FS.a = a; FS.nc = nc; if (burst) { const k0 = 3; x0 = FX0 + BAY0(S.strap ? k0 : 1) + 0.036; x1 = FX0 + BAY0(S.strap ? k0 + 1 : 6) - 0.036; H = S.strap ? 0.42 : 0.62; } }
  if (mode === 'msd') { const nl = R.nLink(S.dp); a = R.aOf(S.N, S.dp); FS.nc = nl; burst = S.N >= nl; FS.a = Math.min(a, 0.0125); msd = 1; a = Math.min(a, 0.0123); if (burst) { x0 = FX0 + BAY0(1); x1 = FX0 + BAY0(6); H = 1.35; } }
  if (mode === 'win') { const u = S.N / WIN_N; a = 0.004 + 0.012 * u + 0.25 * Math.pow(u, 7); burst = S.N >= WIN_N; FS.a = a; FS.nc = WIN_N; fuU.uCx.value = FX0 + BAY0(3.5) + 0.186; fuU.uCs.value = WINS - 0.186; if (burst) { a = 0; x0 = FX0 + BAY0(2) + 0.1; x1 = FX0 + BAY0(5) - 0.1; H = 1.1; } }
  if (burst) { dp = 0; }
  fuU.uA.value = cyc && !burst ? a : 0; fuU.uMsd.value = msd && !burst ? 1 : 0; fuU.uOpen.value = 0.25 + 0.75 * vis * h;
  fuU.uSw.value = burst ? 0 : h * vis; fuU.uHoop.value = burst ? 0.02 : h * 0.5 * (cyc ? 0.55 + 0.45 * vis : 1); fuU.uSq.value = S.win === 'square' ? 1 : 0; fuU.uCorr.value = S.corr ? 1 : 0;
  if (burst && !FS.burst) { FS.tB = simT; if (!S.instant && ['crack', 'msd', 'burst'].includes(S.view)) FS.go = mode === 'msd' ? 'hoop' : 'burst'; } FS.burst = burst;
  const op = burst ? (S.instant ? 1 : smooth(simT - FS.tB, 0, 0.5)) : 0; fuU.uFlap.value = burst ? Math.max(0.02, op) * (S.strap || mode !== 'crack' ? 0.85 : 1) : 0; fuU.uFx0.value = x0; fuU.uFx1.value = x1; fuU.uFH.value = H;
  FUS.userData.flap.visible = burst; FUS.userData.strap.visible = S.strap; FUS.userData.strap.material.color.copy(cyc && S.view === 'burst' ? STRAP_C[1] : STRAP_C[0]);
  FUS.userData.wf.visible = FUS.userData.wg.visible = S.win !== 'square';
  // Pfeile
  const ar = S.arrows && !cyc && !S.corr, k = h;
  const cx = -1.6, cs = 1.12; const t = cs / FR, tan = V(0, -Math.sin(t), Math.cos(t)), p0 = skinP(cx, cs, 0.05);
  FA.hoop[0].set(p0.clone().addScaledVector(tan, 0.06), tan, ar ? 0.72 * k : 0); FA.hoop[1].set(p0.clone().addScaledVector(tan, -0.06), tan.clone().negate(), ar ? 0.72 * k : 0);
  FA.lon[0].set(p0.clone().add(V(0.06, 0, 0)), V(1, 0, 0), ar ? 0.36 * k : 0); FA.lon[1].set(p0.clone().add(V(-0.06, 0, 0)), V(-1, 0, 0), ar ? 0.36 * k : 0);
  FA.pr.forEach((a2, i) => { const th = -0.35 + i * 0.4, d = V(0, Math.cos(th), Math.sin(th)); a2.set(V(1.45, FC, 0).addScaledVector(d, 1.72 - 0.62 * k), d, ar ? 0.62 * k : 0); });
  // Strahl
  const since = simT - (FS.tB || 0), on = burst && since < 3.2 && !S.instant; JETS.im.visible = on;
  if (on) { for (let i = 0; i < JETS.it.length; i++) { const o = JETS.it[i]; o.u = (o.u + dt * o.v * 1.6) % 1; const s = fuU.uCs.value - 0.08 - H * 0.3 * o.s, th = s / FR, d = V(0, Math.cos(th + 0.5), Math.sin(th + 0.5)).add(o.j.clone().multiplyScalar(0.35)).normalize(); _v.copy(skinP(lerp(x0, x1, o.x), s, 0)).addScaledVector(d, o.u * 2.2); _q.setFromUnitVectors(up, d); const z = (1 - o.u) * clamp((3.2 - since), 0, 1); _sc.set(z, z, z); _m4.compose(_v, _q, _sc); JETS.im.setMatrixAt(i, _m4); } JETS.im.instanceMatrix.needsUpdate = true; }
}
const _m4 = new T.Matrix4(), _v = V(0, 0, 0), _q = new T.Quaternion(), _sc = V(1, 1, 1);
const STRAP_C = [lin('#aeb8c2'), lin('#c01860')];
const WIN_N = 3060;                                                  // Comet G-ALYU im Wassertank: rund 3 060 Druckzyklen (FAA Lessons Learned)
const cycMax = () => S.fus === 'win' ? 3400 : S.fus === 'msd' ? Math.ceil(R.nLink(S.dp) * 1.12 / 1000) * 1000 : Math.ceil(R.nOf(R.aCrit(S.dp), S.dp) * 1.12 / 1000) * 1000;
