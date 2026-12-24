// Ausrüstung: AED, Sauerstoff, Notfallkoffer, Bordtelefon, Trage, Schutzmaske, dazu Liege, Treppe, Rettungswagen und Vorfeld.
const GMAT = { green: mStd('#159a55', { roughness: 0.45 }), dark: mStd('#23272d', { roughness: 0.5 }), white: mStd('#eef1f4', { roughness: 0.5 }), red: mStd('#d3283c', { roughness: 0.45 }), steel: mStd('#b9c0c7', { metalness: 0.75, roughness: 0.3 }), org: mStd('#e8590c', { roughness: 0.5 }), yel: mStd('#f2c230', { roughness: 0.55 }) };
const rb = (w, h, d, r, m, par, p, ro) => { const q = mesh(roundBox(w, h, d, r), m, par, p, ro); q.castShadow = q.receiveShadow = true; return q; };
const wireG = (pts, r, n) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), n || 24, r, 8);
// Kabel, das zwischen zwei Punkten neu gelegt wird
function cable(r, m, par) { const q = new T.Mesh(new T.BufferGeometry(), m); q.frustumCulled = false; par.add(q); let k = ''; q.set = (...pts) => { const n = pts.map(p => p.toArray().map(v => v.toFixed(3))).join(); if (n === k) return; k = n; q.geometry.dispose(); q.geometry = wireG(pts, r, 22); }; return q; }

/* ---------- AED mit Bildschirm und zwei Elektroden ---------- */
const AEDTX = canvasTex(256, 128);
function mkAed(par) {
  const g = group(par), b = group(g); rb(0.3, 0.09, 0.24, 0.03, GMAT.green, b, [0, 0.045, 0]); rb(0.26, 0.012, 0.2, 0.005, GMAT.dark, b, [0, 0.094, 0]);
  const sc = mesh(new T.PlaneGeometry(0.17, 0.085), new T.MeshBasicMaterial({ map: AEDTX.t }), b, [-0.03, 0.102, 0], [-Math.PI / 2, 0, 0]); sc.rotation.z = Math.PI / 2 * 0; const bt = mesh(new T.CylinderGeometry(0.022, 0.022, 0.014, 24), mStd('#ff8a1f', { emissive: '#ff7a10', emissiveIntensity: 0.4 }), b, [0.095, 0.105, 0.03]);
  mesh(new T.TorusGeometry(0.07, 0.012, 8, 24, Math.PI), GMAT.dark, b, [0, 0.05, -0.12], [Math.PI / 2 * 0, 0, 0]);
  const pads = [0, 1].map(() => { const p = rb(0.1, 0.006, 0.075, 0.003, GMAT.white, par); return p; }), wires = [cable(0.0035, GMAT.dark, par), cable(0.0035, GMAT.dark, par)];
  return { g, b, bt, pads, wires, show(on, padsOn) { g.visible = on; pads.forEach(p => { p.visible = on && padsOn; }); wires.forEach(w => { w.visible = on && padsOn; }); } };
}
/* ---------- Sauerstoff, Koffer, Telefon, Masken ---------- */
function mkOxy(par) { const g = group(par); const c = mesh(new T.CapsuleGeometry(0.055, 0.32, 8, 24), mStd('#2f8f5b', { roughness: 0.35, metalness: 0.2 }), g, [0, 0.22, 0]); c.castShadow = true; mesh(new T.CylinderGeometry(0.02, 0.02, 0.06, 16), GMAT.steel, g, [0, 0.45, 0]); mesh(new T.CylinderGeometry(0.03, 0.03, 0.02, 20), GMAT.white, g, [0.035, 0.45, 0], [0, 0, Math.PI / 2]); return g; }
function mkKit(par) { const g = group(par); rb(0.42, 0.13, 0.3, 0.03, GMAT.org, g, [0, 0.065, 0]); const l = group(g, [0, 0.13, -0.15]); rb(0.42, 0.05, 0.3, 0.02, GMAT.org, l, [0, 0.025, 0.15]); mesh(new T.BoxGeometry(0.12, 0.004, 0.035), GMAT.white, l, [0, 0.053, 0.15]); mesh(new T.BoxGeometry(0.035, 0.004, 0.12), GMAT.white, l, [0, 0.053, 0.15]); for (let i = 0; i < 6; i++) mesh(new T.CylinderGeometry(0.014, 0.014, 0.05, 14), i % 2 ? GMAT.white : GMAT.steel, g, [-0.14 + i * 0.055, 0.14, 0.02]); return { g, lid: l }; }
function mkPhone(par) { const g = group(par); rb(0.035, 0.2, 0.05, 0.014, GMAT.white, g); rb(0.05, 0.05, 0.055, 0.016, GMAT.white, g, [0.01, 0.085, 0]); rb(0.05, 0.05, 0.055, 0.016, GMAT.white, g, [0.01, -0.085, 0]); return g; }
// Chirurgische Maske am Kopf einer Figur; am durchsichtigen Menschen liegt der Kopf anders
function mkMask(hd, gl) { const g = group(hd), m = mStd('#7cc4e6', { roughness: 0.8, side: T.DoubleSide }); mesh(new T.SphereGeometry(gl ? 0.052 : 0.056, 22, 14), m, g, gl ? [0.077, 0.045, 0] : [0.066, 0.052, 0]).scale.set(0.8, 0.92, 1.12); mesh(new T.TorusGeometry(0.094, 0.003, 6, 40), GMAT.white, g, [-0.008, 0.075, 0], [Math.PI / 2, -0.15, 0]).scale.set(1.04, 0.92, 1); g.visible = false; return g; }
for (const p of [FF, AS, CO]) p.userData.sm = mkMask(p.userData.hd);

