// Freistehende 3D-Bilder: der Flug mit seiner sterilen Zeit, drei Checklisten, drei Studien.
const BENCH = group(scene), BG = {}; for (const k of ['sky', 'card', 'data']) BG[k] = group(BENCH);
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

/* ---------- Der Flug: rot = still, grün = Reden erlaubt ---------- */
const SKX = u => -5.4 + 10.8 * u, SKH = h => 0.1 + h / 35000 * 3.3, SKL = group(BG.sky), SKA = group(BG.sky), FL100 = SKH(10000);
slab(BG.sky, 11.8, 3.2); { const rw = mesh(new T.BoxGeometry(1, 0.012, 0.5), mStd('#3f454d', { roughness: 0.9 }), BG.sky, [SKX(0.13), -0.044, 0]); rw.scale.x = 1.5; const r2 = rw.clone(); r2.position.x = SKX(0.93); BG.sky.add(r2); }
{ const m = mesh(new T.PlaneGeometry(10.8, 2.6), glow('#7fb2ff', 0.2), BG.sky, [0, FL100, 0], FLAT); m.renderOrder = 3; txt('10,000 ft', 0.36, BG.sky, [5.3, FL100 + 0.16, 1.3], [0, 0, 0], 'r', true); }
[['Taxi', 0.05], ['Climb', 0.24], ['Cruise', 0.52], ['Descent', 0.76], ['Landing', 0.9]].forEach(([n, u]) => txt(n, 0.4, BG.sky, [SKX(u), 0, 1.15], FLAT, 'c', true));
let skK = null;
function buildSky() {
  if (skK === S.low) return; skK = S.low; wipe(SKL); let run = [], st = null; const flush = () => { if (run.length > 1) { const cp = new T.CurvePath(); for (let i = 1; i < run.length; i++) if (run[i].distanceTo(run[i - 1]) > 1e-5) cp.add(new T.LineCurve3(run[i - 1], run[i])); const c = st ? RED2 : GRN2, m = mesh(new T.TubeGeometry(cp, run.length * 2, 0.045, 10, false), new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.4, roughness: 0.4 }), SKL); m.raycast = () => {}; curtain(run, c, 0.2, SKL); } };
  for (let i = 0; i <= 500; i++) { const f = R.prof(i / 500, S.low), p = V(SKX(f.u), SKH(f.h), 0); if (st !== null && f.sterile !== st) { run.push(p); flush(); run = []; } st = f.sterile; run.push(p); } flush();
}
SKA.scale.setScalar(0.03); const SKC = { u: 0.05 };
function tickSky(dt) {
  const to = S.pos / 100; SKC.u += (to - SKC.u) * Math.min(1, dt * 3.5); if (Math.abs(to - SKC.u) < 1e-4) SKC.u = to; const f = R.prof(SKC.u, S.low), a = R.prof(SKC.u - 0.006, S.low), b = R.prof(SKC.u + 0.006, S.low), gr = f.h < 1; let p = Math.atan2(SKH(b.h) - SKH(a.h), SKX(b.u) - SKX(a.u)); if (f.ph === 'Final approach') p = 0.03; p = gr ? 0 : clamp(p, -0.14, 0.32);
  SKA.position.set(SKX(f.u) - 0.65 * Math.cos(p), SKH(f.h) - (gr ? 0.1 : 0.06), 0); if (gr) SKA.position.y = -0.045; else SKA.position.y = Math.max(-0.045, SKA.position.y); SKA.rotation.z = p; const dn = f.h < 3500 ? 1 : 0; poseAc(dn, f.ph === 'Final approach' || f.ph === 'Landing roll' ? 4 : f.h < 3500 && f.u < 0.5 ? 2 : 0); dirty = true;
}

