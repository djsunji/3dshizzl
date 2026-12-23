// Ablauf je Ort: Kurs, Störfeld, Schrauben, Deviationsband, Leute, Licht.
let PRG = null, prgK = '';
const curD = () => S.pre === 'clean' && !S.cus && !S.el && !S.head ? CSW.ZERO() : CSW.dist({ pre: S.pre, cus: S.cus, el: S.el, head: S.head });
function prog() { if (S.mode !== 'swing' || !S.prog) return null; const k = S.prog + JSON.stringify(curD()); if (k !== prgK) { prgK = k; PRG = CSW.program(S.prog, curD()); } return PRG; }
const TURN = 24;                                                             // eine volle Drehung in Sekunden
const TMAX = () => S.mode === 'swing' ? S.prog ? prog().T : S.turn ? TURN : 0 : S.mode === 'comp' || S.mode === 'flux' ? S.turn ? TURN : 0 : S.mode === 'bench' ? S.sp === 'earth' || S.sp === 'wire' ? 0 : TURN : 0;
// Jetzt: Kurs h, Schrauben k, Feld f, Schritt p
let NOW = { h: 0, k: { a: 0, b: 0, c: 0 }, f: null, d: null, p: null };
function calcNow() { const d = curD(), P = prog(); if (P) { const p = CSW.at(P, S.t); NOW = { h: p.h, k: p.k, d, p, f: CSW.field(p.h, d, p.k, S.lat) }; } else { const h = n360((S.turn || S.mode === 'bench' ? S.h + S.t / TURN * 360 : S.hs)); NOW = { h, k: S.k, d, p: null, f: CSW.field(h, d, S.k, S.lat) }; } return NOW; }
let shadowT = 0; const isApr = () => S.mode === 'swing' || S.mode === 'site', inCab = () => S.mode === 'swing' && S.view === 'cockpit';
// Boden mit feinem Gitter am Platz: ein einziges grosses Feld bekommt eine ungenaue Tiefe (siehe lufttuechtigkeit)
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -250, -120, -60, -30, -15, 0, 15, 30, 60, 120, 250, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.x, -e[Math.floor(k / (n + 1))] + LAND.position.z); g.computeBoundingSphere(); o.geometry = g; });
{ shadeP.material.opacity = 0.42; }
function applyMode() {
  const m = S.mode, sw = m === 'swing'; LAND.visible = PAD.visible = isApr(); ACF.visible = sw; COMP.visible = m === 'comp'; BEN.visible = m === 'bench'; FLX.visible = m === 'flux';
  for (const k in SRC) SRC[k].visible = m === 'site' && S.site === k; SURVM.visible = m === 'site'; NSURV.forEach(n => { n.visible = m === 'site'; }); if (m === 'site') drawSurvey(S.site);
  setXray(sw && S.xray && !inCab() ? 1 : 0); IRON.visible = sw && !!S.xray && !inCab(); FVP.visible = sw && S.parts === 'flux' && !inCab(); for (const k in IR) for (const o of IR[k]) o.visible = S.parts !== 'flux';
  HEADS.visible = sw && !!S.head; VA.G.visible = sw && !!S.vec && !inCab(); BAND.visible = sw && !!S.petal && !inCab(); LC.visible = m === 'site' || sw && !!S.prog; DISC.visible = sw && !!S.prog; PROP.visible = !DISC.visible; shadowT = 0;
  if (m === 'comp') VB.G.visible = true;
}
/* ---------- Leute ---------- */
glasBesatzung(T, HM, { 0: { tint: '#8fc0ff', headset: true } }, { low: TOUCH, linear: true, hdr: !!PIPE, parent: scene });   // Pilot durchsichtig, siehe gemeinsam/glas-besatzung.js
const CREW = { th: [1.5, 1.5], kn: [0.55, 0.6], ar: [1.0, 1.0], vest: 0 }, PM4 = new T.Matrix4();
function people() {
  for (let i = 0; i < NP; i++) HM.hide(i); const put = (i, x, z, yaw, p) => HM.set(i, V(x, HIP + 0.05, z), yaw, p === 'write' ? 0.1 : 0, HM.POSE[p]);
  if (S.mode === 'swing') { if (S.prog && !inCab()) { ACF.updateMatrixWorld(true); PM4.copy(ACF.matrixWorld); const p = AR.position.clone().add(V(-1.02, -0.2, -0.27).applyAxisAngle(V(0, 0, 1), C2.STANCE)); HM.set(0, p, 0, -0.12, CREW, PM4); const h = NOW.h * DEG, fx = Math.sin(h), fz = -Math.cos(h); LC.position.set(-fx * 13, 0.05, -fz * 13); LC.rotation.y = (90 - NOW.h) * DEG; put(3, -fx * 13.62, -fz * 13.62, (90 - NOW.h) * DEG, 'write'); } }
  if (S.mode === 'site') { LC.position.set(0, 0.05, 0); LC.rotation.y = Math.PI / 2; put(3, 0.05, 0.62, Math.PI / 2, 'write'); put(5, -3.2, 1.6, 0.5, 'point'); } HM.done();
}
function runAll(t, dt) {
  const now = performance.now() / 1000; U.uT.value = now % 1000; const m = S.mode; { const e = CSW.n180(S.h - S.hs), st = clamp(e * 3.2, -75, 75) * dt; S.hs = Math.abs(e) < 0.05 ? n360(S.h) : n360(S.hs + (Math.abs(st) > Math.abs(e) ? e : st)); } const N = calcNow();
  if (m === 'swing') {
    ACF.rotation.y = (90 - N.h) * DEG; const A = N.d.A + N.k.a; KC.set(N.h, N.f, N.k, A, true); VA.set(N.h, N.f); DISC.rotation.x += dt * 9; if (S.petal) { const P = N.p, rec = P && S.prog === 'abc' && P.s.kind === 'rec', lim = rec ? P.s.h - (P.hold ? 0 : CSW.n360(P.s.h - N.h)) : 361, q = N.k, hide = !!S.quiz && !S.quizDone; BAND.visible = !hide && !inCab() && !(S.tab === 'swing' && !S.prog && !S.show); setBand(h => h <= lim ? CSW.dev(h, N.d, q, S.lat) : 0, JSON.stringify([N.d, q.a.toFixed(2), q.b.toFixed(2), q.c.toFixed(2), S.lat, lim.toFixed(1)])); }
    const L = N.p ? N.p.chk.length ? N.p.chk.map(r => [r.h, r.d1]) : N.p.read.filter(r => r.kind === 'rec').map(r => [r.h, r.d0]) : S.tab === 'swing' ? S.rec : []; DOTS.forEach((d, i) => { const r = L[i]; d.visible = !!r && !inCab(); if (r) { const q = RB + r[1] * KB1; d.position.set(Math.sin(r[0] * DEG) * q, 0.1, -Math.cos(r[0] * DEG) * q); } });
    drawCard(N.p ? N.p.chk.length >= 12 ? CSW.card(N.d, N.k, S.lat) : null : S.cardOn || S.pre === 'done' ? CSW.card(CSW.dist({ pre: S.pre, cus: S.cus }), N.k, S.lat) : null);
  }
  if (m === 'comp') { KB.set(N.h, N.f, N.k, N.d.A + N.k.a, false); VB.set(N.h, N.f); SILH.rotation.y = (90 - N.h) * DEG; } if (m === 'bench') runBench(N.h, now); if (m === 'flux') runFlux(N.h, now);
  if (IRON.visible) for (const k in IR) for (const o of IR[k]) o.material.emissiveIntensity = 0.35 + 0.3 * Math.max(0, Math.sin(now * 3)) * (k === 'wire' ? S.el : 1);
  people(); VU.uClO.value.set(now * 6, now * 2);
}
/* ---------- Licht ---------- */
function lightMode() {
  const air = isApr(), n = S.night ? 1 : 0; STU.value = air ? 0 : 1; U.uNight.value = 0; U.uGrey.value = air && n ? 0.55 : 0; VU.uCl.value.set(1300, 2100, 0.42, air ? 1 : 0);
  const Q = n ? ['#1d2a40', '#0a1220'] : ['#eaf1f9', '#c0cfe0']; STA.value = lin(Q[0]).multiplyScalar(n ? 1.6 : 2.1); STB.value = lin(Q[1]).multiplyScalar(n ? 1.6 : 2.1);
  if (air) { hemiL.intensity = 0.5; keyL.intensity = n ? 1.6 : 2.4; keyL.color.set(0xfff1dc); makeEnv(); } else { hemiL.intensity = n ? 0.3 : 0.28; keyL.intensity = n ? 1.3 : 1.25; keyL.color.set(0xfff6ea); studioEnv(); }
  RINGF.material.color.set(n && !air ? 0x9fb2c8 : 0xffffff); if (PIPE) PIPE.CU.uExp.value = air && n ? 0.72 : 0.92; const k = air ? 20 : 9; keyL.target.position.set(0, 0, 0); keyL.position.copy(SUN).multiplyScalar(110); Object.assign(keyL.shadow.camera, { left: -k, right: k, top: k, bottom: -k }); keyL.shadow.camera.updateProjectionMatrix(); keyL.target.updateMatrixWorld();
}
