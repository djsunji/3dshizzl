// Abläufe: Kasten folgt seinen Reglern, Tag am Flugplatz mit Sonne, Tau, Nebel und Wolken, aufsteigende Luft mit Temperatur und Taupunkt im Bild.
const N3 = (() => { const im = makeVolumenWolke.noise && makeVolumenWolke.noise.image; if (!im) return (x, y, z) => 0.5 + 0.25 * Math.sin(x * 6.3 + z) * Math.cos(y * 6.3); const D = im.data, N = im.width, w = i => ((i % N) + N) % N;
  return (x, y, z) => { x = x * N - 0.5; y = y * N - 0.5; z = z * N - 0.5; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), u = x - a, v = y - b, q = z - c, g = (i, j, k) => D[(w(c + k) * N + w(b + j)) * N + w(a + i)] / 255, l = k => (g(0, 0, k) * (1 - u) + g(1, 0, k) * u) * (1 - v) + (g(0, 1, k) * (1 - u) + g(1, 1, k) * u) * v; return l(0) * (1 - q) + l(1) * q; }; })();
const THR = {}, thr = o => { const q = Math.round(o * 4) / 4; if (THR[q] === undefined) THR[q] = HM.threshold(N3, q, 0); return THR[q]; };
// Eine Stelle mit dichter Wolke im Feld: sie steht über der aufsteigenden Luft
const CLP = (() => { let b = -1, r = [0, 0]; for (let x = 0; x < 40000; x += 500) for (let z = 0; z < 40000; z += 500) { const v = HM.cv(N3, x, z, 0); if (v > b) { b = v; r = [x, z]; } } r.v = b; return r; })();

/* ---------- Kasten: gezeigte Werte laufen den Reglern nach ---------- */
const A = { T: 20, w: 7.5, p: 1013, fog: 0, dew: 0, can: 0, up: 0, dn: 0, P: null };
const targetP = () => HM.parcel(S.T, S.w, S.p);
function boxStep(dt, snap) {
  const mv = (k, r) => { const d = S[k] - A[k]; A[k] = snap || Math.abs(d) <= r * dt ? S[k] : A[k] + Math.sign(d) * r * dt; }; mv('T', 3.2); mv('p', 90); mv('w', 3.5);
  // offene Wasserschale: verdunstet, bis der Dampf gesättigt ist
  if (S.pan && S.play && !snap) { const mx = HM.ws(A.T, A.p); if (A.w < mx * 0.999) { A.w = Math.min(mx, A.w + dt * 0.11 * (mx - A.w) + dt * 0.01); S.w = Math.round(A.w * 100) / 100; uiDirty = true; } }
  const P = A.P = HM.parcel(A.T, A.w, A.p), e = snap ? 1 : 1 - Math.exp(-dt * 1.6), fg = P.liq > 0.02 ? clamp(0.10 + P.liq / 5, 0, 1) : 0, dw = P.liq > 0.02 ? clamp(0.12 + P.liq / 5, 0, 1) : 0, cn = S.can ? clamp((HM.eOf(P.vap, P.p) - HM.es(CANT)) / 5, 0, 1) : 0;
  A.fog += (fg - A.fog) * e; A.dew += (dw - A.dew) * (snap ? 1 : 1 - Math.exp(-dt * 0.7)); A.can += (cn - A.can) * (snap ? 1 : 1 - Math.exp(-dt * 0.45)); const sc = 0.030; A.up = HM.es(A.T) * sc * 0.42; A.dn = P.e * sc * 0.42;
}

/* ---------- Tag ---------- */
let RUN = null; const nowD = () => RUN.at(S.t);
const cloudM = (b, ok) => [b / FT, clamp(360 + 0.10 * b, 420, 1100) * (ok > 3 ? 1.1 : 1)];

