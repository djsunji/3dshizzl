// Halle mit Tor, Boden mit Lineal, Waagen mit Anzeigen, Böcke mit Kraftmessdosen, Schwerpunkt, Pfeile, Lot und Kleinteile.
const HALL = group(scene), HW = 74, HD = 58, HH = 17, HX = 0, SCALEH = HS;
const FLOOR = canvasTex(1024, 1024, g => {
  g.fillStyle = '#8b9299'; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 9000; i++) { const v = 118 + rnd() * 46 | 0; g.fillStyle = `rgba(${v},${v + 4},${v + 8},.22)`; g.fillRect(rnd() * 1024, rnd() * 1024, 2 + rnd() * 5, 2); }
  for (let i = 0; i < 26; i++) { const x = rnd() * 1024, y = rnd() * 1024, r = 20 + rnd() * 70, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(50,54,60,.10)'); q.addColorStop(1, 'rgba(50,54,60,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.strokeStyle = 'rgba(60,66,74,.55)'; g.lineWidth = 3; for (let i = 0; i <= 1024; i += 512) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1024); g.moveTo(0, i); g.lineTo(1024, i); g.stroke(); }
});
FLOOR.t.wrapS = FLOOR.t.wrapT = T.RepeatWrapping; FLOOR.t.repeat.set(HW / 12, HD / 12);
const HG = { floor: new T.MeshStandardMaterial({ map: FLOOR.t, roughness: 0.38, metalness: 0.04, envMapIntensity: 0.5 }) };
const HAUS = group(HALL), DOORG = [];
{
  const f = mesh(new T.PlaneGeometry(HW, HD, 24, 20), HG.floor, HALL, [HX, 0.02, 0], [-Math.PI / 2, 0, 0]); f.receiveShadow = true; mesh(new T.PlaneGeometry(HW * 2, HD), HG.floor, HALL, [HX, 0.015, HD], [-Math.PI / 2, 0, 0]);   // auch vor der Halle, für die Ansicht von aussen
  const wc = canvasTex(512, 512, g => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#e3e8ed'); q.addColorStop(0.7, '#c3ccd6'); q.addColorStop(0.701, '#23497f'); q.addColorStop(0.725, '#23497f'); q.addColorStop(0.726, '#8d9aaa'); q.addColorStop(1, '#79879a'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 512; i += 16) { g.fillStyle = 'rgba(20,30,45,.10)'; g.fillRect(i, 0, 3, 512); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(i + 4, 0, 3, 512); } });
  wc.t.wrapS = T.RepeatWrapping; wc.t.repeat.set(9, 1); HG.wall = new T.MeshStandardMaterial({ map: wc.t, roughness: 0.85, envMapIntensity: 0.45 });
  const X = HW / 2, Z = HD / 2; mesh(new T.PlaneGeometry(HW, HH), HG.wall, HAUS, [0, HH / 2, -Z]); mesh(new T.PlaneGeometry(HW, HH), HG.wall, HAUS, [0, HH / 2, Z], [0, Math.PI, 0]); mesh(new T.PlaneGeometry(HD, HH), HG.wall, HAUS, [-X, HH / 2, 0], [0, Math.PI / 2, 0]);
  // Torseite: Öffnung 44 m breit, 13 m hoch
  mesh(new T.PlaneGeometry(HD, HH - 13), HG.wall, HAUS, [X, 13 + (HH - 13) / 2, 0], [0, -Math.PI / 2, 0]); for (const s of [-1, 1]) mesh(new T.PlaneGeometry(Z - 22, 13), HG.wall, HAUS, [X, 6.5, s * (22 + (Z - 22) / 2)], [0, -Math.PI / 2, 0]);
  const dc = canvasTex(256, 512, g => { g.fillStyle = '#d7dde4'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#c0c9d3'; for (let i = 0; i < 512; i += 64) g.fillRect(0, i, 256, 4); g.fillStyle = '#b7dcf0'; g.fillRect(24, 96, 208, 80); g.strokeStyle = '#6d7b8c'; g.lineWidth = 8; g.strokeRect(24, 96, 208, 80); g.strokeRect(4, 4, 248, 504); }), dm = new T.MeshStandardMaterial({ map: dc.t, roughness: 0.6, side: T.DoubleSide, envMapIntensity: 0.6 });
  for (let i = 0; i < 8; i++) { const m = mesh(new T.PlaneGeometry(5.5, 13), dm, HAUS, [X - 0.1 - (i % 2) * 0.12, 6.5, -19.25 + i * 5.5], [0, -Math.PI / 2, 0]); m.userData.z = m.position.z; DOORG.push(m); }
  const roof = mStd('#aab4bf', { roughness: 0.9, envMapIntensity: 0.5 }); mesh(new T.PlaneGeometry(HW, HD), roof, HAUS, [0, HH, 0], [Math.PI / 2, 0, 0]); HG.roof = roof;
  const st = mStd('#66758a', { roughness: 0.6, metalness: 0.35 }), nB = 10, nD = 16, beam = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), st, nB * (4 + nD)), m4 = new T.Matrix4(), q = new T.Quaternion(); let k = 0; const put = (x, y, z, a, b, c, rx) => { q.setFromAxisAngle(V(1, 0, 0), rx || 0); m4.compose(V(x, y, z), q, V(a, b, c)); beam.setMatrixAt(k++, m4); };
  for (let i = 0; i < nB; i++) { const x = -X + 0.4 + i * (HW - 0.8) / (nB - 1); put(x, HH / 2, -Z + 0.25, 0.35, HH, 0.4); put(x, HH - 0.3, 0, 0.22, 0.22, HD); put(x, HH - 1.9, 0, 0.22, 0.22, HD); for (let j = 0; j < nD; j++) put(x, HH - 1.1, -Z + (j + 0.5) * HD / nD, 0.12, 0.12, 3.9, (j % 2 ? 1 : -1) * 0.42); } beam.count = k; beam.frustumCulled = false; HAUS.add(beam);
  // Stützen auf der Kameraseite eigen, damit sie von aussen nicht vor dem Flugzeug stehen
  HG.near = group(HAUS); for (let i = 0; i < nB; i++) mesh(new T.BoxGeometry(0.35, HH, 0.4), st, HG.near, [-X + 0.4 + i * (HW - 0.8) / (nB - 1), HH / 2, Z - 0.25]);
  HG.lamp = new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.7, 2.9) }); for (let x = -30; x <= 30; x += 10) for (const z of [-19, -6.5, 6.5, 19]) mesh(new T.BoxGeometry(6, 0.1, 0.5), HG.lamp, HAUS, [x, HH - 2.2, z]);
  // An der Rückwand: Werkbank, Schränke, Leiter, Fässer als Massstab
  const blue = mStd('#24508c', { roughness: 0.45, metalness: 0.3 }), red = mStd('#b3262e', { roughness: 0.45, metalness: 0.3 }), wood = mStd('#a97f4e', { roughness: 0.8 }); const box = (w, h, d, m, x, y, z) => { const o = mesh(new T.BoxGeometry(w, h, d), m, HAUS, [x, y, z]); o.castShadow = o.receiveShadow = true; return o; };
  for (let i = 0; i < 7; i++) box(1.1, 2.1, 0.6, i % 3 === 1 ? red : blue, -12 + i * 1.16, 1.05, -Z + 0.6); box(5, 0.08, 1.0, wood, 2.2, 0.95, -Z + 0.9); for (const x of [-0.1, 4.5]) box(0.12, 0.92, 0.9, st, x, 0.46, -Z + 0.9); for (let i = 0; i < 5; i++) { const o = mesh(new T.CylinderGeometry(0.29, 0.29, 0.88, 24), i % 2 ? blue : red, HAUS, [8 + (i % 3) * 0.72, 0.46, -Z + 0.8 + (i > 2 ? 0.7 : 0)]); o.castShadow = true; }
}
const APRON = mesh(new T.PlaneGeometry(90, 80, 9, 8), mStd('#8b8d8c', { roughness: 0.95 }), HALL, [HW / 2 + 45, 0.03, 0], [-Math.PI / 2, 0, 0]); APRON.receiveShadow = true;
/* ---------- Lineal am Boden: Hebelarme ab Brandschott, nur bei der Cessna ---------- */
const XD = 1.47;                                                    // Datum in der Welt (Hauptachse bei x = 0, Flugzeug waagrecht)
const RUL = group(scene, [0, 0.03, 0]); { const L = 5, c = canvasTex(2048, 256, (g, w, h) => { g.fillStyle = '#f7f9fb'; g.fillRect(0, 0, w, h); const X = a => (4 - a) / L * w; g.fillStyle = 'rgba(22,163,74,.30)'; g.fillRect(X(1.20), 0, X(0.89) - X(1.20), h * 0.45); g.fillStyle = '#0b2350'; g.textAlign = 'center'; for (let i = -10; i <= 40; i++) { const a = i / 10; g.fillRect(X(a) - (i % 10 ? 2 : 4), 0, i % 10 ? 4 : 8, i % 10 ? i % 5 ? 40 : 66 : 104); } g.font = '800 84px ' + FONT; for (let i = -1; i <= 4; i++) g.fillText(i < 0 ? '−' + -i : i === 4 ? '' : i, clamp(X(i), 50, w - 40), 200); g.fillStyle = '#d6246e'; g.fillRect(X(0) - 7, 0, 14, h); });
  // Textur läuft mit −x (Hebelarm nach hinten), lesbar von der rechten Seite des Flugzeugs (z > 0)
  const m = mesh(new T.PlaneGeometry(L, 0.42), new T.MeshStandardMaterial({ map: c.t, roughness: 0.7 }), RUL, [XD - 1.5, 0.004, 2.0], [-Math.PI / 2, 0, 0]); m.receiveShadow = true; }
