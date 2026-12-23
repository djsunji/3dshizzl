// Was man sonst nicht sieht: Impulspaare als Wellen im Raum (Zeitlupe, echte Abstände), Frage und Antwort im laufenden Flug,
// Umweg über den Berg, Dreieck aus Schrägentfernung, Boden und Höhe, Kreise gleicher Entfernung, DME/DME mit Fehlerband, Tempo.
const FVS = 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const add = (m, o, p) => { m.renderOrder = o; m.frustumCulled = false; m.raycast = () => {}; (p || scene).add(m); return m; };
const lin = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
// Lange Linien fein unterteilt: die Strichbreite hängt am Kameraabstand jedes Punktes
const fine = (a, b, n) => lin(0, 1, n || 40).map(u => a.clone().lerp(b, u));
const SIG = group(scene);
const nose = () => OWN.position.clone();

/* ---------- Wellen: jede ist ein kurzer Impuls, der sich mit Lichtgeschwindigkeit als Kugel ausbreitet ---------- */
const NW = 12, wS = [...Array(NW)].map(() => new T.Vector4(0, 0, 0, -1)), wC = [...Array(NW)].map(() => new T.Color());
// Schnitt der Kugeln mit einer Ebene knapp über dem Flachland: Ringe; Berge ragen heraus und schneiden sie ab
const RINGS = add(new T.Mesh(new T.PlaneGeometry(76, 76).rotateX(-Math.PI / 2).translate(6, THR_FT * FTK + 0.06, 0), new T.ShaderMaterial({
  uniforms: { uS: { value: wS }, uC: { value: wC }, uW: { value: PW * CKM } }, vertexShader: FVS, transparent: true, depthWrite: false, side: T.DoubleSide,
  fragmentShader: `uniform vec4 uS[${NW}]; uniform vec3 uC[${NW}]; uniform float uW; varying vec3 vW;
void main(){ vec3 c = vec3(0.0); float a = 0.0; for (int i = 0; i < ${NW}; i++) { if (uS[i].w < 0.0) continue; float d = length(vW - uS[i].xyz), u = (uS[i].w - d) / uW; float p = smoothstep(-0.5, -0.2, -abs(u - 0.5) + 0.35) * (0.35 + 0.65 * exp(-uS[i].w / 26.0)); c += uC[i] * p; a += p; }
  if (a < 0.01) discard; vec2 q = abs(vW.xz - vec2(6.0, 0.0)) / 38.0; gl_FragColor = vec4(c / a, min(a, 1.0) * 0.62 * smoothstep(1.0, 0.8, max(q.x, q.y))); }`,
})), 3, SIG);
const SHELL = [...Array(NW)].map(() => add(new T.Mesh(new T.SphereGeometry(1, 56, 28), new T.ShaderMaterial({ uniforms: { uC: { value: new T.Color() }, uA: { value: 0 } }, transparent: true, depthWrite: false,
  vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normal; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'uniform vec3 uC; uniform float uA; varying vec3 vW; varying vec3 vN; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))); gl_FragColor = vec4(uC, uA * (0.03 + 0.8 * pow(f, 4.0))); }' })), 3.2, SIG));
// Direkter Weg: dünne Linie, darauf die Impulse als kurze dicke Stücke
const WAY = add(tubes(2), 6, SIG), PACK = add(tubes(9), 6.5, SIG), FLOWQ = add(flowTubes(3.4, 1.1), 6.2, SIG), FLOWR = add(flowTubes(3.4, -1.1), 6.2, SIG);

// Berg, der die Antwort zurückwirft, und der Ort hinter dem Grat (28.: im Browser gesucht, siehe README)
const MIR = { x: -15.0, z: -3.0, ft: 6200 }, HID = { nm: 9, brg: 210, ft: 4500 };
const mirP = () => V(MIR.x, Y(MIR.ft), MIR.z);
function losFree(a, b) { const n = 120; for (let i = 1; i < n; i++) { const u = i / n; if (hAt(lerp(a.x, b.x, u), lerp(a.z, b.z, u)) > lerp(a.y, b.y, u)) return false; } return true; }
let losK = '', losR = { own: true, a: true, b: true };
function sight() { const a = S.ac, k = [a.x.toFixed(2), a.z.toFixed(2), Math.round(a.ft / 20), S.st].join(); if (k !== losK) { losK = k; const p = V(a.x, Y(a.ft), a.z), s = SP(S.st); losR = { own: losFree(p, s), a: S.echo ? losFree(p, mirP().add(V(0, 0.02, 0))) : true }; } return losR; }