const AED = mkAed(PPL), OXY = mkOxy(PPL), KIT = mkKit(PPL), PHN = mkPhone(PPL), PHB = rb(0.05, 0.24, 0.09, 0.015, GMAT.steel, ACF), OXH = cable(0.006, mStd('#cfeadb', { roughness: 0.3 }), PPL), BAG = group(PPL);
mesh(new T.SphereGeometry(0.075, 24, 18), mStd('#8fd0e8', { transparent: true, opacity: 0.8, roughness: 0.3 }), BAG).scale.set(1.45, 0.9, 0.9); mesh(new T.ConeGeometry(0.05, 0.07, 24), GMAT.white, BAG, [-0.13, 0, 0], [0, 0, Math.PI / 2 * -1]);
// Abstandsring am Boden
const RINGM = new T.MeshBasicMaterial({ color: lin(C.amber), transparent: true, opacity: 0.75, side: T.DoubleSide, depthWrite: false }), RING = mesh(new T.RingGeometry(1.93, 2.0, 96), RINGM, ACF, null, [-Math.PI / 2, 0, 0]), RINGF = mesh(new T.CircleGeometry(1.93, 96), new T.MeshBasicMaterial({ color: lin(C.amber), transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false }), ACF, null, [-Math.PI / 2, 0, 0]);
for (const r of [RING, RINGF]) r.material.clippingPlanes = [new T.Plane(V(0, 0, 1), 1.8), new T.Plane(V(0, 0, -1), 1.8)];

/* ---------- Am Boden: Vorfeld, Treppe an Tür 1 links, Rettungswagen, Trage ---------- */
const GND = group(ACF); GND.visible = false;
const APRT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#9a9d9e'; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 9000; i++) { const v = 130 + r() * 50; g.fillStyle = `rgba(${v},${v},${v},.25)`; g.fillRect(r() * w, r() * h, 2, 2); } g.strokeStyle = 'rgba(70,74,78,.6)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }); APRT.t.wrapS = APRT.t.wrapT = T.RepeatWrapping; APRT.t.repeat.set(60, 60);
{ const m = mesh(new T.PlaneGeometry(420, 420), new T.MeshStandardMaterial({ map: APRT.t, roughness: 0.95 }), GND, [0, 0, 0], [-Math.PI / 2, 0, 0]); m.receiveShadow = true; const gr = mesh(new T.CircleGeometry(9000, 48), mStd('#68794c', { roughness: 1 }), GND, [0, -0.25, 0], [-Math.PI / 2, 0, 0]); gr.receiveShadow = false; const ye = mStd('#e8b61f', { roughness: 0.8 }); mesh(new T.PlaneGeometry(90, 0.22), ye, GND, [20, 0.012, 0], [-Math.PI / 2, 0, 0]); }
const DX = 21 - 5.35, STAIR = group(GND, [DX, 0, -1.95]);
{ const n = 17, H = FLY, D = 4.9, tr = mStd('#8d959d', { metalness: 0.4, roughness: 0.5 }), wh = mStd('#f0f2f4'), bl = mStd('#1d5fae'); rb(1.7, 0.09, 1.2, 0.02, tr, STAIR, [0, H - 0.05, -0.55]);
  for (let i = 0; i < n; i++) rb(1.5, 0.05, 0.31, 0.01, tr, STAIR, [0, H * (1 - (i + 1) / (n + 0.5)), -1.15 - i * D / n]); const L = Math.hypot(D, H), a = Math.atan2(H, D);
  for (const s of [-1, 1]) { const q = rb(0.06, 0.28, L, 0.01, wh, STAIR, [s * 0.8, H / 2 - 0.12, -1.05 - D / 2]); q.rotation.x = -a; const h = mesh(new T.CylinderGeometry(0.025, 0.025, L, 12), GMAT.steel, STAIR, [s * 0.8, H / 2 + 0.88, -1.05 - D / 2]); h.rotation.x = Math.PI / 2 - a; mesh(new T.CylinderGeometry(0.025, 0.025, 1.2, 12), GMAT.steel, STAIR, [s * 0.8, H + 0.95, -0.5], [Math.PI / 2, 0, 0]); for (let i = 0; i <= 6; i++) mesh(new T.CylinderGeometry(0.018, 0.018, 1, 10), GMAT.steel, STAIR, [s * 0.8, H * (1 - i / 6) + 0.45, -1.05 - D * i / 6]); }
  rb(1.8, 0.5, 3.6, 0.08, bl, STAIR, [0, 0.55, -3.1]); for (const x of [-0.8, 0.8]) for (const z of [-2, -4.3]) { const w = mesh(new T.CylinderGeometry(0.3, 0.3, 0.2, 28), GMAT.dark, STAIR, [x, 0.3, z], [0, 0, Math.PI / 2]); w.castShadow = true; } }