/* ---------- Drei Checklisten nebeneinander ---------- */
slab(BG.card, 10.4, 3.2); const CARDS = {};
function board(k, x, draw, frame) { const c = canvasTex(1024, 1400); draw(c.g); c.t.needsUpdate = true; const g = group(BG.card, [x, 0, 0]); mesh(roundBox(2.72, 3.7, 0.12, 0.05), mStd(frame, { roughness: 0.4 }), g, [0, 1.87, 0]); mesh(new T.PlaneGeometry(2.56, 3.5), new T.MeshBasicMaterial({ map: c.t, toneMapped: false }), g, [0, 1.87, 0.075]); g.traverse(o => { o.raycast = () => {}; }); CARDS[k] = g; }
const BADL = ['LOGO LIGHTS', 'AIR CONDITIONING', 'COMPARE COMPASS', 'GALLEY POWER', 'WINDOW HEAT', 'SIGNS', 'FUEL PAGE', 'PAPERS', 'RADIOS', 'CLOCK', 'FLOOD LIGHTS', 'ANTI ICE', 'ALTIMETERS', 'FLAPS', 'HYDRAULIC PAGE', 'SPEEDS', 'TRIM', 'DOORS PAGE'];
board('bad', -3.35, g => { g.fillStyle = '#efece2'; g.fillRect(0, 0, 1024, 1400); g.fillStyle = '#8b8a84'; g.font = `600 34px ${FONT}`; g.textBaseline = 'middle'; g.fillText('BEFORE TAKEOFF', 60, 60); BADL.forEach((n, i) => { const y = 130 + i * 69; g.fillStyle = '#8b8a84'; g.font = `500 34px ${FONT}`; g.textAlign = 'left'; g.fillText(n, 60, y); g.textAlign = 'right'; g.fillText('CHECK/SET', 960, y); g.textAlign = 'left'; }); }, '#9c998f');
const GOOD = [['Flaps', '1'], ['Pitch trim', 'Green band'], ['Speed brake', 'Retracted'], null, ['Cleared altitude', '__ ft'], ['Take-off speeds', '__ __ __'], ['Transponder', 'Auto']];
board('good', 0, g => { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 1024, 1400); g.fillStyle = '#16325c'; g.fillRect(0, 0, 1024, 180); g.fillStyle = '#fff'; g.font = `800 82px ${FONT}`; g.textBaseline = 'middle'; g.fillText('Before take-off', 56, 94); let y = 290; GOOD.forEach(q => { if (!q) { g.fillStyle = '#16325c'; g.fillRect(56, y - 58, 912, 5); y += 24; return; } g.textAlign = 'left'; g.fillStyle = '#10151c'; g.font = `700 64px ${FONT}`; g.fillText(q[0], 56, y); g.textAlign = 'right'; g.fillStyle = '#16325c'; g.font = `800 58px ${FONT}`; g.fillText(q[1], 968, y); g.textAlign = 'left'; y += 150; }); g.fillStyle = '#16325c'; g.font = `700 50px ${FONT}`; g.textAlign = 'center'; g.fillText('Before take-off checklist complete', 512, 1330); }, '#16325c');
board('ecl', 3.35, g => { g.fillStyle = '#04070c'; g.fillRect(0, 0, 1024, 1400); g.textBaseline = 'middle'; g.fillStyle = '#f1f3f5'; g.font = `700 66px ${MONO}`; g.fillText('BEFORE TAKEOFF', 60, 94); [['✓', 'PITCH TRIM', 'GREEN BAND', DGRN], ['✓', 'SPD BRK', 'RETRACTED', DGRN], ['□', 'FLAPS', 'SET 1', DCYN], ['□', 'ALTITUDE', '5000 FT', DCYN], ['✓', 'T.O SPEEDS', 'CHECKED', DGRN], ['✓', 'XPDR', 'AUTO', DGRN]].forEach(([m, a, b, c], i) => { const y = 270 + i * 140; g.textAlign = 'left'; g.fillStyle = c; g.font = `600 54px ${MONO}`; g.fillText(m, 60, y); g.fillText(a, 140, y); g.textAlign = 'right'; g.fillText(b, 970, y); }); g.textAlign = 'left'; g.strokeStyle = DAMB; g.lineWidth = 6; g.strokeRect(40, 1130, 944, 180); g.fillStyle = DAMB; g.font = `700 54px ${MONO}`; g.fillText('2 ITEMS STILL OPEN', 80, 1220); }, '#20262e');
function tickCard(dt) { const e = Math.min(1, dt * 5); for (const k in CARDS) { const on = S.card === k, g = CARDS[k], z = on ? 0.95 : -0.55, s = on ? 1.06 : 0.92; if (Math.abs(g.position.z - z) > 1e-3) { g.position.z += (z - g.position.z) * e; g.scale.setScalar(g.scale.x + (s - g.scale.x) * e); dirty = true; } } }

