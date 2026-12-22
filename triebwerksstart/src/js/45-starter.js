// Luftstarter in Gross, aufgeschnitten: Startventil, Turbine, Planetengetriebe, Klinkenkupplung, Welle mit Sollbruchstelle, Zahnrad des
// Hilfsgetriebes. Achse x. Die Kupplung trennt, sobald das Triebwerk schneller dreht als der Starter.
const M_SOL = mStd('#2a56b8', { roughness: 0.45, metalness: 0.1 });
const ATS = group(scene), AT = (function () {
  const B = {}, hx = o => along(o, 'x'), gx = g => { g.rotation.y = Math.PI / 2; return g; };
  const cA = way([[-7.2, 0, 0], [-2.5, 0, 0]], 0.3); duct(ATS, cA, 0.72, '#8fc4f2', { bands: [0.004, 0.6] });
  B.valve = group(ATS, [-4.7, 0, 0]); const d = mesh(new T.CylinderGeometry(0.69, 0.69, 0.07, 40), M.brass, B.valve, null, [0, 0, 0]); shadow(d); rod(ATS, [-4.7, 0, -0.75], [-4.7, 0, 0.85], 0.07, MATS.shaft); rod(ATS, [-4.7, 0.6, -0.75], [-4.7, 1.35, -0.75], 0.09, MATS.shaft); rbox(ATS, 1.3, 0.75, 0.9, MATS.cast, [-4.7, 1.55, -0.5], null, 0.14); rbox(ATS, 0.5, 0.42, 0.5, M_SOL, [-4.7, 2.1, -0.5], null, 0.08);
  // Gehäuse
  add(ATS, hx(rev([[0.72, -2.5], [0.9, -2.5], [0.9, -2.3], [1.42, -1.95], [1.42, 2.1], [0.6, 2.4], [0.6, 2.7], [0.36, 2.7], [0.36, 2.25], [1.26, 1.95], [1.26, -0.5], [1.26, -0.62], [0.32, -0.62], [0.32, -0.8], [1.26, -0.8], [1.26, -1.85], [0.72, -2.2]], MATS.cast, half)));
  // Turbine
  const tw = B.tw = group(ATS); add(tw, hx(rev([[0, -2.35], [0.3, -2.2], [0.5, -1.9], [0.62, -1.7], [0.62, -1.3], [0.4, -1.2], [0.22, -1.1], [0.22, 0.35], [0, 0.35]], MATS.shaft, { seg: 40 }))); { const n = 24, g = new T.BoxGeometry(0.42, 0.56, 0.045), im = new T.InstancedMesh(g, MATS.wheel, n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * TAU; o.position.set(-1.5, 0.9 * Math.cos(a), 0.9 * Math.sin(a)); o.rotation.set(a, 0, 0); o.rotateY(0.65); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.castShadow = true; tw.add(im); }
  { const n = 18, g = new T.BoxGeometry(0.3, 0.46, 0.04), im = new T.InstancedMesh(g, M.brass, n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = Math.PI + (i + 0.5) / n * Math.PI; o.position.set(-2.0, 0.98 * Math.cos(a + Math.PI / 2), 0.98 * Math.sin(a + Math.PI / 2) ); o.rotation.set(a + Math.PI / 2, 0, 0); o.rotateY(-0.6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } ATS.add(im); }
  // Planetengetriebe
  const sun = gx(gear(0.3, 14, 0.42, MATS.shaft)); const sg = B.sun = group(ATS, [0.05, 0, 0]); sg.add(sun); B.pl = [0, 1, 2].map(i => { const a = i / 3 * TAU + 0.5, g = group(ATS, [0.05, 0.62 * Math.cos(a), 0.62 * Math.sin(a)]); g.add(gx(gear(0.32, 15, 0.4, M.brass))); return g; });
  B.ring = group(ATS); add(B.ring, hx(rev([[0.96, -0.24], [1.16, -0.24], [1.16, 1.5], [1.02, 1.5], [1.02, 0.55], [0.96, 0.3]], MATS.nickel, half)));
  // Kupplung: aussen angetrieben, innen das Triebwerk
  B.drum = group(ATS, [1.15, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const m = mesh(new T.BoxGeometry(0.55, 0.16, 0.14), M.steel, B.drum, [0, 0.96 * Math.cos(a), 0.96 * Math.sin(a)], [a, 0, 0]); shadow(m); }
  B.out = group(ATS); add(B.out, hx(rev([[0, 0.85], [0.52, 0.85], [0.52, 1.45], [0.26, 1.55], [0.26, 2.9], [0.14, 2.98], [0.14, 3.12], [0.26, 3.2], [0.26, 4.4], [0, 4.4]], MATS.shaft, { seg: 40 }))); for (const a of [0.3, 2.4, 4.5]) mesh(new T.BoxGeometry(1.2, 0.03, 0.09), M.red, B.out, [3.8, 0.262 * Math.cos(a), 0.262 * Math.sin(a)], [a, 0, 0]);
  B.paw = [0, 1, 2, 3].map(i => { const h = group(B.out, [1.15, 0, 0]); h.rotation.x = i / 4 * TAU; const p = group(h, [0, 0.56, 0.05]); const m = mesh(rgeo(0.42, 0.42, 0.13, 0.05, 0.02), M.red, p, [0, 0.14, 0], [0, Math.PI / 2 * 0, 0]); shadow(m); return p; });
  const G1 = gx(gear(1.0, 28, 0.5, MATS.shaft)), G2 = gx(gear(0.72, 20, 0.5, M.brass)); B.g1 = group(ATS, [4.0, 0, 0]); B.g1.add(G1); B.g2 = group(ATS, [4.0, 1.74, 0]); B.g2.add(G2); add(B.g2, hx(rev([[0, -1.0], [0.17, -1.0], [0.17, 2.0], [0, 2.0]], MATS.shaft, { seg: 24 })));
  const q = (...p) => new T.CatmullRomCurve3(p.map(a => V(...a))); B.fA = flow(ATS, q([-7.1, 0, 0.1], [-5, 0, 0.1], [-3, 0, 0.1]), { n: 52, size: 0.12, rad: 0.5, v: 5, col: '#3f9dff' });
  B.fT = flow(ATS, [0.6, 1.5, 2.6, 3.6, 4.6, 5.6].map(a => { const c = Math.cos(a), s = Math.sin(a); return q([-2.7, 0.55 * c, 0.55 * s], [-2.1, 0.96 * c, 0.96 * s], [-1.5, 0.98 * Math.cos(a + 0.25), 0.98 * Math.sin(a + 0.25)], [-1.0, 1.05 * Math.cos(a + 0.4), 1.05 * Math.sin(a + 0.4)], [-0.95, 1.75 * Math.cos(a + 0.5), 1.75 * Math.sin(a + 0.5)], [-0.8, 2.6 * Math.cos(a + 0.5), 2.6 * Math.sin(a + 0.5)]); }), { n: 66, size: 0.11, rad: 0.05, v: 4, stops: [[0, '#3f9dff'], [1, '#9fd0ff']] });
  ATS.traverse(shadow); return B;
})();
let ta = 0, da = 0, oua = 0;
function placeStarter(s, dt) {
  const op = s.sav && s.air ? 1 : s.sav ? 1 : 0; AT.vo = AT.vo === undefined || !dt ? op : AT.vo + (op - AT.vo) * (1 - Math.exp(-dt / 0.4)); AT.valve.rotation.z = lerp(Math.PI / 2, 0.06, AT.vo); const blow = s.sav && s.air;
  AT.fA.v = blow ? 0.35 + s.st / 160 : 0; AT.fT.v = blow ? 0.35 + s.st / 160 : 0; const wD = s.st / 100 * 3.2, wO = s.n2 / 63 * 3.2, eng = blow && s.n2 <= 64.5; da += dt * wD; oua = eng ? oua + dt * wD : oua + dt * wO; ta += dt * wD * 3.2;
  AT.tw.rotation.x = -ta; AT.sun.rotation.x = -ta; AT.pl.forEach(p => { p.rotation.x = ta * 0.94; }); AT.drum.rotation.x = da; AT.out.rotation.x = oua; AT.g1.rotation.x = oua; AT.g2.rotation.x = -oua * 1.4 + 0.1; AT.eng = eng;
  AT.pk = AT.pk === undefined || !dt ? (eng ? 1 : 0) : AT.pk + ((eng ? 1 : 0) - AT.pk) * (1 - Math.exp(-dt / 0.25)); AT.paw.forEach(p => { p.position.y = lerp(0.42, 0.64, AT.pk); p.rotation.x = lerp(0.9, 0.12, AT.pk); });
}