/* ---------- Aufsteigende Luft: Schaubild im Raum, Höhe massstäblich ---------- */
const UPT = 30, UPX = -150, UPZ = 262, UP = { H: 1500, b: 4000 };
const L_T = fatLine(60, C.red, 5, 0.9), L_D = fatLine(60, '#2f8cff', 5, 0.9), L_B = fatLine(2, '#ffffff', 2.5, 0.55), L_X = fatLine(2, '#ffffff', 2.5, 0.9), L_P = fatLine(2, '#ffd23f', 3, 0.6), L_H = Array.from({ length: 16 }, () => fatLine(2, '#ffffff', 1.2, 0.5)), UDOT = dots(2, 18), PE = Array.from({ length: 6 }, () => fatLine(5, '#ffffff', 1.8, 0.85));
const PC = over(new T.Mesh(new T.BoxGeometry(1, 1, 1), ovMat('#eaf4ff', 0.3, 0.8))); scene.add(PC); PC.renderOrder = 18;
const upAll = [L_T, L_D, L_B, L_X, L_P, ...L_H, UDOT, ...PE, PC];
let upK = ''; const upH = () => { const t = S.t, b = Math.max(UP.b, 250); return t < 22 ? b * smooth(t, 0.5, 22) * 1 : b + (UP.top - b) * smooth(t, 22, UPT); };   // Höhe des Pakets in ft über dem Platz
function upBuild() {
  const k = S.uT + '|' + S.uTd; if (k === upK) return; upK = k; UP.b = HM.lcl(S.uT, S.uTd); UP.top = Math.max(UP.b * 1.22, UP.b + 900); UP.H = Math.max(900, UP.top / FT * 1.16); const H = UP.H, tp = HM.lift(S.uT, S.uTd, UP.top).T, R = Math.max(8, S.uT - Math.min(tp, S.uTd - 0.5 * UP.b / 1000)); UP.x = v => UPX + H * (0.52 - 0.76 * (S.uT - v) / R); UP.px = UPX - H * 0.47;
  const a = [], d = []; for (let i = 0; i < 60; i++) { const h = UP.top * i / 59, q = HM.lift(S.uT, S.uTd, h), hh = h; a.push([UP.x(q.T), Math.max(2, hh / FT), UPZ]); if (h <= UP.b + UP.top / 59) { const z = HM.lift(S.uT, S.uTd, Math.min(h, UP.b)); d.push([UP.x(z.Td), Math.max(2, Math.min(h, UP.b) / FT), UPZ]); } } L_T.set(a); if (d.length > 1) L_D.set(d); else L_D.set([d[0], d[0]]);
  const st = UP.top > 9000 ? 2000 : UP.top > 1600 ? 1000 : 500; UP.st = st; L_H.forEach((l, i) => { const h = i * st; l.userData.on = h <= UP.top * 1.03; if (l.userData.on) l.set([[UPX - H * 0.32, Math.max(1, h / FT), UPZ + H * 0.002], [UPX + H * 0.60, Math.max(1, h / FT), UPZ + H * 0.002]]); l.material.uniforms.uO.value = 0.55; }); L_B.set([[UPX - H * 0.72, UP.b / FT, UPZ], [UPX + H * 0.62, UP.b / FT, UPZ]]);
}
function upSet() {
  const on = S.mode === 'up' && S.view !== 'ac'; for (const o of upAll) o.visible = on; if (S.mode !== 'up') return; upBuild(); if (!on) return; L_H.forEach(l => { l.visible = l.userData.on; }); const h = upH(), q = HM.lift(S.uT, S.uTd, h), y = Math.max(2, h / FT), s = UP.H * 0.085, x = UP.px, a = UP.x(q.T), b = UP.x(q.Td); UP.q = q; UP.y = y; UP.h = h;
  UDOT.set([[a, y, UPZ - 1], [b, y, UPZ - 1]], [rgb(C.red), rgb('#2f8cff')]); L_X.set([[b, y, UPZ], [a, y, UPZ]]); L_X.material.uniforms.uO.value = 0.8; L_P.set([[x + s * 0.5, y, UPZ], [Math.min(a, b), y, UPZ]]); L_P.material.uniforms.uO.value = 0.75;
  const c = y + s * 0.5; PC.position.set(x, c, UPZ); PC.scale.setScalar(s); PC.rotation.y = 0.5; const rh = clamp(HM.rhOf(q.T, q.Td) / 100, 0, 1); PC.material.uniforms.uO.value = q.sat ? 0.88 : 0.10 + 0.35 * rh * rh; PC.material.uniforms.uC.value.set(q.sat ? '#f2f6fa' : '#a8d4ff'); const cr = (i, j, k) => { const co = Math.cos(0.5), si = Math.sin(0.5), px = i * s / 2, pz = k * s / 2; return [x + co * px + si * pz, c + j * s / 2, UPZ - si * px + co * pz]; }; PE[0].set([cr(-1, -1, -1), cr(1, -1, -1), cr(1, -1, 1), cr(-1, -1, 1), cr(-1, -1, -1)]); PE[1].set([cr(-1, 1, -1), cr(1, 1, -1), cr(1, 1, 1), cr(-1, 1, 1), cr(-1, 1, -1)]); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([i, k], n) => PE[2 + n].set([cr(i, -1, k), cr(i, 1, k)]));
}