/* ---------- Studien ---------- */
const DG = {}; for (const k of ['dev', 'res', 'asrs']) DG[k] = group(BG.data); slab(BG.data, 10.4, 3);
const DTX = [];
function column(parent, x, w, c, h) { const m = mesh(roundBox(w, 1, w, 0.05).translate(0, 0.5, 0), mStd(c, { roughness: 0.32, metalness: 0.05 }), parent, [x, 0, -0.2]); m.scale.y = 0.001; m.userData.to = h; m.raycast = () => {}; return m; }
function foot(parent, x, n, z) { const w = n.split(' '), L = []; let l = ''; for (const q of w) { if ((l + ' ' + q).length > 11 && l) { L.push(l); l = q; } else l = l ? l + ' ' + q : q; } L.push(l); L.forEach((s, i) => txt(s, 0.3, parent, [x, 0, z + i * 0.31], FLAT, 'c', true)); }
const DVX = i => -4.1 + i * 1.64, DVH = 0.068;
// je Scheibe eine Abweichung; grün: bemerkt und verbessert (nur wo die Studie es einzeln nennt)
{ const geo = new T.CylinderGeometry(0.5, 0.5, DVH * 0.84, 36), N = R.DEV.reduce((a, d) => a + d[1], 0), im = new T.InstancedMesh(geo, mStd('#ffffff', { roughness: 0.35 }), N), m = new T.Matrix4(), c = new T.Color(); let q = 0; R.DEV.forEach(([n, k, ca], i) => { for (let j = 0; j < k; j++, q++) { m.makeTranslation(DVX(i), DVH * (j + 0.5), -0.2); im.setMatrixAt(q, m); im.setColorAt(q, c.copy(lin(ca !== null && j < ca ? GRN2 : BLU2))); } foot(DG.dev, DVX(i), n, 0.62); }); im.raycast = () => {}; DG.dev.add(im); }
const RSX = i => -3.8 + i * 1.9, ASX = i => -4.1 + i * 1.64, DCOL = { res: [], asrs: [] };
R.RESU.forEach(([n, v, g], i) => { DCOL.res.push(column(DG.res, RSX(i), 0.95, ['#8fa1b8', BLU2, GRN2][g], v * 3.4)); foot(DG.res, RSX(i), n, 0.62); });
R.ASRS.forEach(([n, v], i) => { DCOL.asrs.push(column(DG.asrs, ASX(i), 0.9, i === 3 ? '#8fa1b8' : AMB2, v / 48 * 3.2)); foot(DG.asrs, ASX(i), n, 0.62); });
function tickData(dt) { (DCOL[S.d] || []).forEach(m => { const d = m.userData.to - m.scale.y; if (Math.abs(d) > 1e-3) { m.scale.y += d * Math.min(1, dt * 4); dirty = true; } }); }
const placeData = () => { for (const k in DG) DG[k].visible = S.d === k; };
function tickBench(dt) { if (inSky()) tickSky(dt); if (S.mode === 'card') tickCard(dt); if (S.mode === 'data') tickData(dt); }
