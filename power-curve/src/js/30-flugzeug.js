// Die zwei Flugzeuge: Dejans Cessna 172 (cessna-172/src) und A321neo mit Cockpit (a321neo/src). Beide hängen an ACP im Schwerpunkt; Höhenruder,
// Klappen, Fahrwerk, Propeller und Fans folgen der Rechnung.
let E, C2;
try { E = window.makeA321Kabine(T, renderer); C2 = makeC172(T); } catch (e) { console.error('Flugzeug', e); fail('The aircraft could not be built. Please reload the page.'); throw e; }
const AK = E.ck, ACP = group(scene), HA = group(ACP), HC = group(ACP), CGA = E.PK(20.6, AC.a321.ha, 0), CGC = V(-1.95, 0.1, 0);
HA.add(E.ROOT); E.ROOT.position.copy(CGA).multiplyScalar(-1); HC.add(C2.root); C2.root.rotation.z = 0; C2.root.position.copy(CGC).multiplyScalar(-1);
const PW = (X, y, z) => E.PK(X, y, z).sub(CGA);                      // Punkt der A321neo: Station ab Nase, Höhe über Boden, rechts +
['cargo', 'fc', 'fuel', 'hyd', 'elec', 'pneu', 'ac', 'oxy', 'water', 'fire', 'lights', 'apu', 'doors', 'dims', 'glow'].forEach(k => { if (E.G[k]) E.G[k].visible = false; });
E.G.struct.each(o => { if (o.isLineSegments) o.visible = false; });
E.ROOT.traverse(o => { if (o.isSprite || (o.userData && o.userData.kind === 'beam')) o.visible = false; });
const CKBULK = E.pickables.filter(o => o.userData.pid === 'bulk'), PSEAT = E.pickables.filter(o => o.userData.pid === 'pilotseat');
let insideOn = null;
function inside(on) { if (on === insideOn) return; insideOn = on; for (const k of ['cabin', 'interior']) E.G[k].visible = on; E.G.struct.visible = false; CKBULK.concat(PSEAT).forEach(o => { o.visible = !on; }); }
inside(false);
// Masse je Flugzeug: u Grösse gegen die A321neo, Triebwerke, Flügelspitze, Tal (W Breite, H Höhe, dz halbe Tiefe, ymax Schub in N, pmax Leistung in kW)
const GEO = {
  a321: { u: 1, eng: [PW(12.4, 1.85, -5.75), PW(12.4, 1.85, 5.75)], tail: PW(37, 5, 0), tip: z => PW(24.6, 5.0, z * 17.6), nose: 21, len: 44.5, r: 0.42, W: 353, H: 190, dz: 27, ymax: 130000, pmax: 12000, tick: 50, sub: 10 },
  c172: { u: 0.19, eng: [V(2.1, 0, 0)], tail: V(-4.6, 0.1, 0), tip: z => V(-0.35, 0.95, z * 5.5), nose: 2.3, len: 8.3, r: 0.08, W: 66, H: 36, dz: 7.6, ymax: 2400, pmax: 132, tick: 10, sub: 10 },
};
const acNow = () => S.mode === 'bal' ? BAL.ac : (SIM ? SIM.ac : 'c172'), geo = () => GEO[acNow()];

/* ---------- Propellerkreis der Cessna ---------- */
const PROP = (() => {
  const pr = C2.root.getObjectByName('propeller'), g = pr ? pr.children[0] : null; if (!g) return null; C2.root.updateMatrixWorld(true); const c = C2.root.worldToLocal(new T.Box3().setFromObject(g).getCenter(V(0, 0, 0)));
  const K = canvasTex(256, 256), x = K.g, a = x.createRadialGradient(128, 128, 14, 128, 128, 127); a.addColorStop(0, 'rgba(40,44,50,0)'); a.addColorStop(0.2, 'rgba(40,44,50,.34)'); a.addColorStop(0.86, 'rgba(40,44,50,.2)'); a.addColorStop(0.9, 'rgba(240,242,245,.42)'); a.addColorStop(0.985, 'rgba(240,242,245,.34)'); a.addColorStop(1, 'rgba(240,242,245,0)'); x.fillStyle = a; x.fillRect(0, 0, 256, 256); K.t.needsUpdate = true;
  const m = new T.Mesh(new T.CircleGeometry(0.965, 64), new T.MeshBasicMaterial({ map: K.t, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: 0.8 })); m.rotation.y = Math.PI / 2; m.position.copy(c); m.renderOrder = 6; C2.root.add(m); return { g, m };
})();

