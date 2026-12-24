// Zeichen im Bild: Winkel zwischen den Blättern, Schwerpunkt des Rotors mit seiner Spur, Kraft an der Nabe, Last auf jedem Bein, ruhiger Hintergrund für die mitdrehende Ansicht, Schilder.
const FARB = { cg: '#ff2f7a', kraft: '#ff8a1f', last: '#22c55e', gut: '#22b765', mittel: '#f0a21a', rot: '#f0364c', soll: '#ffffff' };
const basicM = (c, op, o) => new T.MeshBasicMaterial(Object.assign({ color: lin(c), transparent: true, opacity: op === undefined ? 1 : op, depthWrite: false, side: T.DoubleSide, toneMapped: false }, o));
const still = o => { o.traverse(m => { m.raycast = () => {}; m.castShadow = false; }); return o; };
const pfeilV = (c, r) => { const a = arrow(c, r), m = basicM(c, 1, { depthTest: false }); a.traverse(o => { if (o.material) o.material = m; o.renderOrder = 9; o.raycast = () => {}; }); scene.add(a); return a; };
const NG = group(scene);                                                                 // liegt in der Nabe, y = Rotorwelle, x nach vorn
/* ---------- Winkel zwischen den Blättern ---------- */
const BOG = tubes(5, { depthTest: false }), SOLL = tubes(1.6, { depthTest: false }), GAPT = [0, 1, 2, 3].map(() => V(0, 0, 0)), GAPV = [0, 0, 0, 0]; NG.add(BOG, SOLL); BOG.renderOrder = 7; SOLL.renderOrder = 6;
const NOSE = pfeilV('#8796ab', 0.05), NOSET = V(0, 0, 0);
const ngD = (b, r, y) => V(Math.cos(b) * r, y || 0, -AX().dir * Math.sin(b) * r);
const gapC = d => Math.abs(d) < 2 ? FARB.gut : Math.abs(d) < 5 ? FARB.mittel : FARB.rot;
function gaps(a, s, y) {
  const n = a.N, r = a.R * 0.5, L = [], Q = []; luecken(a, s.ze).forEach((g, i) => { const b0 = s.psi + i * TAU / n + s.ze[i], w = g * DEG, P = []; for (let j = 0; j <= 22; j++) P.push(ngD(b0 + w * (0.03 + 0.94 * j / 22), r, y)); L.push({ p: P, c: gapC(g - 360 / n), a: 0.95 }); GAPT[i].copy(ngD(b0 + w / 2, r, y)); GAPV[i] = g; Q.push({ p: seg(ngD(s.psi + i * TAU / n, a.R * 0.16, y), ngD(s.psi + i * TAU / n, a.R * 1.02, y), 22), c: S.view === 'rotor' && !isDark() ? '#5a6b80' : FARB.soll, a: 0.8, dash: 11 }); });
  tubeGeo(L, BOG.geometry); tubeGeo(Q, SOLL.geometry);
}
/* ---------- Schwerpunkt des Rotors: Abstand vom Mast zehnfach gezeichnet, Spur der letzten Sekunden ---------- */
const CGX = 10, CGP = mesh(new T.SphereGeometry(1, 20, 14), basicM(FARB.cg, 1, { depthTest: false }), NG), CGM = mesh(new T.RingGeometry(0.07, 0.11, 32), basicM('#ffffff', 1, { depthTest: false }), NG, null, [-PI / 2, 0, 0]), CGL = tubes(3, { depthTest: false }), CGA = tubes(2.4, { depthTest: false }); NG.add(CGL, CGA); CGP.renderOrder = CGM.renderOrder = 10; CGL.renderOrder = CGA.renderOrder = 9;
const cgAt = t => { const h = stateAt(FL, t); return cgOf(FL.a, h.psi, h.ze); };
const cgV = (c, a, y) => { const m = 0.62 * a.R, x = c[0] * CGX, z = c[1] * CGX, l = Math.hypot(x, z), f = l > m ? m / l : 1; return V(x * f, y, z * f); };
function schwerpunkt(a, s, y) {
  const c = cgV(cgOf(a, s.psi, s.ze), a, y); CGP.position.copy(c); CGP.scale.setScalar(a.R * 0.026); CGM.position.set(0, y, 0); CGM.scale.setScalar(a.R / 4); tubeGeo([{ p: [V(0, y, 0), c.clone().add(V(0.0001, 0, 0))], c: FARB.cg }], CGA.geometry);
  const P = [], t1 = Math.min(S.t, FL.tEnd), n = 200, d = 0.9 / n; if (S.view === 'rotor') { CGL.visible = false; return; } for (let i = n; i >= 0; i--) { const t = t1 - i * d; if (t > 0.02) P.push(cgV(cgAt(t), a, y)); } CGL.visible = P.length > 3 && S.t <= FL.tEnd + 0.01; if (CGL.visible) tubeGeo([{ p: P, c: FARB.cg, a: 0, a1: 0.9 }], CGL.geometry);
}
/* ---------- Pfeile: Kraft der Unwucht an der Nabe, Last auf jedem Bein ---------- */
const KR = pfeilV(FARB.kraft, 0.075), KRT = V(0, 0, 0), LA = [0, 1, 2, 3].map(() => pfeilV(FARB.last, 0.05)), LAT = V(0, 0, 0), _k1 = V(0, 0, 0), _k2 = V(0, 0, 0);
// Hintergrund für die mitdrehende Ansicht: der Rumpf und der Boden verschwinden dahinter
const GRUND = mesh(new T.CircleGeometry(1, 72), basicM('#dfe7f1', 1, { depthWrite: true }), NG, null, [-PI / 2, 0, 0]); GRUND.renderOrder = -1; GRUND.material.transparent = false; themeHooks.push(d => GRUND.material.color.copy(lin(d ? '#16233c' : '#dfe7f1'))); still(NG);
function zeichenStep(o, h) {
  const a = o.H.dir && AX(), s = S.h, R = a.R, hin = S.t > FL.tEnd + 0.4 && FL.end === 'broken', rv = S.view === 'rotor'; NG.position.copy(HC); o.M.ROOT.getWorldQuaternion(NG.quaternion); NG.quaternion.multiply(_qa.setFromAxisAngle(_na.set(0, 0, 1), o.G.tilt)); NG.updateMatrixWorld(true);
  const y = 0.035 * R, near = S.view === 'head' || S.view === 'gear', dreh = !h.blur.visible, g = S.gaps && !near && dreh && !hin; BOG.visible = SOLL.visible = g; if (g) gaps(a, s, y);
  const cg = S.cg && !near && !hin && !a.starr; CGP.visible = CGM.visible = CGA.visible = cg; if (cg) schwerpunkt(a, s, y); else CGL.visible = false;
  GRUND.visible = rv; if (rv) { GRUND.position.y = -0.055 * R; GRUND.scale.setScalar(R * 3); h.o.body.forEach(p => { p.visible = false; }); } else h.o.body.forEach(p => { p.visible = true; });
  NOSE.visible = rv; if (rv) { const p = NG.localToWorld(ngD(0, R * 1.06, y)), q = NG.localToWorld(ngD(0, R * 1.2, y)); NOSE.set(p, _k1.copy(q).sub(p), R * 0.14); NOSET.copy(q); }
  const F = Math.hypot(s.hx, s.hz) / FL.e.W, kr = S.force && !near && !rv && F > 0.03 && !hin; KR.visible = kr; if (kr) { _k1.set(s.hx, 0, s.hz).normalize(); const L = clamp(F * 2.2, 0.1, 3.4) * R / 4.09; KR.set(_k2.copy(HC).add(V(0, y, 0)), _k1, L); KRT.copy(HC).addScaledVector(_k1, L).setY(HC.y + y); }
  const ld = S.loads && !rv; let top = 0; LA.forEach((p, i) => { const on = ld && i < a.P.length; p.visible = on; if (!on) return; const f = Math.max(0, s.F[i]) / FL.e.W, L = clamp(f * 2.6, 0, 2.4) * R / 4.09 * (S.view === 'gear' ? 0.36 : 1), q = _k1.set(a.P[i][0], 0.02, a.P[i][1] * 1.16); if (L < 0.06) { p.visible = false; return; } p.set(_k2.set(q.x, 0.03, q.z), V(0, 1, 0), L); if (s.F[i] > top) { top = s.F[i]; LAT.set(q.x, L, q.z); } });
}
/* ---------- Schilder ---------- */
const WP = V(0, 0, 0), ngP = p => NG.localToWorld(WP.copy(p)), teilL = (n, c, g, on, pr, w) => { const l = label(n, '', c, g, on, pr); l.d.classList.add('teil', w || 'hoch'); return l; };
const gapL = [0, 1, 2, 3].map(i => { const l = label('', '', FARB.gut, () => ngP(GAPT[i]), () => BOG.visible && i < AX().N, 0); l.d.classList.add('teil', 'mitte'); return l; });
label('Rotor centre of gravity', 'offset drawn ×10', FARB.cg, () => ngP(CGP.position), () => CGP.visible, 1).d.classList.add('teil', 'hoch');
teilL('Shaking force', FARB.kraft, () => KRT, () => KR.visible, 2);
teilL('Load on the leg', FARB.last, () => LAT, () => LA.some(p => p.visible), 4);
label('Nose', '', '#8796ab', () => NOSET, () => NOSE.visible, 5).d.classList.add('teil', 'hoch');
teilL('Where the blade should be', '#8796ab', () => ngP(ngD(S.h.psi + 0.01, AX().R * 1.02, 0.1)), () => SOLL.visible && S.view === 'rotor', 5, 'hoch');
// Teile am Rotorkopf und am Fahrwerk
const DAEMPF = [0.64, 0.37, 0.75];
const kopfT = (k, i, p) => { const o = HELIX[k].o; return o.ref.hub.localToWorld(WP.set(...p)); }, da = (k, v) => S.heli === k && S.view === v && HELIX[k];
teilL('Lead-lag hinge', '#ff8a1f', () => kopfT('h300', 0, [0.235, 0.05, 0]), () => da('h300', 'head'), 2);
teilL('Lag damper', '#1d6fe0', () => HELIX.h300.o.damp[1].a.getWorldPosition(WP), () => da('h300', 'head'), 2, 'rechts');
teilL('Lead-lag bearing', '#ff8a1f', () => kopfT('uh60', 0, [0.4, 0.12, 0]), () => da('uh60', 'head'), 2);
teilL('Lag damper', '#1d6fe0', () => HELIX.uh60.o.K.SPIN.damp[1][0].getWorldPosition(WP), () => da('uh60', 'head'), 2, 'rechts');
teilL('Flexible star arm', '#16a34a', () => kopfT('h125', 0, [0.4, 0.05, 0]), () => da('h125', 'head'), 3);
teilL('Frequency adapters', '#1d6fe0', () => kopfT('h125', 0, [0.72, 0.03, 0]), () => da('h125', 'head'), 2, 'rechts');
teilL('Teeter hinge', '#16a34a', () => HELIX.r44.o.K.hubTeeter.localToWorld(WP.set(0, 0.06, 0)), () => da('r44', 'head'), 2);
teilL('No lead-lag hinge', '#8796ab', () => HELIX.r44.o.K.hubTeeter.localToWorld(WP.set(0.35, 0.02, 0)), () => da('r44', 'head'), 2, 'rechts');
teilL('Gear damper', '#1d6fe0', () => bodyPt(DAEMPF, WP), () => da('h300', 'gear') || (S.mark && da('h300', 'front')), 2, 'rechts');
teilL('Skid', '#8796ab', () => bodyPt([1.2, 0.02, 0.9965], WP).setY(0.03), () => da('h300', 'gear'), 4, 'unten');
teilL('Oleo strut and tyre', '#1d6fe0', () => bodyPt([1.6, 0.75, 1.5], WP), () => da('uh60', 'gear'), 2, 'rechts');
teilL('Elastic skid tubes', '#1d6fe0', () => bodyPt([1.0, 0.5, 0.9], WP), () => S.view === 'gear' && (S.heli === 'h125' || S.heli === 'r44'), 2, 'rechts');
function schilder() { for (let i = 0; i < AX().N; i++) { setLabel(gapL[i], '<i hidden>Gap </i>' + Math.round(GAPV[i]) + '°'); gapL[i].d.style.setProperty('--c', gapC(GAPV[i] - 360 / AX().N)); } }