const RZ = 2.0;
/* ---------- Waagen: Platte, Rampen, Anzeige ---------- */
function display(parent, w, pos, ry) {
  const c = canvasTex(320, 128), g = group(parent, pos); g.rotation.y = ry || 0; const b = mesh(new T.BoxGeometry(w * 1.12, w * 0.5, 0.07), mStd('#1c232c', { roughness: 0.5, metalness: 0.4 }), g); b.castShadow = true;
  mesh(new T.PlaneGeometry(w, w * 0.4), new T.MeshBasicMaterial({ map: c.t, side: T.FrontSide }), g, [0, 0, 0.037]); mesh(new T.PlaneGeometry(w, w * 0.4), new T.MeshBasicMaterial({ map: c.t }), g, [0, 0, -0.037], [0, Math.PI, 0]);
  let k = ''; return { g, set(t, n, col) { const q = t + n + col; if (q === k) return; k = q; const x = c.g; x.fillStyle = '#06110c'; x.fillRect(0, 0, 320, 128); x.fillStyle = col || '#4ff08d'; x.font = '800 70px ' + FONT; x.textAlign = 'right'; x.textBaseline = 'middle'; x.fillText(t, 250, 80); x.font = '700 28px ' + FONT; x.fillText('kg', 306, 92); x.textAlign = 'left'; x.fillStyle = '#9fb4c6'; x.font = '700 24px ' + FONT; x.fillText(n, 14, 22); c.t.needsUpdate = true; } };
}
const SC = group(scene), SCD = {}, XN = W2.nx - W2.mx + WGH.SD.x * WGH.S1;
{ const y = mStd('#f0b91c', { roughness: 0.5, metalness: 0.2 }), d = mStd('#2a323c', { roughness: 0.6, metalness: 0.3 }), rub = mStd('#14181d', { roughness: 0.95 });
  for (const [k, x, z, n] of [['n', XN, 0, 'Nose'], ['l', 0, -W2.mz, 'Left main'], ['r', 0, W2.mz, 'Right main']]) {
    const g = group(SC, [x, 0, z]), p = mesh(new T.BoxGeometry(0.62, HS - 0.02, 0.5), y, g, [0, HS / 2 + 0.01, 0]); p.castShadow = p.receiveShadow = true; const m = mesh(new T.BoxGeometry(0.54, 0.012, 0.42), rub, g, [0, HS - 0.004, 0]); m.receiveShadow = true;
    const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.55, 0); s.lineTo(0, HS); const r = new T.ExtrudeGeometry(s, { depth: 0.44, bevelEnabled: false }); const a = mesh(r, d, g, [-0.32, 0.02, 0.22], [0, Math.PI, 0]); a.castShadow = true;
    const dz = k === 'l' ? -0.75 : k === 'r' ? 0.75 : 0.95, dx = k === 'n' ? 1.35 : 0.1; mesh(new T.CylinderGeometry(0.018, 0.018, 0.62, 10), d, g, [dx, 0.33, dz]).castShadow = true; mesh(new T.CylinderGeometry(0.15, 0.17, 0.03, 20), d, g, [dx, 0.035, dz]); SCD[k] = display(g, 0.5, [dx, 0.76, dz], k === 'l' ? Math.PI - 0.25 : 0.25); SCD[k].name = n;
    const cb = mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0.1, 0.05, Math.sign(dz) * 0.24), V(dx * 0.6, 0.03, dz * 0.65), V(dx, 0.06, dz)]), 16, 0.012, 6), rub, g); cb.castShadow = false; } }