const AMB = group(GND, [DX - 4.6, 0, -8.6]); AMB.rotation.y = 0.35;
const BLUE = new T.MeshStandardMaterial({ color: lin('#2f6bff'), emissive: lin('#2f6bff'), emissiveIntensity: 1, roughness: 0.2 });
{ const w = mStd('#fbfbf7', { roughness: 0.35 }), gl = mStd('#1b2733', { roughness: 0.1, metalness: 0.3 });
  const s = new T.Shape(); [[-2.9, 0.42], [2.55, 0.42], [2.9, 0.62], [2.88, 1.1], [2.2, 1.3], [1.55, 2.15], [1.1, 2.68], [-2.85, 2.68], [-2.95, 2.55]].forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); const g = new T.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); g.translate(0, 0, -0.95); g.computeVertexNormals(); const b = mesh(g, w, AMB); b.castShadow = b.receiveShadow = true;
  const ws = mesh(new T.PlaneGeometry(1.74, 1.0), gl, AMB); ws.position.set(1.98, 1.76, 0); ws.lookAt(AMB.localToWorld(V(3.0, 2.52, 0))); for (const z of [-1.018, 1.018]) { const q = new T.Shape(); [[1.95, 1.35], [1.5, 2.05], [0.75, 2.05], [0.75, 1.35]].forEach((p, i) => (i ? q.lineTo(...p) : q.moveTo(...p))); mesh(new T.ShapeGeometry(q), mStd('#1b2733', { roughness: 0.1, side: T.DoubleSide }), AMB, [0, 0, z]); mesh(new T.PlaneGeometry(5.5, 0.34), mStd('#e8590c', { side: T.DoubleSide }), AMB, [-0.1, 1.05, z]); mesh(new T.PlaneGeometry(5.5, 0.1), mStd('#e9f36b', { side: T.DoubleSide, emissive: '#e9f36b', emissiveIntensity: 0.15 }), AMB, [-0.1, 0.8, z]);
    const st = group(AMB, [-1.2, 1.82, z * 1.004]); for (let i = 0; i < 3; i++) mesh(new T.PlaneGeometry(0.72, 0.2), mStd('#1d5fae', { side: T.DoubleSide }), st, [0, 0, 0], [0, 0, i * Math.PI / 3]); }
  for (const x of [-1.85, 1.85]) for (const z of [-0.86, 0.86]) { const q = mesh(new T.CylinderGeometry(0.36, 0.36, 0.26, 32), GMAT.dark, AMB, [x, 0.36, z], [Math.PI / 2, 0, 0]); q.castShadow = true; mesh(new T.CylinderGeometry(0.2, 0.2, 0.27, 24), GMAT.steel, AMB, [x, 0.36, z], [Math.PI / 2, 0, 0]); }
  rb(0.25, 0.14, 1.5, 0.05, BLUE, AMB, [1.0, 2.82, 0]); rb(0.2, 0.12, 0.3, 0.04, BLUE, AMB, [-2.7, 2.8, 0]); }
const LITR = group(PPL); { rb(1.9, 0.05, 0.5, 0.02, GMAT.org, LITR, [0, 0, 0]); for (const z of [-0.27, 0.27]) mesh(new T.CylinderGeometry(0.017, 0.017, 2.2, 12), GMAT.steel, LITR, [0, 0, z], [0, 0, Math.PI / 2]); LITR.visible = false; }

/* ---------- Untersuchungsliege für den Reiter Patient ---------- */
const COUCH = group(scene), CTOP = 0.62; let CBACK;
{ const pad = mStd('#3c5a78', { roughness: 0.75 }), leg = GMAT.steel; rb(1.25, 0.09, 0.66, 0.035, pad, COUCH, [0.52, CTOP - 0.045, 0]); CBACK = group(COUCH, [-0.1, CTOP - 0.045, 0]); rb(0.98, 0.09, 0.66, 0.035, pad, CBACK, [-0.49, 0, 0]); rb(1.75, 0.05, 0.5, 0.015, leg, COUCH, [0.12, CTOP - 0.14, 0]); mesh(new T.CylinderGeometry(0.09, 0.12, 0.42, 28), leg, COUCH, [0.1, 0.26, 0]); rb(1.1, 0.07, 0.62, 0.03, GMAT.dark, COUCH, [0.1, 0.04, 0]);
  const f = mesh(new T.CircleGeometry(3.2, 72), mStd('#8d9aa8', { roughness: 0.9 }), COUCH, [0, 0, 0], [-Math.PI / 2, 0, 0]); f.receiveShadow = true; COUCH.userData.floor = f.material; COUCH.visible = false; }
