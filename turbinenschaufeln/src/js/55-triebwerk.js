// Das ganze Triebwerk: Dejans LEAP-1A (../../a321neo/leap1a-geo.js), vordere Hälfte weggeschnitten. Heisses Gas, Kühlluft vom Verdichterende, EGT-Fühler.
const KE = 6, P3 = (s, r, h) => { const a = h * Math.PI / 6; return V(s, r * Math.cos(a), -r * Math.sin(a)); }, E3 = (s, r, h) => { const p = P3(s, r, h || 0).multiplyScalar(KE); return [p.x, p.y, p.z]; };
let E = R.eng(1, 0);
function makeEng(parent) {
  const g = group(parent), U = { g }, e = group(g); e.scale.setScalar(KE); const LEAP = window.buildLEAP1A(Math.min(2, devicePixelRatio || 1)), BY = LEAP.byId; e.add(LEAP.root); U.LEAP = LEAP;
  const CUT = [new T.Plane(V(0, 0, -1), 0)], hot = { comb: [], hpt: [], tcf: [], lpt: [] };
  LEAP.comps.forEach(c => c.mats.forEach(m => { if (m.userData.clip) m.clippingPlanes = CUT; if (hot[c.id]) { hot[c.id].push(m); m.emissive = lin('#ff3a08'); m.emissiveIntensity = 0; } })); LEAP.getFlame().clippingPlanes = CUT;
  ['fire', 'start', 'mounts', 'pylon', 'oil', 'agb', 'eec', 'fuel', 'acc', 'sens', 'bleed', 'ign'].forEach(k => { if (BY[k]) BY[k].g.visible = false; });
  [['comb', '#a9815a'], ['hpt', '#b08a78'], ['lpt', '#b49a78']].forEach(([id, c]) => BY[id].mats.forEach(m => m.color.lerp(lin(c), 0.55)));
  const HS_ = [0.12, 1.1, 2.2, 3.8, 4.9, 5.88], cur = (L, h) => new T.CatmullRomCurve3(L.map(([s, r]) => P3(s, r, h)), false, 'centripetal');
  const GAS = [[1.93, 0.23], [2.0, 0.235], [2.07, 0.241], [2.14, 0.245], [2.22, 0.247], [2.32, 0.29], [2.42, 0.36], [2.56, 0.415], [2.76, 0.462], [2.95, 0.505], [3.1, 0.505], [3.3, 0.45], [3.6, 0.42]];
  const mk = (cs, o) => { const f = flow(e, cs, o); return f; }; U.fG = mk(HS_.flatMap(h => [-0.013, 0.013].map(d => cur(GAS.map(([s, r]) => [s, r + d * (s > 2.4 ? 2.4 : 1)]), h + d * 6))), { n: 260, size: 0.012, v: 0.62, rad: 0.006, stops: [[0, '#ffdf8a'], [0.12, '#ff7a2a'], [0.3, '#ff5a1c'], [0.6, '#e8703c'], [1, '#c98a6a']] });
  const AIR = []; { const HP = [[1.1, 0.175], [1.3, 0.182], [1.5, 0.19], [1.7, 0.196], [1.82, 0.2]]; HS_.forEach(h => AIR.push(cur(HP, h))); } U.fH = mk(AIR, { n: 100, size: 0.010, v: 0.5, rad: 0.008, stops: [[0, '#8fd0ff'], [1, '#ffd07a']] });
  U.fC = mk(HS_.map(h => cur([[1.82, 0.19], [1.88, 0.172], [1.97, 0.166], [2.05, 0.172], [2.1, 0.192], [2.133, 0.213], [2.138, 0.235], [2.142, 0.258], [2.175, 0.257], [2.25, 0.262]], h)).concat(HS_.map(h => cur([[1.82, 0.205], [1.87, 0.283], [1.96, 0.297], [2.05, 0.284], [2.092, 0.262], [2.1, 0.24], [2.125, 0.236]], h))), { n: 190, size: 0.0125, v: 0.36, rad: 0.003, even: true, stops: [[0, '#2f86ff'], [0.7, '#58b2ff'], [1, '#d8efff']] }); U.fC.im.material.depthTest = false; U.fC.im.renderOrder = 8;
  // EGT-Fühler am Eintritt der Niederdruckturbine
  const mP = mStd('#ffd23a', { metalness: 0.4, roughness: 0.35, emissive: '#b88a00', emissiveIntensity: 0.35 }); for (const h of [0.03, 1.5, 3, 4.5, 5.97]) { rod(e, P3(2.455, 0.47, h), P3(2.455, 0.355, h), 0.0055, mP, 10); rod(e, P3(2.455, 0.50, h), P3(2.455, 0.455, h), 0.012, mP, 12); }
  let a1 = 0, a2 = 0, t = 0; U.tm = E.tm;
  U.upd = (s, dt) => { t += dt; a1 -= dt * (0.4 + 0.6 * s.n) * 3; a2 -= dt * s.n * 7; LEAP.comps.forEach(c => { if (c.spool) c.rot.rotation.x = c.spool === 1 ? a1 : a2; }); LEAP.SPIN.forEach(x => { x.g.rotation.x = x.spool === 1 ? a1 : a2; });
    LEAP.getFlame().opacity = (0.3 + 0.35 * smooth(s.tg, 800, 1600)) * (0.9 + 0.1 * Math.sin(t * 31)); const h = smooth(s.tg, 700, 1600); hot.comb.forEach(m => { m.emissiveIntensity = 0.1 + 0.3 * h; }); hot.hpt.forEach(m => { m.emissiveIntensity = 0.75 * smooth(s.tm, 480, 1060); }); hot.tcf.forEach(m => { m.emissiveIntensity = 0.25 * smooth(s.egt, 500, 1060); }); hot.lpt.forEach(m => { m.emissiveIntensity = 0.32 * smooth(s.egt, 520, 1100); }); const v = 0.45 + 0.55 * (s.n - 0.6) / 0.4; for (const f of [U.fG, U.fH, U.fC]) f.v = v; };
  return U;
}