const CHK = group(scene); { const m = mStd('#e8792a', { roughness: 0.6 }); for (const z of [-W2.mz, W2.mz]) for (const s of [-1, 1]) { const q = new T.Shape(); q.moveTo(0, 0); q.lineTo(0.13, 0); q.lineTo(0, 0.11); const o = mesh(new T.ExtrudeGeometry(q, { depth: 0.26, bevelEnabled: false }), m, CHK, [s * 0.17, HS, z - s * -0.13], [0, s > 0 ? 0 : Math.PI, 0]); o.position.z = z + (s > 0 ? -0.13 : 0.13); o.rotation.y = s > 0 ? 0 : Math.PI; o.castShadow = true; } }
/* ---------- Pfeile, Schwerpunkt, Lot ---------- */
function arrow3(c, r) { const g = group(scene), m = new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.45, roughness: 0.4, transparent: true, opacity: 0.95, depthTest: false }), a = mesh(new T.CylinderGeometry(r, r, 1, 16), m, g), b = mesh(new T.ConeGeometry(r * 2.3, r * 5, 20), m, g); a.renderOrder = b.renderOrder = 20; g.tip = V(0, 0, 0); g.set = (p, len, dn) => { g.visible = len > 0.02; g.position.copy(p); g.rotation.z = dn ? Math.PI : 0; const h = Math.min(r * 5, len * 0.6); a.scale.y = Math.max(0.001, len - h); a.position.y = (len - h) / 2; b.scale.y = h / (r * 5); b.position.y = len - h / 2; g.tip.set(p.x, p.y + (dn ? -len : len), p.z); }; return g; }
const FAR = { n: arrow3(C.blue, 0.035), l: arrow3(C.blue, 0.035), r: arrow3(C.blue, 0.035), w: arrow3(C.mag, 0.045), f: arrow3(C.blue, 0.13), jl: arrow3(C.blue, 0.13), jr: arrow3(C.blue, 0.13), jw: arrow3(C.mag, 0.17), li: arrow3(C.cyan, 0.03) };
const cgTex = canvasTex(256, 128, g => { for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#111417' : '#ffd21f'; g.fillRect(i * 64, j * 64, 64, 64); } });
const CGB = mesh(new T.SphereGeometry(1, 28, 18), new T.MeshBasicMaterial({ map: cgTex.t, depthTest: false, transparent: true }), scene); CGB.renderOrder = 22;
const dashL = c => { const l = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: lin(c), depthTest: false, transparent: true })); l.renderOrder = 19; l.frustumCulled = false; scene.add(l); l.set = P => l.geometry.setAttribute('position', new T.Float32BufferAttribute(P.flatMap(p => [p.x, p.y, p.z]), 3)); return l; };
const PLUMB = dashL(C.mag), DATL = dashL('#ff2f7d'), pillar = (x, z, y0, y1) => { const L = []; for (let y = y0; y < y1; y += 0.12) L.push(V(x, y, z), V(x, Math.min(y + 0.07, y1), z)); return L; };
DATL.add(new T.Mesh(new T.BoxGeometry(0.02, 2.3, 0.02), new T.MeshBasicMaterial({ color: lin('#ff2f7d') }))); DATL.children[0].position.set(XD, 1.17, 0);
// Marken auf dem Lineal: gerechneter Schwerpunkt (violett) und wahrer Schwerpunkt der Leermasse (grün)
const mark = c => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(-0.075, 0.2); s.lineTo(0.075, 0.2); const m = mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: 0.5 }), scene); m.castShadow = true; return m; }, MKC = mark(C.pur), MKT = mark(C.green);
// Massband: Hebelarme als Klammern am Boden
const TAPE = group(scene), tapes = [['n', C.blue], ['m', C.blue], ['c', C.pur]].map(([k, c], i) => { const g = group(TAPE), m = new T.MeshBasicMaterial({ color: lin(c) }); g.a = mesh(new T.BoxGeometry(1, 0.012, 0.025), m, g); g.b = mesh(new T.BoxGeometry(0.02, 0.012, 0.14), m, g); g.c = mesh(new T.BoxGeometry(0.02, 0.012, 0.14), m, g); g.set = (a, z) => { const x0 = XD, x1 = XD - a; g.a.scale.x = Math.abs(x1 - x0); g.a.position.set((x0 + x1) / 2, 0.05, z); g.b.position.set(x0, 0.05, z); g.c.position.set(x1, 0.05, z); g.mid = V((x0 + x1) / 2, 0.08, z); }; void i; return g; });
/* ---------- Treibstoff ablassen: Fass und Schlauch ---------- */
const DRUM = group(scene, [-0.6, 0, 3.0]); { const b = mStd('#1f5fa8', { roughness: 0.4, metalness: 0.4 }); const m = mesh(new T.CylinderGeometry(0.29, 0.29, 0.88, 28), b, DRUM, [0, 0.46, 0]); m.castShadow = true; for (const y of [0.3, 0.62]) mesh(new T.TorusGeometry(0.292, 0.012, 8, 28), b, DRUM, [0, y, 0], [Math.PI / 2, 0, 0]); }
const HOSE = mesh(new T.BufferGeometry(), mStd('#c03a2b', { roughness: 0.6 }), scene); HOSE.castShadow = true;
/* ---------- Luftzug: Fäden, die mit dem Wind durch die Halle ziehen ---------- */
const WN = 70, windG = new T.BufferGeometry(), WP = Array.from({ length: WN }, () => ({ y: 0.5 + rnd() * 3.2, z: -6 + rnd() * 12, p: rnd() * 40, l: 1.2 + rnd() * 1.6 })); windG.setAttribute('position', new T.BufferAttribute(new Float32Array(WN * 6), 3));
const WINDL = new T.LineSegments(windG, new T.LineBasicMaterial({ color: lin('#ffffff'), transparent: true, opacity: 0.8 })); WINDL.frustumCulled = false; scene.add(WINDL);
let windPh = 0; function windStep(kt, dt) { WINDL.visible = S.mode === 'c172' && kt > 0; if (!WINDL.visible) return; windPh += kt * 0.5144 * dt; const a = windG.attributes.position; WP.forEach((w, i) => { const x = 22 - ((w.p + windPh) % 40), up = Math.abs(w.z) < 5.6 && w.y > 1.6 ? 0.35 * Math.exp(-Math.pow((x + 0.2) / 1.6, 2)) : 0; a.setXYZ(2 * i, x, w.y + up, w.z); a.setXYZ(2 * i + 1, x + w.l * kt / 14, w.y + up * 0.9, w.z); }); a.needsUpdate = true; }
/* ---------- Böcke unter dem A321neo ---------- */
const JK = group(A3G), JD = {}, JTOP = [];
function buildJacks() {
  const y = mStd('#f0b91c', { roughness: 0.45, metalness: 0.25 }), ch = mStd('#d5dbe2', { roughness: 0.15, metalness: 0.9, envMapIntensity: 1.2 }), dk = mStd('#232b35', { roughness: 0.6 }), rd = mStd('#c8323c', { roughness: 0.4, metalness: 0.3 });
  const rod = (a, b, r, m, g) => { const d = b.clone().sub(a), o = mesh(new T.CylinderGeometry(r, r, d.length(), 14), m, g); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.castShadow = true; return o; };
  for (const [k, n, R] of [['f', 'Forward', 0.85], ['l', 'Left wing', 1.35], ['r', 'Right wing', 1.35]]) {
    const P = SENS[k], g = group(JK, [P.x, 0, P.z]), top = P.y - 0.55, cy = mesh(new T.CylinderGeometry(R * 0.17, R * 0.2, top * 0.86, 24), y, g, [0, 0.12 + top * 0.43, 0]); cy.castShadow = true;
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5, e = V(Math.cos(a) * R, 0.12, Math.sin(a) * R); rod(V(0, top * 0.8, 0), e, 0.055, y, g); rod(V(0, 0.2, 0), e, 0.04, y, g); mesh(new T.CylinderGeometry(0.16, 0.18, 0.08, 18), dk, g, [e.x, 0.06, e.z]).castShadow = true; }
    const ram = group(g, [0, 0, 0]), pist = mesh(new T.CylinderGeometry(R * 0.1, R * 0.1, 1.5, 20), ch, ram, [0, P.y - 0.24 - 0.75, 0]); pist.castShadow = true; const cell = mesh(new T.CylinderGeometry(0.17, 0.17, 0.17, 24), rd, ram, [0, P.y - 0.15, 0]); cell.castShadow = true; mesh(new T.SphereGeometry(0.075, 16, 10), ch, ram, [0, P.y - 0.05, 0]); JTOP.push(ram);
    const dx = k === 'f' ? 1.6 : 1.9, dz = k === 'l' ? -1.0 : 1.0; mesh(new T.CylinderGeometry(0.03, 0.03, 1.25, 10), dk, g, [dx, 0.65, dz]).castShadow = true; mesh(new T.CylinderGeometry(0.28, 0.3, 0.05, 20), dk, g, [dx, 0.045, dz]); JD[k] = display(g, 1.25, [dx, 1.5, dz], k === 'l' ? Math.PI - 0.35 : 0.35); JD[k].name = n;
    rod(V(0.1, 0.25, dz * 0.3), V(dx, 0.08, dz), 0.015, dk, g);
  }
  // Sicherheitsstütze am Heck: trägt nichts, 39.5 m hinter der Nase
}
// Catering-Wagen für die Betriebsleermasse
const TROL = group(scene); { const m = mStd('#c9d1da', { roughness: 0.3, metalness: 0.7 }), b = mStd('#1f4f93', { roughness: 0.5 }); for (let i = 0; i < 5; i++) { const g = group(TROL, [st3(9.4) - i * 0.62, 0, 5.4]); for (const [w, h, d, q, y] of [[0.42, 0.95, 0.8, m, 0.6], [0.43, 0.1, 0.81, b, 1.02]]) mesh(new T.BoxGeometry(w, h, d), q, g, [0, y, 0]).castShadow = true; } }