// Ablauf in Zeitlupe: Liste der Wellen { src, dst, t0, c, u: um diese Zeit gesendet }
const usNow = () => S.clk * 1e6 / S.slow;
let CYC = { all: 1, T: 0 };
function schedule() {
  const own = V(S.ac.x, Y(S.ac.ft), S.ac.z), st = SP(S.st), M = MODES[S.m], L = [], ok = sight().own && S.sta, ex = (p, t0, cq, cr, o) => { const c = cycle(p.distanceTo(st), S.m); for (const q of c.q) L.push({ src: p, dst: st, t: t0 + q, c: cq, o }); if (S.sta) for (const r of c.r) L.push({ src: st, dst: p, t: t0 + r, c: cr, o, rep: 1 }); return t0 + c.all; };
  let all;
  if (S.crowd) { all = 0; const T0 = [0, 70, 150, 235]; all = Math.max(ex(own, T0[0], COL.ask, COL.rep, 1), ...OTHERS.map((_, i) => ex(othPos(i), T0[i + 1], COL.oth, '#c9d5e8', 0))); }
  else {
    const c = cycle(own.distanceTo(st), S.m); all = c.all; for (const q of c.q) L.push({ src: own, dst: st, t: q, c: COL.ask, o: 1, cut: !sight().own });
    if (S.sta && (ok || S.echo)) { const e = S.echo ? st.distanceTo(mirP()) / CKM : 0, bt = c.up + M.dl + (ok ? 0 : 2 * (e + own.distanceTo(mirP()) / CKM - c.up) / 2); for (const r of [0, M.qr]) { L.push({ src: st, dst: own, t: bt + r, c: COL.rep, o: 1, rep: 1, cut: !ok }); if (S.echo) { L.push({ src: st, dst: mirP(), t: bt + r, c: COL.bad, o: 0, noW: 1 }, { src: mirP(), dst: own, t: bt + r + e, c: COL.bad, o: 0 }); all = Math.max(all, bt + r + e + own.distanceTo(mirP()) / CKM + 50); } } }
  }
  return { L, all };
}
function drawPulses() {
  const on = S.slow > 0 && S.link && !S.reg; RINGS.visible = PACK.visible = on; if (!on) { SHELL.forEach(m => { m.visible = false; }); return; }
  const { L, all } = schedule(), T1 = usNow() % all, seg1 = []; CYC = { all, T: T1, L }; let n = 0;
  for (const w of L) {
    const r = (T1 - w.t) * CKM; if (r <= 0) continue; const D = w.src.distanceTo(w.dst), pw = PW * CKM;
    if (r - pw < D) { const a = clamp(r - pw, 0, D) / D, b = Math.min(r, D) / D; if (!w.cut || b < 0.6) seg1.push({ p: fine(w.src.clone().lerp(w.dst, a), w.src.clone().lerp(w.dst, b), 6), c: w.c, a: 1 }); }
    if (n < NW && r < 60 && !w.noW) { wS[n].set(w.src.x, w.src.y, w.src.z, r); wC[n].set(w.c); const m = SHELL[n]; m.visible = !inCab(S.view) && r < 40; m.position.copy(w.src); m.scale.setScalar(Math.max(0.01, r - pw / 2)); m.material.uniforms.uC.value.set(w.c); m.material.uniforms.uA.value = 0.5 * Math.exp(-r / 14); n++; }
  }
  for (let i = n; i < NW; i++) { wS[i].w = -1; SHELL[i].visible = false; }
  tubeGeo(seg1, PACK.geometry);
}
function drawLinks() {
  const cab = inCab(S.view), on = S.link && !S.reg && !cab, live = on && !S.slow, L = [], own = nose(), st = SP(S.st), ok = sight().own && S.sta;
  WAY.visible = on; FLOWQ.visible = live; FLOWR.visible = live && S.sta && (ok || S.echo); if (!on) return;
  if (S.slow) { L.push({ p: fine(own, st), c: ok ? '#ffffff' : COL.bad, a: 0.55, dash: 60 }); if (S.crowd) OTHERS.forEach((_, i) => L.push({ p: fine(othPos(i), st), c: '#ffffff', a: 0.3, dash: 60 })); }
  if (S.echo) L.push({ p: fine(st, mirP()), c: COL.bad, a: 0.75, dash: 50 }, { p: fine(mirP(), own), c: COL.bad, a: 0.75, dash: 50 });
  WAY.visible = L.length > 0; tubeGeo(L, WAY.geometry);
  if (live) { const e = V(0, 1, 0).cross(st.clone().sub(own)).normalize(), k = clamp(camera.position.distanceTo(own.clone().lerp(st, 0.5)) * PX.k * 5, 0.0002, 0.3), nD = Math.max(5, Math.round(own.distanceTo(st) * 1.1)), mk = (s, c, a, b, d) => ({ p: fine(a, b, 60).map(p => p.addScaledVector(e, s * k)), c, a: 1, dash: d });
    tubeGeo([mk(1, ok ? COL.ask : COL.bad, own, st, nD)], FLOWQ.geometry); tubeGeo(ok ? [mk(-1, COL.rep, own, st, nD)] : S.echo ? [mk(0, COL.bad, own, mirP(), nD), mk(0, COL.bad, mirP(), st, nD)] : [], FLOWR.geometry); }
}

