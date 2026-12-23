// Freistehende 3D-Bilder: Lernkurve, Vergessenskurve, Wiederholplan, was zuerst verblasst, Antrieb und Schwierigkeit.
const BENCH = group(scene), BG = {}; for (const k of ['curve', 'forget', 'plan', 'fade', 'drive']) BG[k] = group(BENCH);
const TX = [];
// Schrift als Fläche im Raum, Farbe folgt Hell und Dunkel
function txt(s, h, parent, pos, rot, al, strong) {
  const g0 = canvasTex(8, 8), px = 64, w8 = strong ? 800 : 600; g0.g.font = `${w8} ${px}px ${FONT}`; const w = Math.ceil(g0.g.measureText(s).width) + 12; g0.c.width = w; g0.c.height = 84; const m = new T.MeshBasicMaterial({ map: g0.t, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const o = mesh(new T.PlaneGeometry(h * w / 84, h).translate(al === 'l' ? h * w / 168 : al === 'r' ? -h * w / 168 : 0, 0, 0), m, parent, pos, rot); o.draw = () => { const g = g0.g; g.clearRect(0, 0, w, 84); g.font = `${w8} ${px}px ${FONT}`; g.fillStyle = strong ? TH.ink : TH.muted; g.textBaseline = 'middle'; g.fillText(s, 6, 44); g0.t.needsUpdate = true; }; TX.push(o); o.draw(); return o;
}
const FLOORM = mStd('#dfe7f1', { roughness: 0.75 }), GRIDM = new T.MeshBasicMaterial({ color: lin('#9fb0c6'), transparent: true, opacity: 0.6 });
themeHooks.push(d => { FLOORM.color.copy(lin(d ? '#1a2740' : '#dfe7f1')); GRIDM.color.copy(lin(d ? '#3d5175' : '#9fb0c6')); TX.forEach(o => o.draw()); });
const slab = (g, w, d, x, z) => mesh(roundBox(w, 0.12, d, 0.05), FLOORM, g, [x || 0, -0.11, z || 0]);
function roundBox(w, h, d, r) {
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001); const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2); s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelThickness: r, bevelSize: r * 0.6, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(d - 2 * r) / 2); g.computeVertexNormals(); return g;
}
// Säule mit runden Kanten, Höhe änderbar
function column(parent, x, z, w, c, o) { const m = mesh(roundBox(w, 1, w, 0.05).translate(0, 0.5, 0), mStd(c, Object.assign({ roughness: 0.32, metalness: 0.05 }, o)), parent, [x, 0, z]); m.set = h => { m.scale.y = Math.max(0.001, h); m.userData.h = h; }; m.set(0.01); m.raycast = () => {}; return m; }
const tubeOf = (pts, r, c, parent, o) => { const m = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.05), Math.max(40, pts.length * 2), r, 8, false), new T.MeshStandardMaterial(Object.assign({ color: lin(c), roughness: 0.4, emissive: lin(c), emissiveIntensity: 0.3 }, o)), parent); m.raycast = () => {}; return m; };
// senkrechter Vorhang unter einer Linie
function curtain(pts, c, a, parent) { const p = []; for (let i = 1; i < pts.length; i++) { const u = pts[i - 1], v = pts[i]; p.push(u.x, 0, u.z, v.x, 0, v.z, v.x, v.y, v.z, u.x, 0, u.z, v.x, v.y, v.z, u.x, u.y, u.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const m = new T.Mesh(g, glow(c, a)); m.renderOrder = 2; m.raycast = () => {}; parent.add(m); return m; }
const wipe = g => { for (let i = g.children.length - 1; i >= 0; i--) { const o = g.children[i]; g.remove(o); if (o.geometry) o.geometry.dispose(); } };
const line3 = (g, a, b, r) => { const d = b.clone().sub(a), m = mesh(new T.CylinderGeometry(r || 0.008, r || 0.008, d.length(), 6), GRIDM, g, a.clone().add(b).multiplyScalar(0.5).toArray()); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return m; };

/* ---------- Lernkurve: eigene Zeiten und das Potenzgesetz ---------- */
const CVX = i => -4 + i * 0.72, CVN = 12, CVC = group(BG.curve), CVB = [];
slab(BG.curve, 9.6, 2.4); for (let i = 0; i < 8; i++) { CVB.push(column(BG.curve, CVX(i), 0, 0.46, BLU2)); } for (let i = 0; i < CVN; i++) txt(String(i + 1), 0.26, BG.curve, [CVX(i), 0.02, 0.75], [-Math.PI / 2, 0, 0], 'c', true); txt('Try', 0.24, BG.curve, [CVX(CVN - 1) + 0.1, 0.02, 1.05], [-Math.PI / 2, 0, 0], 'r');
let CVD = { L: R.EXAMPLE, own: false, f: null, k: 1 };
function placeCurve(L) { const own = !!(L && L.length > 2); L = own ? L : R.EXAMPLE; const f = R.powerFit(L), k = 3.1 / Math.max(...L, f.a); CVD = { L, own, f, k }; CVB.forEach((b, i) => { b.visible = i < L.length; b.to = (L[i] || 0) * k; }); wipe(CVC); const pts = []; for (let n = 1; n <= CVN + 0.01; n += 0.25) pts.push(V(CVX(n - 1), f.a * Math.pow(n, -f.b) * k + 0.03, 0.34)); tubeOf(pts, 0.035, AMB2, CVC); }

/* ---------- Vergessenskurve: Ebbinghaus 1885 und Dros 2015 ---------- */
const FGX = i => -3.75 + i * 1.25, FGH = 5.2; slab(BG.forget, 9.6, 3); const FGB = [];
R.SAVE.forEach(([n, m, a, b], i) => { FGB.push([column(BG.forget, FGX(i) - 0.24, 0, 0.4, BLU2), a], [column(BG.forget, FGX(i) + 0.24, 0, 0.4, AMB2), b]); txt(n, 0.27, BG.forget, [FGX(i), 0.02, 0.62], [-Math.PI / 2, 0, 0], 'c', true); });
{ const pts = []; for (let q = 0; q <= 60; q++) { const i = q / 10, a = Math.floor(Math.min(5.999, i)), u = i - a, m = Math.exp(lerp(Math.log(R.SAVE[a][1]), Math.log(R.SAVE[a + 1][1]), u)); pts.push(V(FGX(i), R.ebb(m) * FGH, -0.42)); } tubeOf(pts, 0.035, RED2, BG.forget); }

/* ---------- Wiederholplan: drei Schüler, ein Prüfungstag ---------- */
const PLX = d => -4.4 + d / R.DAYS * 8.8, PLH = 3.1, PLZ = { spread: -1.3, cram: 0, once: 1.3 }, PLC = { spread: GRN2, cram: AMB2, once: RED2 }, PLN = { spread: 'Spread out', cram: 'Crammed', once: 'Once only' };
slab(BG.plan, 9.6, 4.4); for (const d of [0, 10, 20, 30, 40, 50, 60, 70]) { txt(d ? 'Day ' + d : 'Start', 0.24, BG.plan, [PLX(d), 0.02, 2.0], [-Math.PI / 2, 0, 0], 'c', true); line3(BG.plan, V(PLX(d), 0.0, -1.9), V(PLX(d), 0.0, 1.75), 0.006); }
for (const k in PLZ) { const L = [], P1 = R.PLANS[k]; for (let q = 0; q <= 420; q++) { const d = q / 420 * R.DAYS; if (d) L.push(V(PLX(d), R.memory(P1, d - 1e-6 + (P1.includes(d) ? 0 : 1e-6)) * PLH, PLZ[k])); else L.push(V(PLX(0), PLH, PLZ[k])); }
  const M2 = []; for (const p of L) M2.push(p); for (const d of P1) if (d > 0.5) { const i = M2.findIndex(p => p.x >= PLX(d) - 1e-6); M2.splice(i, 0, V(PLX(d) - 0.006, R.memory(P1, d - 1e-3) * PLH, PLZ[k]), V(PLX(d), PLH, PLZ[k])); }
  curtain(M2, PLC[k], 0.2, BG.plan); { const m = tubeOf(M2, 0.032, PLC[k], BG.plan); m.geometry.dispose(); const cp = new T.CurvePath(); for (let i = 1; i < M2.length; i++) if (M2[i].distanceTo(M2[i - 1]) > 1e-4) cp.add(new T.LineCurve3(M2[i - 1], M2[i])); m.geometry = new T.TubeGeometry(cp, 900, 0.032, 6, false); }
  P1.forEach((d, i) => mesh(new T.SphereGeometry(0.1, 20, 14), mStd(PLC[k], { roughness: 0.3 }), BG.plan, [PLX(d) + (k === 'cram' ? i * 0.0 : 0), PLH + 0.16 + (k === 'cram' ? i * 0.2 : 0), PLZ[k]])); }
const GATE = group(BG.plan), GATEP = mesh(new T.PlaneGeometry(3.9, PLH + 0.55).rotateY(Math.PI / 2).translate(0, (PLH + 0.55) / 2, 0), glow('#8fb4ff', 0.22), GATE); GATEP.renderOrder = 4;
{ const f = V(0, PLH + 0.55, -1.95), g = V(0, PLH + 0.55, 1.95); line3(GATE, V(0, 0, -1.95), f, 0.022); line3(GATE, V(0, 0, 1.95), g, 0.022); line3(GATE, f, g, 0.022); }
const GDOT = {}; for (const k in PLZ) { const m = mesh(new T.SphereGeometry(0.11, 24, 16), mStd('#ffffff', { roughness: 0.25, emissive: '#ffffff', emissiveIntensity: 0.35 }), GATE); m.position.z = PLZ[k]; GDOT[k] = m; }
function placePlan() { GATE.position.x = PLX(S.day); for (const k in GDOT) GDOT[k].position.y = R.memory(R.PLANS[k], S.day) * PLH; }

/* ---------- Was zuerst verblasst: 16 Piloten der Boeing 747 (Casner 2014) ---------- */
const FDX = i => -3.7 + i * 1.48, FDB = []; slab(BG.fade, 9.8, 3);
// je Säule 16 Scheiben: rot = Pilot mit Fehler
const FDG = new T.InstancedMesh(roundBox(0.8, 0.17, 0.8, 0.04), mStd('#ffffff', { roughness: 0.35 }), 96); FDG.raycast = () => {}; BG.fade.add(FDG);
{ const m = new T.Matrix4(), c = new T.Color(); R.FADE.forEach(([n, p, t], i) => { const b = Math.round(p / 100 * 16); for (let j = 0; j < 16; j++) { m.makeTranslation(FDX(i), 0.1 + j * 0.205, 0); FDG.setMatrixAt(i * 16 + j, m); FDG.setColorAt(i * 16 + j, c.copy(lin(j < b ? RED2 : '#b9c7d8'))); } const w = n.split(' '), h = Math.ceil(w.length / 2); txt(w.slice(0, h).join(' '), 0.2, BG.fade, [FDX(i), 0.02, 0.72], [-Math.PI / 2, 0, 0], 'c', true); txt(w.slice(h).join(' '), 0.2, BG.fade, [FDX(i), 0.02, 0.98], [-Math.PI / 2, 0, 0], 'c', true); }); }

/* ---------- Antrieb und Schwierigkeit: Fläche der Leistung ---------- */
const DRX = m => -3 + 6 * m, DRZ = h => 1.8 - 3.6 * h, DRH = 2.7, drP = (m, h) => V(DRX(m), R.perf(m, h) * DRH, DRZ(h)); slab(BG.drive, 7, 4.6);
{ const nx = 72, nz = 40, p = [], c = [], ix = [], a = lin(RED2), b = lin('#ffc93c'), g = lin(GRN2), q = new T.Color(); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const v = drP(i / nx, j / nz), y = v.y / DRH; p.push(v.x, v.y + 0.02, v.z); if (y < 0.5) q.copy(a).lerp(b, y * 2); else q.copy(b).lerp(g, y * 2 - 1); c.push(q.r, q.g, q.b); if (i < nx && j < nz) { const k = j * (nx + 1) + i; ix.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('color', new T.Float32BufferAttribute(c, 3)); G.setIndex(ix); G.computeVertexNormals(); const m = mesh(G, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, side: T.DoubleSide, transparent: true, opacity: 0.93 }), BG.drive); m.raycast = () => {};
  const rid = []; for (let j = 0; j <= 30; j++) rid.push(drP(R.best(j / 30), j / 30).add(V(0, 0.05, 0))); tubeOf(rid, 0.03, '#ffffff', BG.drive); for (const h of [0, 0.25, 0.5, 0.75, 1]) { const L = []; for (let i = 0; i <= 40; i++) L.push(drP(i / 40, h).add(V(0, 0.03, 0))); mesh(new T.TubeGeometry(new T.CatmullRomCurve3(L), 80, 0.009, 5, false), GRIDM, BG.drive); }
  txt('Low drive', 0.24, BG.drive, [-3, 0.02, 2.08], [-Math.PI / 2, 0, 0], 'l', true); txt('Very high drive', 0.24, BG.drive, [3, 0.02, 2.08], [-Math.PI / 2, 0, 0], 'r', true); txt('Easy task', 0.24, BG.drive, [3.28, 0.02, 1.8], [-Math.PI / 2, 0, Math.PI / 2], 'l', true); txt('Hard task', 0.24, BG.drive, [3.28, 0.02, -1.8], [-Math.PI / 2, 0, Math.PI / 2], 'r', true); }
const DBALL = mesh(new T.SphereGeometry(0.15, 28, 20), mStd('#2f6bff', { roughness: 0.25, emissive: '#2f6bff', emissiveIntensity: 0.35 }), BG.drive), DSTICK = mesh(new T.CylinderGeometry(0.012, 0.012, 1, 8).translate(0, 0.5, 0), glow('#2f6bff', 0.8, { depthTest: false }), BG.drive); DSTICK.renderOrder = 8;
const DRV = { m: 0.5, h: 0.5 };
function tickBench(dt) {
  const e = Math.min(1, dt * 4), grow = b => { if (Math.abs((b.to || 0) - b.userData.h) > 1e-3) { b.set(b.userData.h + ((b.to || 0) - b.userData.h) * e); dirty = true; } };
  if (S.mode === 'curve') CVB.forEach(grow); if (S.mode === 'forget') FGB.forEach(([b, v]) => { b.to = v * FGH; grow(b); });
  if (S.mode === 'drive') { DRV.m += (S.drive / 100 - DRV.m) * e; DRV.h += (S.hard - DRV.h) * e; const p = drP(DRV.m, DRV.h); DBALL.position.copy(p).add(V(0, 0.16, 0)); DSTICK.position.set(p.x, 0, p.z); DSTICK.scale.y = Math.max(0.01, p.y); }
}