/* ---------- Licht, Sonne, Himmel ---------- */
const LABSUN = V(-0.52, 0.62, 0.58).normalize(), UPSUN = V(-0.62, 0.62, -0.48).normalize(), DS = V(0, 1, 0); let envK = '', lastF = -1;
function light() {
  let el = 40, n = 0, g = 0, b = null; if (S.mode === 'day') { const o = nowD(); el = HM.sunEl(RUN.D, o.h); const sm = RUN.D.set - RUN.D.rise > 12, az = 180 + (o.h - (RUN.D.rise + RUN.D.set) / 2) * (sm ? 15.5 : 13), a = (az - 50) * DEG, e = Math.max(el, -14) * DEG; DS.set(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); n = smooth(-el, 1, 9); b = DS; }
  else b = S.mode === 'up' ? UPSUN : LABSUN; SUN.copy(b); U.uSun.value.copy(b); terrU.uSunL.value.copy(b).applyAxisAngle(V(0, 1, 0), -ROT); U.uNight.value = n; U.uGrey.value = g;
  const lo = smooth(el, 0, 22), day = smooth(el, -1, 5) * (0.35 + 0.65 * lo); keyL.intensity = n > 0.6 ? 0.30 : 2.5 * day; keyL.color.setRGB(1, lerp(0.62, 0.94, lo), lerp(0.36, 0.86, lo)); if (n > 0.6) keyL.color.setRGB(0.62, 0.72, 1); hemiL.intensity = lerp(0.46, 0.22, n); LDIR.copy(n > 0.6 ? MOON : b); if (LDIR.y < 0.05) { LDIR.y = 0.05; LDIR.normalize(); }
  if (Math.abs(n - lastF) > 0.004) { lastF = n; for (const d of NDIM) { if (!d[2]) d[2] = d[0].color.clone(); d[0].color.copy(d[2]).multiplyScalar(lerp(1, d[1], n)); } } WINL.emissiveIntensity = 1.6 * n; shadeP.material.opacity = 0.5 * lerp(clamp(day * 1.3, 0, 1), 0.25, n); FROST.userData.m.uniforms.uL.value = lerp(lerp(0.55, 1.05, lo), 0.10, n);
  if (PIPE) PIPE.CU.uExp.value = lerp(lerp(1.15, 0.98, lo), 1.75, n); terrU.uWin.value = S.mode === 'day' && S.day === 'frost' ? 0.55 : 0; const k = [Math.round(el / 4), Math.round(n * 5), S.mode === 'up' ? 1 : S.mode === 'day' ? 2 : 0].join(); if (k !== envK) { envK = k; makeEnv(); }
}
const LDIR = V(0, 1, 0), MOON = V(-0.45, 0.72, 0.52).normalize();
function weather() {
  const c1 = VU.uC1.value; VU.uOne.value.z = 0; VU.uC2.value.w = 0; VU.uFg.value.set(0, 0, 0, 60); VU.uFq.value = 0;
  if (S.mode === 'day') { const o = nowD(), [y, th] = cloudM(Math.max(1200, o.base), o.cu); if (o.cu > 0.12) c1.set(y, y + th, thr(o.cu) - 0.05, 1); else c1.w = 0; VU.uClO.value.set(CLP[0] - 3000 + S.t * 700, CLP[1] + 2500); if (o.fog > 0.01) { const far = S.view === 'sky' ? 0.35 : 1, s = -Math.log(0.05) / HM.visOf(o.rh, o.fog) * smooth(o.fog, 0, 0.12) * far; VU.uFg.value.set(s, s, s, lerp(12, 55, o.fog)); } }
  else if (S.mode === 'up') { const [y, th] = cloudM(UP.b, 3), k = smooth(S.t, 20, UPT); VU.uClO.value.set(CLP[0] - 2200, CLP[1] - UPZ - 600); if (S.view === 'ac') c1.set(y, y + th, thr(3.5) - 0.05, 1);
    else { const w = clamp(UP.H * 0.40, 300, 1000); c1.set(y, y + lerp(0.25, 1, k) * w * 0.95, 0, UP.b > 200 ? smooth(S.t, 20, 23) : 0); VU.uOne.value.set(UP.px, UPZ + w * 0.5, w * lerp(0.35, 1, k), 0); }
    if (UP.b < 200) { const s = -Math.log(0.05) / 500; VU.uFg.value.set(s, s, s, 70); } }
  else { c1.set(1600, 2150, thr(2.5) - 0.05, 1); VU.uClO.value.set(CLP[0] + 9000, CLP[1] + 14000); }
}

const AC0 = { x: LAB.x - 8.5, z: LAB.z - 15, r: -0.62 };
function recompute() { if (!RUN || RUN.k !== S.day) RUN = HM.dayRun(S.day); }
const endT = () => S.mode === 'day' ? 24 : S.mode === 'up' ? UPT : S.mode === 'meas' ? 45 : 0, timed = () => endT() > 0, speed = () => S.mode === 'day' ? 0.42 : 1;
let clk = 0, propA = 0;
function runAll(dt) {
  if (S.play || dt === 0) clk += dt; BOX.g.visible = S.mode === 'box'; PHA.g.visible = S.mode === 'ice'; MEAS.g.visible = S.mode === 'meas';
  upSet(); const fly = S.mode === 'up'; AC.visible = !fly || S.view === 'ac'; if (fly) { AC.position.set(UPX, Math.max(60, UP.b / FT - 130), UPZ); AC.rotation.y = Math.PI * 0.5 + 2.3; } else { AC.position.set(AC0.x, 0, AC0.z); AC.rotation.y = AC0.r; } propA += dt * 40; if (PROP) PROP.rotation.x = fly ? propA : 0.6;
  const o = S.mode === 'day' ? nowD() : null, ice = o && S.day === 'frost'; WD.grow(o && !ice ? o.dew : 0); FRO.grow(ice && S.view === 'wing' ? o.dew : 0); FROST.visible = !!ice && o.dew > 0.01; if (ice) FROST.userData.m.uniforms.uK.value = o.dew;
  if (S.mode === 'box') BOX.set(A.P, A, clk); if (S.mode === 'ice') PHA.set(S.proc, clk); if (S.mode === 'meas') MEAS.m = MEAS.set(S.t, clk); light(); weather(); LAND.visible = true;
}