/* ---------- Dreieck und Kreise ---------- */
const TRI = add(tubes(4, { depthTest: false }), 6.4, SIG), CIRC = add(tubes(3, { depthTest: false }), 6, SIG), SPD = add(tubes(5, { depthTest: false }), 8, SIG);
const foot = (s, y) => V(S.ac.x, y === undefined ? SP(S.st).y : y, S.ac.z);
function drawGeo() {
  const cab = inCab(S.view), a = S.ac, own = nose(), st = SP(S.st); TRI.visible = S.tri && !S.reg && !cab; if (TRI.visible) tubeGeo([{ p: fine(own, st), c: COL.sl }, { p: fine(foot(), st), c: COL.gr }, { p: fine(own, foot(), 20), c: COL.ht }], TRI.geometry);
  // Alle Punkte mit gleicher Anzeige: Kreis auf der Höhe des Flugzeugs
  CIRC.visible = S.ring && !S.reg && !cab; if (CIRC.visible) { const R = Math.hypot(a.x - st.x, a.z - st.z), y = Y(a.ft); tubeGeo([{ p: lin(0, 360, 180).map(q => V(st.x + R * Math.cos(q * DEG), y, st.z + R * Math.sin(q * DEG))), c: COL.path, a: 0.95 }], CIRC.geometry); }
  // Tempo: weiss über Grund, türkis der Teil in Richtung Station, den das DME sieht
  SPD.visible = S.spd && !S.reg && !cab; if (SPD.visible) { const d = dirT(a.trk), k = clamp(camera.position.distanceTo(own) * PX.k * 150, 0.05, 6) , sp = speedOf(S.scn, S.t, S, stn()), u = st.clone().sub(own).normalize(), q = k * sp.kt / Math.max(1, a.kt), tip = own.clone().add(V(d.x * k, 0, d.z * k)), t2 = own.clone().addScaledVector(u, q); const ar = (p, w, c) => { const m = w.clone().sub(p), l = m.length(); if (l < k * 0.05) return []; m.normalize(); const s = V(-m.z, 0, m.x).normalize(), h = Math.min(k * 0.13, l * 0.5); return [{ p: fine(p, w, 12), c }, { p: [w.clone().addScaledVector(m, -h).addScaledVector(s, h * 0.6), w, w.clone().addScaledVector(m, -h).addScaledVector(s, -h * 0.6)], c }]; }; SPD.userData = { tip, t2 }; tubeGeo([...ar(own, tip, '#ffffff'), ...ar(own, t2, COL.rep), { p: fine(tip, t2, 12), c: '#ffffff', a: 0.5, dash: 9 }], SPD.geometry); }
}