/* ---------- Lage und Ruder ---------- */
let poseKey = '', fanV = 20, fanA = 0, elS = 0;
const r2 = v => Math.round(v * 50) / 50, calm = matchMedia('(prefers-reduced-motion: reduce)');
function placePlane(s, now, dt) {
  const jet = s.ac === 'a321', live = S.play && dt > 0; HA.visible = jet; HC.visible = !jet; ACP.rotation.order = 'ZYX'; ACP.rotation.set((s.bank || 0) * DEG, 0, s.th);
  if (s.buf > 0.05 && live && !calm.matches) { const k = Math.min(1, s.buf) * (S.view === 'seat' ? 0.012 : 0.09 * GEO[s.ac].u); ACP.position.y += Math.sin(now * 0.083) * k; ACP.rotation.x += Math.sin(now * 0.061) * 0.012 * s.buf; }
  // Höhenruder: langsam fliegen heisst gezogen halten, dazu die Bewegung des Knüppels
  const f = fOf(s.A, s.c.cf), el = clamp((s.a - 3 * DEG) / (aStall(s.A, f)) * 0.55 + (S.mode === 'fly' ? s.q * 2.2 : 0), -0.6, 1); elS += (el - elS) * (dt ? Math.min(1, dt * 6) : 1); const cf = s.c.cf;
  if (jet) {
    const o = { pitch: r2(elS), roll: 0, yaw: 0, gear: r2(cf), conf: cf > 0.8 ? 5 : cf > 0.5 ? 4 : cf > 0.25 ? 2 : cf > 0.04 ? 1 : 0, spoiler: 0 }, k = Object.values(o).join(); if (k !== poseKey) { poseKey = k; E.pose(o); }
    fanV += (12 + 26 * s.lv - fanV) * Math.min(1, dt * 0.8); if (live) fanA += fanV * dt; if (E.fans && live) E.fans.forEach(q => q.set(fanA));
  } else {
    const c = { flap: r2(cf) * 30, roll: 0, pitch: r2(elS), yaw: 0, trim: 0.2, doors: 0, brake: false }, k = 'c' + c.flap + c.pitch; if (k !== poseKey) { poseKey = k; C2.setSurfaces(c); }
    if (PROP && live) { PROP.g.rotation.x += dt * (16 + 20 * s.lv); PROP.m.material.opacity = 0.55 + 0.4 * s.lv; }
  }
}
/* ---------- Cockpit der A321neo ---------- */
let ckT = 0;
function liveCockpit(s, now) {
  AK.COCKPIT.thr.forEach(g => { g.rotation.z = -0.30 + clamp(s.lever, 0, 1) * 0.65; }); if (now - ckT < 60) return; ckT = now; const h = s.h, W = '#f1f3f5', ft = (h - s.A.ha) / FT, thr = s.lever > 0.95 ? [['MAN', W, 1], ['TOGA', W, 1]] : [['MAN THR', W]], app = S.scn === 'decay' && S.mode === 'fly';
  const ps = { pwr: 1, roll: (s.bank || 0) * DEG, pitch: s.th / DEG, slip: 0, fd: 0, ias: s.kt, iasT: app ? 140 : null, spdMan: true, vmax: s.c.cf > 0.5 ? 180 : 340, vls: vStall(s.c) * 1.23, trend: s.vd * 10, mach: s.V / 340, alt: ft, altT: 5000, altMan: true, gnd: false, vs: s.vv / FT * 60, hdg: 270, trk: 270, fma: [thr, [], [], [], [['', W], ['1FD2', W], ['', W]]], std: false, gs: s.V / KT, tas: s.V / KT, air: true, rng: 20 };
  AK.drawPFD(AK.DU.pfd[0], ps); AK.duEnd(AK.DU.pfd[0]); AK.drawPFD(AK.DU.pfd[1], ps); if (AK.drawISIS && AK.DU.isis) AK.drawISIS(AK.DU.isis, ps); if (now - (liveCockpit.nd || -1e9) > 500) { liveCockpit.nd = now; AK.drawND(AK.DU.nd[0], ps); AK.drawND(AK.DU.nd[1], ps); }
  const n1 = 0.25 + 0.68 * s.lv; AK.drawEWD(AK.DU.ewd, { pwr: 1, n1: [n1, n1], n2: [0.62 + n1 * 0.36, 0.62 + n1 * 0.36], thr: s.lever, lim: ['TOGA', '92.4%'], fob: 5200, slat: s.c.cf > 0.5 ? 27 : 0, flap: s.c.cf > 0.5 ? 34 : 0, conf: s.c.cf > 0.5 ? 'FULL' : '0', memo: [] }); AK.duEnd(AK.DU.ewd);
}
