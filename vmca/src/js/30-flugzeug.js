// Die zwei Flugzeuge: Dejans A321neo mit Cockpit (a321neo/src) und die DA42 (da42/src). Beide hängen an ACP im Schwerpunkt; Ruder, Fahrwerk,
// Klappen, Propeller und Fans folgen der Rechnung.
let E, DA;
try { E = window.makeA321Kabine(T, renderer); DA = window.makeDA42(T); } catch (e) { console.error('Flugzeug', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACP = group(scene), HA = group(ACP), HD = group(ACP), CGA = E.PK(20.6, AC.a321.ha, 0), CGD = V(0, AC.da42.ha, 0);
HA.add(E.ROOT); E.ROOT.position.copy(CGA).multiplyScalar(-1); HD.add(DA.ROOT); DA.ROOT.position.copy(CGD).multiplyScalar(-1);
const PW = (X, y, z) => E.PK(X, y, z).sub(CGA);                      // Punkt der A321neo: Station ab Nase, Höhe über Boden, rechts +
['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow'].forEach(k => { if (E.G[k]) E.G[k].visible = false; });
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk'), PSEAT = E.pickables.filter(o => o.userData.pid === 'pilotseat');
let insideOn = null;
function inside(on) { if (on === insideOn) return; insideOn = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; E.G.struct.visible = false; CKBULK.concat(PSEAT).forEach(o => { o.visible = !on; }); }
inside(false);
// Masse je Flugzeug: Länge der Pfeile (u), Triebwerk, Leitwerk, Radius der Gierpfeile, Abstände der Kamera
const GEO = {
  a321: { u: 1, eng: i => PW(12.4, 1.85, i ? 5.75 : -5.75), back: i => PW(17.4, 2.1, i ? 5.75 : -5.75), fin: PW(39.6, 9.2, 0), nose: 21, tail: 23.5, R: 14.5, up: 7.5, arr: 13, r: 0.42, span: 35.8, T: 122000 },
  da42: { u: 0.37, eng: i => V(1.42, 1.21, i ? 1.72 : -1.72).sub(CGD), back: i => V(0.9, 1.45, i ? 1.72 : -1.72).sub(CGD), fin: V(-5.35, 2.05, 0).sub(CGD), nose: 3.2, tail: 5.6, R: 4.1, up: 1.9, arr: 4.8, r: 0.125, span: 13.4, T: 2500 },
};
const acNow = () => S.mode === 'bal' ? BAL.ac : SCN[S.scn].ac, geo = () => GEO[acNow()];

/* ---------- Propellerkreise der DA42 ---------- */
const discTex = (() => { const K = canvasTex(256, 256), g = K.g, a = g.createRadialGradient(128, 128, 14, 128, 128, 127); a.addColorStop(0, 'rgba(40,44,50,0)'); a.addColorStop(0.2, 'rgba(40,44,50,.34)'); a.addColorStop(0.86, 'rgba(40,44,50,.2)'); a.addColorStop(0.9, 'rgba(240,242,245,.42)'); a.addColorStop(0.985, 'rgba(240,242,245,.34)'); a.addColorStop(1, 'rgba(240,242,245,0)'); g.fillStyle = a; g.fillRect(0, 0, 256, 256); K.t.needsUpdate = true; return K.t; })();
const DISC = DA.SPINS.map(sp => { const m = new T.Mesh(new T.CircleGeometry(DA.PRP.R, 64), new T.MeshBasicMaterial({ map: discTex, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0 })); m.rotation.y = Math.PI / 2; m.renderOrder = 6; sp.userData.pr.add(m); return m; });
const PRPA = [0, 0], FANA = [0, 0], FANV = [30, 30]; let fanT = 0;

/* ---------- Lage und Ruder ---------- */
const _m = new T.Matrix4(), _yq = new T.Quaternion(), YUP = V(0, 1, 0);
const quatOf = (R, q) => q.setFromRotationMatrix(_m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1));
let poseKey = '', gearKey = '';
const r2 = v => Math.round(v * 60) / 60;
function placePlane(s, now, dt) {
  const jet = s.ac === 'a321', live = S.play && dt > 0; HA.visible = jet; HD.visible = !jet; quatOf(s.R, ACP.quaternion); ACP.position.set(0, 0, 0);
  if (s.buf > 0.05 && live && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const k = s.buf * (S.view === 'seat' ? 0.012 : 0.07 * GEO[s.ac].u); ACP.position.y += Math.sin(now * 0.083) * k; ACP.position.z += Math.sin(now * 0.061 + 1) * k * 0.6; }
  const el = clamp((s.w ? s.w[2] : 0) * 3 + s.a * 0.6, -1, 1);
  if (jet) {
    const o = { pitch: r2(el), roll: r2(clamp(s.da, -1, 1)), yaw: r2(clamp(s.dr / s.A.drMax, -1, 1)), gear: r2(s.gear), conf: s.conf === 'ld' ? 5 : s.conf === 'to' ? 3 : 0, spoiler: r2(s.spo || 0) }, k = Object.values(o).join();
    if (k !== poseKey) { poseKey = k; E.pose(o); }
    [0, 1].forEach(i => { const t = s.dead[i] ? 5 : 14 + 22 * s.lv[i]; FANV[i] += (t - FANV[i]) * Math.min(1, dt * 0.8); if (live) FANA[i] += FANV[i] * dt * S.slow; }); if (E.fans && live) E.fans.forEach(f => f.set(FANA[f.left ? 0 : 1]));
  } else {
    const c = { flap: s.conf === 'ld' ? 42 : 0, ail: r2(s.da) * 20, elev: r2(el) * 13, rud: r2(s.dr / s.A.drMax) * 28, canopy: 0, door: 0, lev: [r2(s.dead[0] ? 0 : s.lv[0]), r2(s.dead[1] ? 0 : s.lv[1])], sel: ['ON', 'ON'], gearTo: s.gearTo, green: s.gear > 0.99 }, k = JSON.stringify(c), gk = r2(s.gear);
    if (k !== poseKey) { poseKey = k; DA.setSurfaces(c); } if (gk !== gearKey) { gearKey = gk; DA.setGear(s.gear, 0, 0); }
    DA.SPINS.forEach((g, i) => { const f = s.feath[i], rpm = s.dead[i] ? 1500 * Math.pow(1 - f, 0.8) * clamp(s.kt / 85, 0, 1.2) : 1700 + 600 * s.lv[i], w = rpm / 60 * TAU; if (live) PRPA[i] += Math.min(w, 40) * dt * S.slow; g.rotation.x = PRPA[i]; const bl = smooth(rpm, 250, 1200); DISC[i].material.opacity = bl * (s.dead[i] ? 0.55 : 1); g.userData.piv.forEach(p => { p.rotation.y = lerp(s.dead[i] ? 14 : 20, 83, f) * DEG; }); });
  }
}

/* ---------- Cockpit der A321neo: PFD, ND, Triebwerksanzeige, Schubhebel ---------- */
let ckT = 0;
function liveCockpit(s, now) {
  const C_ = AK.COCKPIT; C_.thr.forEach((g, i) => { g.rotation.z = -0.30 + clamp(s.lever, 0, 1) * 0.65; });
  if (now - ckT < 60) return; ckT = now; const h = s.pos[1], W = '#f1f3f5', vs = s.vs, thr = s.lever > 0.95 ? [['MAN', W, 1], ['TOGA', W, 1]] : [['MAN THR', W]];
  const ps = { pwr: 1, roll: s.ph, pitch: s.th / DEG, slip: clamp(-(s.beta0 || 0) * 9, -1, 1), fd: 0, ias: s.kt, iasT: null, spdMan: true, vmax: 200, vls: vs * 1.13, trend: s.vd / KT * 10, mach: s.V / 340, alt: h / FT, altT: 5000, altMan: true, gnd: s.ground, vs: s.vv / FT * 60, hdg: (270 + s.psi / DEG + 720) % 360, trk: 270, fma: [thr, [], [], [], [['', W], ['1FD2', W], ['', W]]], std: false, gs: s.V / KT, tas: s.V / KT, air: !s.ground, rng: 20 };
  AK.drawPFD(AK.DU.pfd[0], ps); AK.duEnd(AK.DU.pfd[0]); AK.drawPFD(AK.DU.pfd[1], ps); if (AK.drawISIS && AK.DU.isis) AK.drawISIS(AK.DU.isis, ps);
  if (now - (liveCockpit.nd || -1e9) > 500) { liveCockpit.nd = now; AK.drawND(AK.DU.nd[0], ps); AK.drawND(AK.DU.nd[1], ps); }
  const n1 = [0, 1].map(i => s.dead[i] ? 0.14 : 0.25 + 0.68 * s.lv[i]); AK.drawEWD(AK.DU.ewd, { pwr: 1, n1, n2: n1.map((n, i) => s.dead[i] ? 0.12 : 0.62 + n * 0.36), thr: s.lever, lim: ['TOGA', '92.4%'], fob: 9200, slat: 22, flap: 14, conf: s.conf === 'ld' ? 'FULL' : '2', memo: s.dead[0] || s.dead[1] ? [['ENG ' + (s.dead[0] ? 1 : 2) + ' FAIL', '#ffb020']] : [] }); AK.duEnd(AK.DU.ewd);
}