/* ---------- DME/DME: zwei Kreisbänder, so breit wie ±0.2 NM ---------- */
const bandM = c => add(new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.36, depthWrite: false, side: T.DoubleSide, fog: false })), 5, SIG), BAND = [bandM(COL.path), bandM(COL.brg)], BLN = add(tubes(2.4), 5.4, SIG);
const CUT = add(tubes(3, { depthTest: false }), 7.8, SIG);
function drawDd() {
  const on = S.dd && !S.reg && !inCab(S.view); BLN.visible = CUT.visible = on; BAND.forEach(b => { b.visible = on && S.view !== 'chase'; }); if (!on) return; const a = S.ac, y = Y(a.ft), L = [], own = nose();
  ['WAL', 'BRG'].forEach((k, i) => { const s = STN[k], R = Math.hypot(a.x - s.x, a.z - s.z), P = [], ix = [], n = 220; for (let j = 0; j <= n; j++) { const q = j / n * TAU; for (const e of [-1, 1]) P.push(s.x + (R + e * RAD * NMK) * Math.cos(q), y, s.z + (R + e * RAD * NMK) * Math.sin(q)); if (j < n) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); } const g = BAND[i].geometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); L.push({ p: lin(0, 360, 200).map(q => V(s.x + R * Math.cos(q * DEG), y, s.z + R * Math.sin(q * DEG))), c: i ? COL.brg : COL.path, a: 0.9 }); });
  tubeGeo(L, BLN.geometry); const u = ['WAL', 'BRG'].map(k => { const s = SP(k); return V(s.x - own.x, 0, s.z - own.z).normalize(); }), r = clamp(camera.position.distanceTo(own) * PX.k * 70, 0.2, 5), col = ddOk(cutAng(a, STN.WAL, STN.BRG)) ? '#4ade80' : COL.bad, A0 = Math.atan2(u[0].z, u[0].x), d = w180((Math.atan2(u[1].z, u[1].x) - A0) / DEG) * DEG;
  tubeGeo([{ p: fine(own, SP('WAL')), c: '#ffffff', a: 0.75, dash: 40 }, { p: fine(own, SP('BRG')), c: '#ffffff', a: 0.75, dash: 40 }, { p: lin(0, 1, 30).map(q => V(own.x + r * Math.cos(A0 + d * q), y, own.z + r * Math.sin(A0 + d * q))), c: col }], CUT.geometry); CUT.userData.mid = V(own.x + r * 1.15 * Math.cos(A0 + d / 2), y, own.z + r * 1.15 * Math.sin(A0 + d / 2));
}

/* ---------- Endanflug: Gleitweg mit Marken der Entfernung ---------- */
const GPL = add(tubes(3), 6, SIG);
tubeGeo([{ p: fine(V(THR27.x - 0.29, THR_FT * FTK, 0), V(THR27.x + 7 * NMK, (THR_FT + (7 * NMK + 0.291) * Math.tan(3 * DEG) / FTK) * FTK, 0), 120), c: COL.path, a: 0.9, a1: 0.6 }, ...[1, 2, 3, 4, 5, 6, 7].map(n => { const x = THR27.x + n * NMK, y = Y(THR_FT) + (n * NMK + 0.291) * Math.tan(3 * DEG); return { p: fine(V(x, hAt(x, 0), 0), V(x, y, 0), 12), c: '#ffffff', a: 0.8 }; }), { p: fine(V(THR27.x, Y(THR_FT), -0.09), V(THR27.x, Y(THR_FT) + 0.16, -0.09), 10), c: '#ffffff' }], GPL.geometry);

/* ---------- VOR und DME vom gleichen Ort: Radial und Kreis ergeben den Ort ---------- */
const RAD1 = add(tubes(3), 6.1, SIG);
function drawVor() { RAD1.visible = S.vor && !S.reg && !inCab(S.view); if (!RAD1.visible) return; const s = SP('WAL'), y = Y(S.ac.ft), d = V(S.ac.x - s.x, 0, S.ac.z - s.z).normalize(), p = V(s.x, y, s.z); tubeGeo([{ p: fine(p, p.clone().addScaledVector(d, 27), 80), c: COL.gr }, { p: fine(s, p, 20), c: COL.gr, a: 0.4, dash: 14 }], RAD1.geometry); }

// Kleine Wellen um die gewählte Station im laufenden Flug
function showSignals() {
  SIG.visible = !S.reg; if (S.reg) return; FLOWQ.material.uniforms.uT.value = FLOWR.material.uniforms.uT.value = S.clk % 1000; drawPulses(); drawLinks(); drawGeo(); drawDd(); drawVor(); GPL.visible = S.scn === 'app' && !near(S.view);
}
