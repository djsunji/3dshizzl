// Leitwerk und Deep Stall: Verkehrsflugzeug-Modell (hinten montierte Triebwerke) auf einem Drehlager im Windkanal, wahlweise mit T-Leitwerk oder
// tiefem Höhenleitwerk. Der Nachlauf des abgerissenen Flügels (Rauch) trifft bei grossem Anstellwinkel das T-Leitwerk.
const TLG = group(scene), TB = group(TLG);
const TE0 = { x: 1.35, y: -0.38 }, TW = { c0: 2.7, c1: 0.85, hb: 5.4, sw: 28, x0: -1.35 };
const paint = new T.MeshStandardMaterial({ color: new T.Color('#f1f4f8'), roughness: 0.3, metalness: 0.15 }), paintD = new T.MeshStandardMaterial({ color: new T.Color('#0b2350'), roughness: 0.35, metalness: 0.2 }), mag = new T.MeshStandardMaterial({ color: new T.Color('#d6246e'), roughness: 0.4 });
// Tragfläche aus Schnitten: [z, xNase, y, Sehne], Profil sym oder round
function foilSolid(secs, foil, mat, parent, vert, x0, x1) {
  const n = 28, pos = [], idx = [], a = x0 || 0, b = x1 === undefined ? 1 : x1, R = [];
  for (let i = 0; i <= n; i++) R.push([lerp(b, a, 0.5 - 0.5 * Math.cos(i / n * Math.PI)), 1]); for (let i = 1; i <= n; i++) R.push([lerp(a, b, 0.5 - 0.5 * Math.cos(i / n * Math.PI)), 0]);
  const m = R.length;
  secs.forEach(([z, xl, y, c, t]) => R.forEach(([f, u]) => { const q = BL.surf(foil, f, u); const px = xl + q[0] * c, py = q[1] * c * (t || 1); if (vert) pos.push(px, z, py + y); else pos.push(px, y + py, z); }));
  for (let s = 0; s < secs.length - 1; s++) for (let i = 0; i < m - 1; i++) { const p = s * m + i; idx.push(p, p + 1, p + m, p + 1, p + m + 1, p + m); }
  for (const s of [0, secs.length - 1]) for (let i = 1; i < n; i++) { const p = s * m; idx.push(p + i, p + i + 1, p + m - 1 - i, p + i, p + m - 1 - i, p + m - i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const me = mesh(g, mat, parent); if (mat.side !== T.DoubleSide) { me.material = mat.clone(); me.material.side = T.DoubleSide; } return me;
}
// Rumpf
{ const L = 14.6, r = 0.78, pr = u => u < 0.16 ? Math.pow(u / 0.16, 0.52) * (1.0 - 0.0 * u) : u > 0.66 ? 1 - Math.pow((u - 0.66) / 0.34, 1.7) * 0.82 : 1, cyO = u => u > 0.66 ? 0.42 * Math.pow((u - 0.66) / 0.34, 1.4) : u < 0.16 ? -0.16 * Math.pow(1 - u / 0.16, 1.6) : 0, NU = 90, NA = 48, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = Math.pow(i / NU, 1.25), R = Math.max(0.001, pr(u) * r); for (let k = 0; k <= NA; k++) { const a = k / NA * TAU; pos.push(-7.0 + u * L, cyO(u) + R * Math.cos(a), R * Math.sin(a)); uv.push(u, k / NA); } }
  for (let i = 0; i < NU; i++) for (let k = 0; k < NA; k++) { const a = i * (NA + 1) + k, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // Bemalung: v = 0 oben, 0.25 links/rechts, 0.5 unten
  const X = canvasTex(2048, 1024), q = X.g; q.fillStyle = '#f1f4f8'; q.fillRect(0, 0, 2048, 1024); q.fillStyle = '#c9d3df'; q.fillRect(0, 395, 2048, 234);
  q.fillStyle = '#0b2350'; q.beginPath(); q.moveTo(2048, 0); q.lineTo(1420, 0); q.bezierCurveTo(1560, 180, 1640, 300, 1700, 395); q.lineTo(1700, 629); q.bezierCurveTo(1640, 724, 1560, 844, 1420, 1024); q.lineTo(2048, 1024); q.fill();
  q.fillStyle = '#d6246e'; for (const s of [0, 1]) { q.save(); if (s) { q.translate(0, 1024); q.scale(1, -1); } q.beginPath(); q.moveTo(1420, 0); q.bezierCurveTo(1560, 180, 1640, 300, 1700, 395); q.lineTo(1672, 395); q.bezierCurveTo(1612, 300, 1532, 180, 1392, 0); q.fill(); q.restore(); }
  q.fillStyle = '#1a2a40'; for (const y of [214, 1024 - 214]) { for (let x = 330; x < 1500; x += 33) { if (x > 700 && x < 735) continue; q.beginPath(); q.ellipse(x, y, 6.5, 10, 0, 0, TAU); q.fill(); } for (const x of [262, 1530]) { q.strokeStyle = '#8b99ab'; q.lineWidth = 3; q.strokeRect(x, y - 34, 30, 78); } }
  q.fillStyle = '#131f33'; for (const s of [0, 1]) { q.save(); if (s) { q.translate(0, 1024); q.scale(1, -1); } q.beginPath(); q.moveTo(92, 0); q.lineTo(150, 0); q.lineTo(170, 165); q.lineTo(118, 175); q.fill(); q.restore(); } q.strokeStyle = '#f1f4f8'; q.lineWidth = 6; for (const y of [0, 78, 1024 - 78]) { q.beginPath(); q.moveTo(90, y); q.lineTo(172, y); q.stroke(); }
  const t = (y, fl) => { q.save(); q.translate(560, y); q.scale(fl ? 1 : -1, fl ? -1 : 1); q.fillStyle = '#0b2350'; q.font = `800 62px Montserrat, ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('ATPLReady', 0, 0); q.restore(); }; t(150, false); t(1024 - 150, true);
  X.t.needsUpdate = true; mesh(g, new T.MeshStandardMaterial({ map: X.t, roughness: 0.28, metalness: 0.12, side: T.DoubleSide }), TB); }
// Flügel (Farben je nach Ablösung), Triebwerke hinten, Seitenleitwerk
const tan = d => Math.tan(d * DEG), wx = z => TW.x0 + Math.abs(z) * tan(TW.sw) * 0.98, wc = z => lerp(TW.c0, TW.c1, Math.abs(z) / TW.hb), wy = z => -0.42 + Math.abs(z) * 0.085;
const TWM = [1, -1].map(sd => { const secs = [0.2, 0.9, 1.8, 2.7, 3.6, 4.5, 5.1, 5.4].map(z => [sd * z, wx(z), wy(z), wc(z)]), m = foilSolid(secs, 'round', new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color('#dcdcdc'), roughness: 0.32, metalness: 0.15, side: T.DoubleSide }), TB); const n = m.geometry.attributes.position.count; m.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); return m; });
for (const sd of [1, -1]) { const w = foilSolid([[wy(5.4) + 0.02, wx(5.4) + 0.12, sd * 5.4, 0.72], [wy(5.4) + 0.7, wx(5.4) + 0.7, sd * 5.55, 0.34]], 'thin', paintD, TB, true); w.material.color.set('#d6246e');
  const e = group(TB, [3.9, 0.42, sd * 1.28]), pts = [[0.30, -0.95], [0.40, -0.9], [0.45, -0.6], [0.45, 0.1], [0.38, 0.7], [0.27, 1.05], [0.22, 1.05]].map(p => new T.Vector2(...p)); const n = mesh(new T.LatheGeometry(pts, 36), paint.clone(), e, null, [0, 0, -Math.PI / 2]); n.material.side = T.DoubleSide; mesh(new T.TorusGeometry(0.36, 0.055, 10, 40), TM.steel, e, [-0.93, 0, 0], [0, Math.PI / 2, 0]); mesh(new T.CircleGeometry(0.34, 32), TM.navy, e, [-0.7, 0, 0], [0, -Math.PI / 2, 0]); mesh(new T.ConeGeometry(0.17, 0.5, 24), TM.steel, e, [1.2, 0, 0], [0, 0, -Math.PI / 2]); mesh(new T.BoxGeometry(1.1, 0.1, 0.6), paint, e, [0.1, 0, -sd * 0.5]); }
const TT = BL.TAILS, tailX = TE0.x + TT.T.xt, tailY = TE0.y + TT.T.yt, lowX = TE0.x + TT.low.xt, lowY = TE0.y + TT.low.yt + 0.45;
{ const f = foilSolid([[0.3, 4.3, 0, 2.7, 1.3], [0.9, 4.95, 0, 2.2, 1.2], [tailY, 6.15, 0, 1.5, 1.1], [tailY + 0.05, 6.35, 0, 1.2, 0.6]], 'thin', paintD, TB, true); f.renderOrder = 0; }
// Höhenleitwerk (zwei Lagen), Höhenruder drehbar
const HT = { T: null, low: null };
for (const k of ['T', 'low']) { const g = group(TB, k === 'T' ? [tailX - 0.75, tailY, 0] : [lowX - 0.5, lowY, 0]), zr = k === 'T' ? 0 : 0.22, sec = z => [Math.abs(z) * tan(26), Math.abs(z) * (k === 'T' ? -0.03 : 0.1), lerp(1.35, 0.7, Math.abs(z) / 2.3)], ev = [];
  for (const sd of [1, -1]) { foilSolid([zr, 1, 2.3].map(z => { const q = sec(z); return [sd * z, q[0], q[1], q[2], 1.5]; }), 'thin', paint, g, false, 0, 0.66); const e = group(g); foilSolid([zr + 0.05, 1, 2.26].map(z => { const q = sec(z); return [sd * z, q[0] - 0.9, q[1], q[2], 1.5]; }), 'thin', mag, e, false, 0.69, 1); e.position.x = 0.9; ev.push(e); }
  HT[k] = { g, ev }; }
// Drehlager und Mast, Anstellwinkel-Fahne am Bug
mesh(new T.CylinderGeometry(0.17, 0.32, 4.3, 24), TM.steel, TLG, [0, -3.05, 0]); mesh(new T.CylinderGeometry(1.0, 1.1, 0.14, 40), TM.navy, TLG, [0, YB + 0.08, 0]); mesh(new T.SphereGeometry(0.3, 24, 16), TM.navy, TLG, [0, -0.8, 0]);
const VANE = group(TB, [-5.75, 0.02, 0.76]); { mesh(new T.CylinderGeometry(0.09, 0.09, 0.05, 20), TM.steel, VANE, [0, 0, 0.02], [Math.PI / 2, 0, 0]); const s = new T.Shape(); s.moveTo(0, 0.03); s.lineTo(0.62, 0.11); s.lineTo(0.62, -0.11); s.lineTo(0, -0.03); mesh(new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), mag, VANE, [0, 0, 0.05]); }

/* ---------- Nachlauf des Flügels als Rauch, Rauchlinien, Nickmoment ---------- */
const TWK = new T.Mesh(new T.BufferGeometry(), smokeMat(0.30, 0.75)); TWK.frustumCulled = false; TWK.renderOrder = 6; TLG.add(TWK);
const TFLO = flowTubes(2.4, 0.9); TFLO.renderOrder = 5; TFLO.material.uniforms.uB.value = 0.45; TLG.add(TFLO);
const mArc = tubes(7), mTip = mesh(new T.ConeGeometry(0.2, 0.55, 20), new T.MeshBasicMaterial({ color: C.red }), TLG); mArc.renderOrder = 9; TLG.add(mArc);
let TN = null; const TEW = V(0, 0, 0), TAILW = V(0, 0, 0), WKP = V(0, 0, 0), RUNC = {};
const runOf = k => RUNC[k] || (RUNC[k] = BL.run(k));
const teAt = z => TB.localToWorld(V(wx(z) + wc(z), wy(z), z));
function wakeAt(a, z, x) { const w = BL.wake(a, x), n = smooth(x, 0, 2.2), k = 1 - 0.25 * Math.abs(z) / 5; const top = lerp(wc(z) * Math.sin(Math.max(0, a) * DEG) * 0.95 + 0.08, w.c + w.h, n), bot = lerp(-0.03, w.c - w.h * 0.95, n); return [bot, lerp(bot, top, k)]; }
function tailRebuild() {
  const run = RUNS[S.run] && RUNS[S.run].mode === 'tail'; if (run) { const r = runOf(S.run), q = r.at(S.t); S.cfg = r.cfg; S.tA = q[1]; S.de = q[2]; TN = { cm: q[3], w: q[4], push: q[5] }; } else { TN = { w: BL.tailWake(S.cfg, S.tA), push: 0 }; TN.cm = BL.cmOf(S.cfg, S.tA, S.de); }
  const a = S.tA; TN.full = BL.cmOf(S.cfg, a, 20); TB.rotation.z = -a * DEG; TB.updateMatrixWorld(true); VANE.rotation.z = a * DEG;
  HT.T.g.visible = S.cfg === 'T'; HT.low.g.visible = S.cfg === 'low'; HT[S.cfg].ev.forEach(e => { e.rotation.z = -S.de * DEG; });
  const f = clamp(BL.sepF(a, { a1: BL.ASW, s1: 1.2, s2: 2.4 }), 0.03, 1); TN.f = f;
  TWM.forEach(m => { const c = m.geometry.attributes.color, p = m.geometry.attributes.position, no = m.geometry.attributes.normal; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = (p.getX(i) - wx(z)) / wc(z); _c.copy(cW); if (p.getY(i) > wy(z) + 0.004 && f < 0.98) _c.lerp(cSep, 0.75 * smooth(x, f - 0.05, f + 0.05)); c.setXYZ(i, _c.r, _c.g, _c.b); } c.needsUpdate = true; });
  // Rauch: senkrechte Schichten über die Spannweite
  const s = smooth(a, BL.ASW - 3, BL.ASW + 4); TWK.visible = s > 0.02;
  if (TWK.visible) smokeStrip(TWK.geometry, [...Array(13)].map((_, k) => ({ n: 34, z: -4.8 + 0.8 * k })), 9, (q, u, v) => { const t = teAt(q.z), x = u * 13.5, [b, h] = wakeAt(a, q.z, x), k = Math.max(0, 1 - x / 1.6), wing = wc(q.z) * 0.8 * k * (1 - v * 0) ; const y = lerp(b, h, v); return [t.x + x - wing * (v * Math.cos(a * DEG)), t.y + y, q.z]; }, (u, q) => s * smooth(u, 0, 0.05) * (1 - smooth(u, 0.55, 1)) * (1 - 0.5 * Math.abs(q.z) / 5));
  // Rauchlinien darüber und darunter
  const L = []; for (const z of [-3.2, -1.6, 1.6, 3.2]) { const t = teAt(z), le = TB.localToWorld(V(wx(z), wy(z), z)); for (let j = 0; j < 11; j++) { const y0 = -3.9 + 7.9 * j / 10, P = []; for (let i = 0; i <= 74; i++) { const x = lerp(XA + 1, XE - 1, i / 74), d = x - t.x; let c, h; if (x < le.x) { const u = Math.exp((x - le.x) / 1.8); c = le.y; h = 0.12 * u; } else if (x < t.x) { const u = (x - le.x) / (t.x - le.x || 1), y = lerp(le.y, t.y, u), [b, q] = wakeAt(a, z, 0); const tp = Math.max(y + 0.1, y + (le.y - t.y) * u * smooth(1 - f, 0.05, 0.6)); c = (y + tp) / 2; h = (tp - y) / 2 + 0.12; } else { const [b, q] = wakeAt(a, z, d); c = t.y + (b + q) / 2; h = Math.max(0.04, (q - b) / 2 * lerp(0.12, 1, s)) * (1 - 0.5 * smooth(d, 7, 14)); } const r = y0 - (le.y * 0.6 + 0.1), sg = r >= 0 ? 1 : -1, off = c + sg * Math.sqrt(h * h + r * r), w = Math.exp(-(r * r) / 14); P.push(V(x, lerp(y0, off, smooth(x, le.x - 5, le.x) * w), z)); } L.push({ p: P, c: '#ffffff', a: Math.abs(z) > 2 ? 0.22 : 0.42, a1: 0.18, dash: 15 }); } }
  tubeGeo(L, TFLO.geometry);
  // Nickmoment als Bogenpfeil
  const cm = TN.cm, k = clamp(Math.abs(cm) / 0.35, 0, 1), sg = cm > 0 ? 1 : -1, A = [], on = Math.abs(cm) > 0.012; mArc.visible = mTip.visible = on;
  if (on) { const a0 = 180, a1 = 180 - sg * (18 + 55 * k), R = 7.4; for (let i = 0; i <= 30; i++) { const q = lerp(a0, a1, i / 30) * DEG - a * DEG; A.push(V(R * Math.cos(q), R * Math.sin(q), 0)); } const col = cm > 0 ? C.red : C.green; tubeGeo([{ p: A, c: col }], mArc.geometry); mTip.material.color.set(col); const e = A[30], g = A[29]; mTip.position.copy(e); mTip.quaternion.setFromUnitVectors(_up, _d.subVectors(e, g).normalize()); }
  TAILW.copy(TB.localToWorld(S.cfg === 'T' ? V(tailX + 0.2, tailY + 0.15, 1.2) : V(lowX + 0.5, lowY + 0.25, 1.6))); const t = teAt(2), [b, h] = wakeAt(a, 2, 4.2); WKP.set(t.x + 4.2, t.y + (b + h) / 2, 2);
}
const TTF = tufts(44, TB);
function tailPlace(dt) {
  tph += dt; TFLO.visible = S.flow; let id = 0; TTF.visible = S.tufts; const g = HT[S.cfg].g, wk = TN ? TN.w : 0;
  for (const sd of [1, -1]) for (let j = 0; j < 11; j++) for (let i = 0; i < 2; i++) { const z = 0.35 + 1.85 * j / 10, r = hash(id), c = lerp(1.35, 0.7, z / 2.3), x = z * tan(26) + (0.18 + 0.36 * i) * c, a = S.tA * DEG; _p.set(g.position.x + x, g.position.y + z * (S.cfg === 'T' ? -0.03 : 0.1) + 0.06, sd * z); if (wk > 0.3) { const p = Math.sin(tph * (6 + 4 * r) + r * 50), q = Math.sin(tph * (9 + 4 * r) + r * 20); _d.set(0.4 + 0.9 * p * wk, 0.35 + 0.5 * q * wk, 0.8 * q * wk); } else _d.set(Math.cos(a * 0.4), 0.06 + 0.25 * Math.sin(a * 0.4), 0.05 * Math.sin(tph * 9 + r * 30)); setTuft(TTF, id++, _p, _d, 0.3, wk > 0.3 ? '#c4001a' : '#12233c'); }
  TTF.instanceMatrix.needsUpdate = true; TTF.instanceColor.needsUpdate = true;
  const b = smooth(wk, 0.2, 0.8); TB.position.y = b ? Math.sin(tph * 33) * 0.02 * b : 0;
}
const inT = () => S.mode === 'tail';
label('Wake of the wing', 'slow, turbulent air', COL.sep, () => WKP, () => inT() && S.tA > BL.ASW, 2);
const lblTail = label('Tailplane', '', C.mag, () => TAILW, () => inT(), 1);
label('Angle-of-attack vane', 'turns into the airflow', C.mag, () => TB.localToWorld(_lv.set(-5.6, 0.25, 0.85)), () => inT() && S.view !== 'tail', 4);
label('Pitching moment', '', C.red, () => mTip.position, () => inT() && mTip.visible && S.view !== 'tail', 3);
