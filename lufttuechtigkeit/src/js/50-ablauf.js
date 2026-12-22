// Ablauf je Ort: Zustand der Defekte, Zurückstossen und Rollen, Leute, Licht, Schatten.
const TUG = makeTug(), PUSH = group(scene); { PUSH.add(TUG); const t = canvasTex(2048, 256, (g, w, h) => { g.fillStyle = '#1d6fe0'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34); g.font = '800 128px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('FLIGHT HAS STARTED', w / 2, h / 2 + 4); }); const m = mesh(new T.PlaneGeometry(34, 4.25), new T.MeshBasicMaterial({ map: t.t, transparent: true, depthWrite: false, color: new T.Color(0.9, 0.9, 0.9), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), PUSH, [-20.6, 0.03, -10], [-Math.PI / 2, 0, Math.PI]); m.renderOrder = -3; PUSH.own = m; const ln = mesh(new T.PlaneGeometry(0.7, 40), new T.MeshBasicMaterial({ color: lin('#1d6fe0'), polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -8 }), PUSH, [-24.6, 0.03, 0], [-Math.PI / 2, 0, 0]); ln.renderOrder = -3; PUSH.line = ln; }
const isApr = () => S.mode !== 'cal', PULSE = { v: 0 };
const TMAX = () => S.mode === 'push' ? AW.PU.T : S.mode === 'cal' ? CALT() : S.mode === 'docs' ? DOCT() : 0;
const defs = () => S.mode === 'ramp' ? [S.def, S.def2].filter(Boolean) : [];
// Zwei Defekte direkt nebeneinander (die Rekorder): beide zusammen markieren
const pairR = () => S.mode === 'ramp' && !!S.def2 && DV[S.def].p.distanceTo(DV[S.def2].p) < 2;
const flags = () => { const f = {}; for (const k in S.fl) if (S.fl[k]) f[k] = 1; return f; };
const verdict = () => AW.judge(defs(), flags());
// Der Boden ist ein riesiges Rechteck. Als ein einziges Feld wird seine Tiefe ungenau und er verschluckt Schatten, Lache und Füsse: feines Gitter am Stand, grob in der Ferne
LAND.traverse(o => { if (o.material !== groundM) return; const e = [-20000, -4000, -900, -250, -120, -60, -30, -15, 0, 15, 30, 60, 120, 250, 900, 4000, 20000], n = e.length - 1, g = new T.PlaneGeometry(1, 1, n, n), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setXY(k, e[k % (n + 1)] - LAND.position.x, -e[Math.floor(k / (n + 1))] + LAND.position.z); g.computeBoundingSphere(); o.geometry = g; });
let shadowT = 0;
function applyMode() {
  const m = S.mode, D = defs(), fx = S.fix, sp = spotNow(), v = sp ? DV[S.view === 'spot2' ? S.def2 : S.def] : null;
  RAMP.visible = m === 'ramp'; DOCS.visible = m === 'docs' && S.set === 'chain'; BOARD.visible = m === 'docs' && S.set === 'board'; CAL.visible = m === 'cal'; PUSH.visible = m === 'push'; LAND.visible = isApr();
  for (const k in DG) { DG[k].bad.visible = D.includes(k); DG[k].fix.visible = D.includes(k) && !!fx; }
  GPU.visible = !D.includes('apu') || !!fx; ASU.visible = D.includes('apu') && !!fx; STAIR.visible = !(sp && v && v.cut) && m === 'ramp';
  setSkin(v && v.cut || '', m === 'push' && S.view === 'deck' ? ['cabin', 'interior'] : v && v.sys || []); RECO.visible = !!(v && v.sys && v.sys.includes('elec'));
  setCanoe(D.includes('cdl')); setRadome(D.includes('radar') && !fx ? 1 : 0); setRev(0, D.includes('rev') && !fx ? 0.16 : 0);
  const wa = D.includes('wai'); ICE.visible = wa && !!S.fl.ice; COLD.visible = wa && !S.fl.ice; WARM.visible = wa;
  if (m !== 'cal') ACF.scale.setScalar(1); if (m === 'ramp' || m === 'docs') ACF.position.set(0, 0, 0);
  LAMP.l.userData.on = !D.includes('nav'); shadowT = 0;
}
const spotNow = () => S.mode === 'ramp' && (S.view === 'spot' || S.view === 'spot2');
function people(t) {
  for (let i = 0; i < NP; i++) HM.hide(i); const put1 = (i, x, z, yaw, p, y0) => { const k = p === 'kneel'; HM.set(i, V(x, (y0 || 0) + (k ? 0.5 : HIP), z), yaw, k ? 0.35 : p === 'write' ? 0.1 : 0, i < 2 ? { ...HM.POSE[p], vest: 0 } : HM.POSE[p]); };
  if (S.mode === 'ramp') { const D = defs(), m = MECH[S.view === 'spot2' ? S.def2 : S.def]; if (m && (!m[4] || spotNow())) put1(2, m[0], m[1], m[2], m[3], m[4]); if (S.view !== 'spot' || !DV[D[0]].cut) { put1(0, 17.6, -9.2, 2.4, 'write'); put1(3, 24.4, 3.0, 2.4, 'point'); } }
  if (S.mode === 'docs' && S.set === 'team') TEAM.forEach(([i, x, z, a, p]) => put1(i, x, z, a, p)); if (S.mode === 'docs' && S.set !== 'team') put1(0, S.set === 'board' ? 25.2 : 24.2, S.set === 'board' ? 2 : 4.9, 0, 'stand');
  if (S.mode === 'push') { const x = ACF.position.x; if (t < AW.PU.t1 + 9) put1(3, x + 21.8, -6.5, Math.PI, 'stand'); else put1(3, -24.5 + 3, -13, 0.6, 'point'); }
  HM.done();
}
function runPush(t) {
  const x = AW.pushX(t); ACF.position.set(x, 0, 0); const PU = AW.PU, go = smooth(t, PU.t1 + 3, PU.own - 3); TUG.position.set(x + 15.93 + 5.9 + 0.6 * go * 0 + go * 6, 0, go * -17); TUG.rotation.y = -go * 1.2; TUG.userData.bar.visible = true;
  const n1 = smooth(t, PU.t1 - 6, PU.t1 + 8), n2 = smooth(t, PU.t1 - 14, PU.t1); E.fans.forEach((f, i) => f.set(t * 5 * (i ? n2 : n1))); PUSH.own.visible = PUSH.line.visible = true;
}
function runAll(t, dt) {
  const now = performance.now() / 1000; U.uT.value = now % 1000; const m = S.mode;
  if (m === 'docs') runDocs(t); if (m === 'cal') runCal(t); if (m === 'push') runPush(t);
  if (m === 'ramp') { wave(now); DROP.forEach(d => { const k = (now * 0.9 + d.userData.k) % 1; d.position.y = 2.9 - 2.86 * k * k; }); }
  const D = defs(); RINGS.forEach((s, i) => { const k = D[i], v = k && DV[k]; s.visible = !!v && (pairR() || !(S.view === 'spot' && i || S.view === 'spot2' && !i)); if (!v) return; const near = spotNow() ? 1 : 2.4, q = S.fix && AW.DEF[k].fix ? 1 : 1 + 0.1 * Math.sin(now * 4); s.position.copy(v.p); s.scale.setScalar(v.r * 2 * near * q); s.material.color.copy(lin(S.fix && AW.DEF[k].fix ? C.amber : C.red)).multiplyScalar(nightNow() ? 0.75 : 1.6); });
  const nt = U.uNight.value > 0.5; for (const k in LAMP) { const s = LAMP[k], on = m !== 'cal' && (s.userData.on !== false) && (k !== 'b' || m === 'push' && Math.sin(now * 6) > 0.6); s.visible = on; s.material.opacity = nt ? 1 : 0.5; s.scale.setScalar(s.userData.s * (nt ? 1.5 : 0.6)); }
  people(t); VU.uClO.value.set(now * 6, now * 2);
}
/* ---------- Licht, Wetter ---------- */
// Am Stand entscheidet der Flug über Tag und Nacht, sonst hell oder dunkel der Seite
const nightNow = () => S.mode === 'ramp' ? !!S.fl.night : S.night;
function lightMode() {
  const air = isApr(), n = nightNow() ? 1 : 0, bad = air && S.mode === 'ramp' && (S.fl.rain || S.fl.storm || S.fl.ice), rain = S.mode === 'ramp' && S.fl.rain; STU.value = air ? 0 : 1; U.uNight.value = air ? n : 0; U.uGrey.value = bad ? S.fl.storm ? 1 : 0.8 : 0; groundM.uniforms.uWet.value = rain ? 1 : 0; RAIN.visible = !!rain;
  VU.uCl.value.set(bad ? 520 : 1300, S.fl.storm && bad ? 2600 : bad ? 1100 : 2100, bad ? 0.86 : 0.42, air ? 1 : 0);
  const Q = n ? ['#1d2a40', '#0a1220'] : ['#eaf1f9', '#c0cfe0']; STA.value = lin(Q[0]).multiplyScalar(n ? 1.6 : 2.1); STB.value = lin(Q[1]).multiplyScalar(n ? 1.6 : 2.1);
  if (air) { hemiL.intensity = n ? 0.16 : 0.5; keyL.intensity = n ? 0.4 : 2.4 * (1 - 0.65 * U.uGrey.value); keyL.color.set(n ? 0x9fb8ff : 0xfff1dc); makeEnv(); } else { hemiL.intensity = 0.7; keyL.intensity = 2.2; keyL.color.set(0xfff6ea); studioEnv(); }
  if (spotNow() && DV[S.view === 'spot2' ? S.def2 : S.def].cut) { hemiL.intensity += n ? 0.5 : 0.35; }
  WINL.emissiveIntensity = air && n ? 1.6 : 0; CAL.fl.color.copy(lin(n ? '#33445e' : '#ffffff')); if (PIPE) PIPE.CU.uExp.value = air && n ? 2.1 : 0.92;
  const f = S.mode === 'cal' ? ACF.position : S.mode === 'push' ? ACF.position : S.mode === 'docs' ? V(24, 0, 0) : V(0, 0, 0), k = S.mode === 'cal' ? 22 : S.mode === 'docs' ? 24 : 28; sunAt(S.mode === 'cal' ? V(0, 0, 0) : f, k);
}
function sunAt(f, k) { keyL.target.position.copy(f); keyL.position.copy(f).addScaledVector(SUN, 110); const c = keyL.shadow.camera; if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k }); c.updateProjectionMatrix(); } keyL.target.updateMatrixWorld(); }
