// Freistehende 3D-Bilder: Flugprofil mit Anfälligkeit und Blickmarken, Flug 214 als Tempowand, Studien.
const BENCH = group(scene), BG = {}; for (const k of ['sky', 'sfo', 'data']) BG[k] = group(BENCH);
const TX = [];
// Schrift als Fläche im Raum, Farbe folgt Hell und Dunkel
function txt(s, h, parent, pos, rot, al, strong) {
  const g0 = canvasTex(8, 8), w8 = strong ? 800 : 600; g0.g.font = `${w8} 64px ${FONT}`; const w = Math.ceil(g0.g.measureText(s).width) + 12; g0.c.width = w; g0.c.height = 84; const m = new T.MeshBasicMaterial({ map: g0.t, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const o = mesh(new T.PlaneGeometry(h * w / 84, h).translate(al === 'l' ? h * w / 168 : al === 'r' ? -h * w / 168 : 0, 0, 0), m, parent, pos, rot); o.draw = () => { const g = g0.g; g.clearRect(0, 0, w, 84); g.font = `${w8} 64px ${FONT}`; g.fillStyle = strong ? TH.ink : TH.muted; g.textBaseline = 'middle'; g.fillText(s, 6, 44); g0.t.needsUpdate = true; }; TX.push(o); o.draw(); return o;
}
const FLAT = [-Math.PI / 2, 0, 0], FLOORM = mStd('#dfe7f1', { roughness: 0.75 });
themeHooks.push(d => { FLOORM.color.copy(lin(d ? '#1a2740' : '#dfe7f1')); TX.forEach(o => o.draw()); });
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
const slab = (g, w, d) => mesh(roundBox(w, 0.12, d, 0.05), FLOORM, g, [0, -0.11, 0]);
function curtain(pts, c, a, parent) { const p = []; for (let i = 1; i < pts.length; i++) { const u = pts[i - 1], v = pts[i]; p.push(u.x, 0, u.z, v.x, 0, v.z, v.x, v.y, v.z, u.x, 0, u.z, v.x, v.y, v.z, u.x, u.y, u.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Mesh(g, glow(c, a)); m.renderOrder = 2; m.raycast = () => {}; parent.add(m); return m; }
const wipe = g => { for (let i = g.children.length - 1; i >= 0; i--) { const o = g.children[i]; g.remove(o); if (o.geometry) o.geometry.dispose(); } };

/* ---------- Der Flug: grün, gelb, rot = Anfälligkeit; weisse Marken = Blicke auf den Flugweg ---------- */
const LVC = [GRN2, AMB2, RED2], SKX = u => -5.4 + 10.8 * u / 100, SKH = h => 0.1 + 3.3 * Math.pow(h / 35000, 0.62), SKA = group(BG.sky), SPT = 3;
slab(BG.sky, 11.8, 3.2); for (const u of [10.5, 96]) { const rw = mesh(new T.BoxGeometry(1.5, 0.012, 0.5), mStd('#3f454d', { roughness: 0.9 }), BG.sky, [SKX(u), -0.044, 0]); rw.raycast = () => {}; }
[['Taxi', 4.5], ['Climb', 27], ['Cruise', 49], ['Descent', 69], ['Landing', 92]].forEach(([n, u]) => txt(n, 0.4, BG.sky, [SKX(u), 0, 1.15], FLAT, 'c', true));
(function () {
  let run = [], lv = null; const solid = c => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.4, roughness: 0.4 });
  const flush = () => { if (run.length < 2) return; const cp = new T.CurvePath(); for (let i = 1; i < run.length; i++) if (run[i].distanceTo(run[i - 1]) > 1e-5) cp.add(new T.LineCurve3(run[i - 1], run[i])); const m = mesh(new T.TubeGeometry(cp, run.length * 2, 0.045, 10, false), solid(LVC[lv]), BG.sky); m.raycast = () => {}; curtain(run, LVC[lv], 0.2, BG.sky); };
  for (let i = 0; i <= 500; i++) { const f = R.prof(i / 5), p = V(SKX(f.u), SKH(f.h), 0); if (lv !== null && f.lv !== lv) { run.push(p); flush(); run = []; } lv = f.lv; run.push(p); } flush();
  const L = []; for (let u = 0.6; u < 100; u += R.GAP[R.prof(u).lv]) L.push(u); const im = new T.InstancedMesh(new T.CylinderGeometry(0.011, 0.011, 0.22, 8).translate(0, 0.16, 0), mStd('#ffffff', { roughness: 0.4, emissive: '#ffffff', emissiveIntensity: 0.25 }), L.length), m = new T.Matrix4(); L.forEach((u, i) => { m.makeTranslation(SKX(u), SKH(R.prof(u).h), 0); im.setMatrixAt(i, m); }); im.raycast = () => {}; BG.sky.add(im); themeHooks.push(d => { im.material.color.copy(lin(d ? '#ffffff' : '#20334d')); im.material.emissive.copy(im.material.color); });
})();
SKA.scale.setScalar(0.046); const SKC = { u: 48 };
// Punkt auf der Linie und Stiel: das Flugzeug schwebt über den Marken, am Boden steht es davor
const SKD = mesh(new T.SphereGeometry(0.11, 24, 16), mStd('#1f5fd0', { roughness: 0.35, emissive: '#1f5fd0', emissiveIntensity: 0.5 }), BG.sky), SKS = mesh(new T.CylinderGeometry(0.014, 0.014, 1, 10).translate(0, 0.5, 0), SKD.material, BG.sky); SKD.raycast = SKS.raycast = () => {};
function tickSky(dt) {
  SKC.u += (S.pos - SKC.u) * Math.min(1, dt * 3.5); if (Math.abs(S.pos - SKC.u) < 1e-2) SKC.u = S.pos; const f = R.prof(SKC.u), a = R.prof(SKC.u - 0.5), b = R.prof(SKC.u + 0.5), gr = f.h < 1; let p = gr ? 0 : clamp(Math.atan2(SKH(b.h) - SKH(a.h), SKX(b.u) - SKX(a.u)), -0.14, 0.3); if (f.n === 'Approach and landing') p = 0.03;
  const q = smooth(f.h, 0, 900); SKA.position.set(SKX(f.u), lerp(-0.045, SKH(f.h) + 0.34, q), 0.55 * (1 - q)); SKD.position.set(SKX(f.u), SKH(f.h), 0.02); SKS.visible = !gr; SKS.position.copy(SKD.position); SKS.scale.y = Math.max(0.01, SKA.position.y + 0.06 - SKH(f.h)); SKA.rotation.z = p; poseAc(f.h < 3500 ? 1 : 0, f.n === 'Approach and landing' ? 4 : f.h < 3500 && f.u > 9 && f.u < 50 ? 2 : 0); dirty = true;
}
/* ---------- Flug 214: je Sekunde eine Säule, Höhe = Tempo; Glasplatte = Zieltempo ---------- */
const SFX = t => -4.9 + 9.8 * t / R.SFE, SFH = kt => (kt - 95) * 0.058, SFN = 56, SFB = []; slab(BG.sfo, 11.2, 3);
for (let i = 0; i < SFN; i++) { const q = R.sfo(i / (SFN - 1) * R.SFE), c = q.kt >= R.SFT ? GRN2 : q.kt >= 132 ? AMB2 : RED2, m = mesh(roundBox(0.135, 1, 0.5, 0.02).translate(0, 0.5, 0), mStd(c, { roughness: 0.35, emissive: c, emissiveIntensity: 0.12 }), BG.sfo, [SFX(q.t), -0.04, 0]); m.userData = { to: SFH(q.kt), t: q.t }; m.scale.y = 0.001; m.raycast = () => {}; SFB.push(m); }
{ const m = mesh(new T.PlaneGeometry(10.2, 1.5), glow('#7fb2ff', 0.28), BG.sfo, [0, SFH(R.SFT) - 0.04, 0], FLAT); m.renderOrder = 3; m.raycast = () => {}; [['1,000 ft', 0], ['500 ft', 19.9], ['200 ft', 37.3], ['Impact', 55.4]].forEach(([n, t]) => txt(n, 0.3, BG.sfo, [SFX(t), 0, 0.7], FLAT, 'c', true)); txt('Seconds with nobody saying “speed”', 0.26, BG.sfo, [(SFX(R.SFL) + SFX(47.9)) / 2, 0, 1.24], FLAT, 'c', true); const w = SFX(47.9) - SFX(R.SFL), b = mesh(new T.BoxGeometry(w, 0.03, 0.05), glow(RED2, 1), BG.sfo, [SFX(R.SFL) + w / 2, -0.03, 1.02]); b.raycast = () => {}; }
// die vier Lampen neben der Piste
const PAP = [0, 1, 2, 3].map(i => { const g = group(BG.sfo, [3.55 + i * 0.36, 1.85, -0.3]); mesh(roundBox(0.32, 0.36, 0.2, 0.04), M.dark, g, [0, 0, -0.08]); const m = mesh(new T.CircleGeometry(0.115, 28), new T.MeshBasicMaterial({ toneMapped: false }), g, [0, 0, 0.035]); g.traverse(o => { o.raycast = () => {}; }); return m; });
mesh(new T.CylinderGeometry(0.025, 0.025, 1.85, 12), M.steel, BG.sfo, [4.09, 0.87, -0.4]).raycast = () => {};
function tickSfo(dt) {
  if (PL.run) PL.t = Math.min(R.SFE, PL.t + dt); const t = PL.t, q = R.sfo(t); SFB.forEach(m => { const to = t >= m.userData.t - 0.01 ? m.userData.to : 0.001; m.scale.y += (to - m.scale.y) * Math.min(1, dt * 9); }); PAP.forEach((m, i) => m.material.color.copy(lin(i < q.papi ? '#ffffff' : '#ff2a2a')));
  PL.c = t < R.SFE && q.said && t - q.said[0] < 2.6 ? ['Training captain', q.said[1], 'blue'] : t < R.SFL ? ['Before 500 ft', `${Math.round(q.kt)} knots and falling, target 137`, 'green'] : t < 47.9 ? [`${Math.round(R.SFT - q.kt)} knots too slow`, t < 38.7 ? 'Nobody says “speed”' : 'Low, and still nobody says “speed”', 'red'] : t >= R.SFE ? ['27.7 seconds', 'from below target to the word “speed”', 'red'] : ['Too late', t >= 51.5 ? 'Stick shaker, 104 knots' : 'Thrust levers go forward', 'red'];
  const key = PL.c.join() + PL.run; if (key !== PL.key) { PL.key = key; xDraw(); } const r = $('#plSl'); if (r && document.activeElement !== r) r.value = t; dirty = true;
}
/* ---------- Studien ---------- */
const DG = {}; for (const k of ['dev', 'mis', 'when']) DG[k] = group(BG.data); slab(BG.data, 9.4, 3.6);
function column(parent, x, w, c, h) { const m = mesh(roundBox(w, 1, w, 0.05).translate(0, 0.5, 0), mStd(c, { roughness: 0.32, metalness: 0.05 }), parent, [x, 0, -0.2]); m.scale.y = 0.001; m.userData.to = h; m.raycast = () => {}; return m; }
function foot(parent, x, n, z) { const w = n.split(' '), L = []; let l = ''; for (const q of w) { if ((l + ' ' + q).length > 11 && l) { L.push(l); l = q; } else l = l ? l + ' ' + q : q; } L.push(l); L.forEach((s, i) => txt(s, 0.3, parent, [x, 0, z + i * 0.31], FLAT, 'c', true)); }
const DVX = i => -3 + i * 3, CB = 0.2, CN = 6, dvH = n => Math.ceil(n / (CN * CN)) * CB;
// je Würfel eine Abweichung; grün: bemerkt und verbessert
{ const geo = roundBox(CB * 0.88, CB * 0.88, CB * 0.88, 0.02), N = R.DEV.reduce((a, d) => a + d[1], 0), im = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.4 }), N), m = new T.Matrix4(), c = new T.Color(); let q = 0; R.DEV.forEach(([n, k, ca], i) => { for (let j = 0; j < k; j++, q++) { const a = j % CN, b = Math.floor(j / CN) % CN, y = Math.floor(j / CN / CN); m.makeTranslation(DVX(i) + (a - (CN - 1) / 2) * CB, CB * (y + 0.5) - 0.04, (b - (CN - 1) / 2) * CB - 0.3); im.setMatrixAt(q, m); im.setColorAt(q, c.copy(lin(j >= k - ca ? GRN2 : AMB2))); } foot(DG.dev, DVX(i), n, 0.75); }); im.raycast = () => {}; DG.dev.add(im); }
const DCOL = { mis: [], when: [] };
for (const [k, L, mx] of [['mis', R.MIS, 211], ['when', R.WHEN, 100]]) L.forEach(([n, v], i) => { DCOL[k].push(column(DG[k], DVX(i), 1.2, k === 'mis' ? AMB2 : BLU2, v / mx * 3)); foot(DG[k], DVX(i), n, 0.75); });
function tickData(dt) { (DCOL[S.d] || []).forEach(m => { const d = m.userData.to - m.scale.y; if (Math.abs(d) > 1e-3) { m.scale.y += d * Math.min(1, dt * 4); dirty = true; } }); }
const placeData = () => { for (const k in DG) DG[k].visible = S.d === k; for (const k in DCOL) DCOL[k].forEach(q => { q.scale.y = 0.001; }); };
function tickBench(dt) { if (inSky()) tickSky(dt); if (S.mode === 'sfo') tickSfo(dt); if (S.mode === 'data') tickData(dt); }
