// Venturirohr aus Glas: Trichter, Engstelle, Diffusor mit Gebläse, das Raumluft durch das Rohr saugt. Wassersäulen zeigen den Unterdruck an fünf Stellen massstäblich,
// das Pitotrohr in der Engstelle zeigt den Gesamtdruck. Leuchtende Luftpakete behalten ihr Volumen: in der Engstelle werden sie dünner und länger.
const TBG = group(scene), TS = 8, TCY = 2.4, TRAY = -4.7;
const tX = x => (x - 1.3) * TS, tR = x => AU.tubeR(x, S.k) * TS;
let TB = null, TV = null;
const glassM = new T.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.1, side: T.DoubleSide, depthWrite: false });
const NTX = 90, NTA = 48, tubeMesh = new T.Mesh(new T.BufferGeometry(), glassM); tubeMesh.renderOrder = 8; TBG.add(tubeMesh);
{ const idx = []; for (let i = 0; i < NTX; i++) for (let k = 0; k < NTA; k++) { const a = i * (NTA + 1) + k, b = a + NTA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const n = (NTX + 1) * (NTA + 1); tubeMesh.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); tubeMesh.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); tubeMesh.geometry.setIndex(idx); tubeMesh.frustumCulled = false; }
// Trichter und Gebläse
const R1 = 0.25 * TS;
function lathe(pts, mat, parent, seg) { const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[1], p[0])), seg || 56); const m = mesh(g, mat, parent); m.rotation.z = -Math.PI / 2; return m; }
{ const sh = TM.shell.clone(); sh.side = T.DoubleSide; themeHooks.push(d => sh.color.set(d ? '#8793a5' : '#b4bfcc'));
  const bell = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; bell.push([-0.9 * Math.cos(a), R1 + 0.9 * (1 - Math.sin(a))]); } const b = group(TBG, [tX(0), TCY, 0]); lathe(bell, sh, b); mesh(new T.TorusGeometry(R1 + 0.9, 0.07, 10, 64), TM.navy, b, [-0.9, 0, 0], [0, Math.PI / 2, 0]);
  for (const x of [0, 2.6]) mesh(new T.TorusGeometry(R1 + 0.09, 0.13, 12, 64), TM.navy, TBG, [tX(x), TCY, 0], [0, Math.PI / 2, 0]);
  const fg = group(TBG, [tX(2.6), TCY, 0]); lathe([[0, R1], [0.7, R1 * 1.06], [2.6, R1 * 1.06]], sh, fg); mesh(new T.TorusGeometry(R1 * 1.07, 0.1, 10, 64), TM.navy, fg, [2.6, 0, 0], [0, Math.PI / 2, 0]);
  const fan = group(fg, [1.5, 0, 0]); mesh(new T.SphereGeometry(0.5, 24, 16), TM.navy, fan).scale.x = 1.5; const bl = new T.BoxGeometry(0.06, 1.45, 0.5); for (let k = 0; k < 7; k++) { const p = group(fan); p.rotation.x = k / 7 * TAU; mesh(bl, TM.steel, p, [0, 1.15, 0], [0, 0.7, 0]); } FANS.push(fan); TBG.userData.fan = fan;
  // Tisch, Stützen, Wasserwanne mit Rückwand
  mesh(new T.BoxGeometry(25, 0.35, 4.4), TM.navy, TBG, [0.6, TRAY - 0.75, -0.4]); for (const x of [-11, 12]) for (const z of [-2.2, 1.4]) mesh(new T.BoxGeometry(0.35, 12, 0.35), TM.steel, TBG, [x, TRAY - 6.7, z]);
  for (const x of [tX(0) + 0.1, tX(2.6) + 0.1]) { mesh(new T.CylinderGeometry(0.16, 0.16, TCY - R1 - TRAY + 0.6, 16), TM.steel, TBG, [x, (TCY - R1 + TRAY - 0.6) / 2, -0.4]); }
  mesh(new T.BoxGeometry(18.4, 0.06, 1.5), TM.dark, TBG, [0, TRAY - 0.52, 0]);
}
const waterM = new T.MeshStandardMaterial({ color: new T.Color('#1e8fe8'), roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.82, emissive: new T.Color('#0b4f92'), emissiveIntensity: 0.4 });
const clearM = new T.MeshStandardMaterial({ color: new T.Color('#cfe3f7'), roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: T.DoubleSide });
mesh(new T.BoxGeometry(18.2, 0.5, 1.3), waterM, TBG, [0, TRAY - 0.25, 0]); mesh(new T.BoxGeometry(18.4, 0.8, 1.5), clearM, TBG, [0, TRAY - 0.12, 0]);
// Tafel mit Teilung in Millimeter Wassersäule
{ const c = canvasTex(1840, 460), g = c.g, W = 1840, H = 460, PXU = 100; g.fillStyle = '#f4f7fb'; g.fillRect(0, 0, W, H); for (let mmv = 0; mmv <= 550; mmv += 10) { const y = H - 6 - mmv / 1000 * TS * PXU, big = mmv % 100 === 0, mid = mmv % 50 === 0; if (y < 0) break; g.fillStyle = big ? 'rgba(20,50,95,.55)' : mid ? 'rgba(20,50,95,.28)' : 'rgba(20,50,95,.12)'; g.fillRect(0, y - (big ? 1.5 : 1), W, big ? 3 : 2); if (big) { g.fillStyle = '#14325f'; g.font = `700 32px ${FONT}`; g.textAlign = 'left'; g.fillText(mmv + ' mm', 12, y - 8); g.textAlign = 'right'; g.fillText(mmv + ' mm', W - 12, y - 8); } }
  const bm = new T.MeshStandardMaterial({ map: c.t, roughness: 0.8 }); plane(18.4, 4.6, bm, TBG, [0, TRAY + 2.3 - 0.06, -0.6]); mesh(new T.BoxGeometry(18.6, 4.7, 0.08), TM.navy, TBG, [0, TRAY + 2.3 - 0.05, -0.66]); themeHooks.push(d => bm.color.set(d ? '#8fa0b8' : '#ffffff')); }
// Steigrohre: Glas, Wassersäule, Anschluss an der Rohrwand
const COLS = AU.TUBE.taps.map((x, i) => { const g = group(TBG, [tX(x), 0, 0]); return { x, g, glass: mesh(new T.CylinderGeometry(0.2, 0.2, 1, 20, 1, true), clearM, g), w: mesh(new T.CylinderGeometry(0.165, 0.165, 1, 20), waterM, g), tap: mesh(new T.CylinderGeometry(0.13, 0.2, 0.35, 16), TM.steel, g), h: 0 }; });
const PITX = 1.46, PTG = group(TBG, [tX(PITX), 0, 0]), pitM = mStd('#d6246e', { metalness: 0.5, roughness: 0.3 });
mesh(new T.CylinderGeometry(0.2, 0.2, 4.4, 20, 1, true), clearM, PTG, [0, TRAY + 2.2, 0]); mesh(new T.CylinderGeometry(0.165, 0.165, 0.12, 20), waterM, PTG, [0, TRAY + 0.04, 0]);
mesh(new T.CylinderGeometry(0.075, 0.075, TCY - TRAY - 4.3, 14), pitM, PTG, [0, (TCY + TRAY + 4.3) / 2, 0]); mesh(new T.CylinderGeometry(0.075, 0.075, 0.95, 14), pitM, PTG, [-0.45, TCY, 0], [0, 0, Math.PI / 2]); mesh(new T.CylinderGeometry(0.045, 0.045, 0.02, 14), M.dark, PTG, [-0.935, TCY, 0], [0, 0, Math.PI / 2]);
// Strömung im Rohr und ansaugende Luft
const TFL = flowTubes(2.4, 1); TFL.renderOrder = 6; TFL.material.uniforms.uB.value = 0.35; TBG.add(TFL);
// Luftpakete
const NPK = 5, PKN = 14, PKA = 28, PKV = 0.024;                                   // PKV: Volumen in m³
const pkM = new T.MeshStandardMaterial({ color: new T.Color('#ff9a1f'), emissive: new T.Color('#ff7a00'), emissiveIntensity: 0.45, transparent: true, opacity: 0.62, roughness: 0.4, side: T.DoubleSide, depthWrite: false });
const PK = [...Array(NPK)].map(() => { const g = new T.BufferGeometry(), n = (PKN + 3) * (PKA + 1), idx = []; for (let i = 0; i < PKN + 2; i++) for (let k = 0; k < PKA; k++) { const a = i * (PKA + 1) + k, b = a + PKA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(idx); const m = new T.Mesh(g, pkM); m.frustumCulled = false; m.renderOrder = 9; TBG.add(m); return m; });
const PKP = V(0, 0, 0), PKI = { len: 0, v: 0 }; let pkT = 0;
// Druck vor und hinter einem Paket (Lektion «Who speeds the air up?»)
const pushA = arrow('#e8590c', 0.09), backA = arrow('#1d6fe0', 0.09); TBG.add(pushA, backA); [pushA, backA].forEach(a => a.traverse(o => { o.renderOrder = 12; if (o.material) { o.material.transparent = true; o.material.depthTest = false; } }));
function placePackets(dt) {
  if (!TV) return; pkT += dt * S.tv / 20 * 0.098; const gap = TV.tot * 1.02 / NPK, span = gap * NPK; let best = 9;
  PK.forEach((m, j) => {
    m.visible = S.parcel; if (!S.parcel) return; const vol = ((pkT + j * gap) % span) - PKV * 0.5, x0 = TV.x(vol), x1 = TV.x(vol + PKV), p = m.geometry.attributes.position.array, q = m.geometry.attributes.normal.array; let o = 0;
    for (let i = 0; i <= PKN + 2; i++) { const cap = i === 0 || i === PKN + 2, u = clamp((i - 1) / PKN, 0, 1), x = lerp(x0, x1, u), r = cap ? 0 : tR(clamp(x, 0, AU.TUBE.L)) * 0.93; for (let k = 0; k <= PKA; k++) { const a = k / PKA * TAU, c = Math.cos(a), s = Math.sin(a); p[o] = tX(x); p[o + 1] = TCY + r * c; p[o + 2] = r * s; q[o] = cap ? (i ? 1 : -1) : 0; q[o + 1] = cap ? 0 : c; q[o + 2] = cap ? 0 : s; o += 3; } }
    m.geometry.attributes.position.needsUpdate = m.geometry.attributes.normal.needsUpdate = true;
    const xm = (x0 + x1) / 2, d = Math.abs(xm - 0.84); if (d < best) { best = d; PKP.set(tX(xm), TCY + tR(clamp(xm, 0, 2.6)), 0); PKI.j = j; PKI.x0 = x0; PKI.x1 = x1; }
  });
  // Mit Druckpfeilen nur das Paket zeigen, zu dem sie gehören
  if (S.push) PK.forEach((m, j) => { m.visible = S.parcel && j === PKI.j; });
  const on = S.parcel && S.push; pushA.visible = backA.visible = false;
  if (on) { const p = x => { const c = clamp(x, 0, 2.6), q = TB.at(c).q; return 2.6 - q / 700; }, a = clamp(PKI.x0, 0, 2.6), b = clamp(PKI.x1, 0, 2.6), La = clamp(p(a), 0.35, 2.6), Lb = clamp(p(b), 0.35, 2.6); pushA.set(V(tX(a) - La - 0.08, TCY, tR(a) * 0.5), V(1, 0, 0), La); backA.set(V(tX(b) + Lb + 0.08, TCY, tR(b) * 0.5), V(-1, 0, 0), Lb); }
}

function tubeRebuild() {
  TB = AU.tube(S.k, S.tv); TV = AU.volTable(S.k);
  const p = tubeMesh.geometry.attributes.position.array, c = tubeMesh.geometry.attributes.color.array; let o = 0; const qm = 3000;
  for (let i = 0; i <= NTX; i++) { const x = i / NTX * AU.TUBE.L, r = tR(x), col = presRGB(-3.4 * Math.min(1, TB.at(x).q / qm)); for (let k = 0; k <= NTA; k++) { const a = k / NTA * TAU; p[o] = tX(x); p[o + 1] = TCY + r * Math.cos(a); p[o + 2] = r * Math.sin(a); c[o] = col[0]; c[o + 1] = col[1]; c[o + 2] = col[2]; o += 3; } }
  tubeMesh.geometry.attributes.position.needsUpdate = tubeMesh.geometry.attributes.color.needsUpdate = true; tubeMesh.geometry.computeVertexNormals();
  COLS.forEach(q => { q.to = TB.at(q.x).h * TS; const y1 = TCY - tR(q.x); q.top = y1; q.glass.scale.y = y1 - TRAY; q.glass.position.y = (y1 + TRAY) / 2; q.tap.position.y = y1 - 0.12; });
  PTG.visible = S.pitot;
  // Stromlinien: gleicher Anteil am Volumen bleibt gleich; Lichtpunkte laufen mit der örtlichen Geschwindigkeit
  const L = [], n = 90; for (const [f, m] of [[0.12, 3], [0.42, 6], [0.72, 9], [0.93, 12]]) for (let j = 0; j < m; j++) { const a = (j + (m % 2) * 0.5) / m * TAU, P = [], tm = []; let t = 0; for (let i = 0; i <= n; i++) { const x = -0.42 + i / n * 3.05, bell = x < 0 ? 1 + 0.9 * (x / -0.42) ** 2 * 1.5 : 1, r = (x < 0 ? R1 * bell : tR(Math.min(x, 2.6))) * f, v = x < 0 ? 1 / bell ** 2 : 1 / AU.area(Math.min(x, 2.6), S.k); if (i) t += 3.05 / n / v; P.push(V(tX(x), TCY + r * Math.cos(a), r * Math.sin(a))); tm.push(t / 0.22); } L.push({ p: P, tm, c: '#ffffff', a: 0.85, a1: 0.75 }); }
  tubeGeo(L, TFL.geometry); TFL.material.uniforms.uSp.value = 1.15 * S.tv / 20;
}
function tubePlace(dt) {
  placePackets(dt);
  COLS.forEach(q => { q.h += (q.to - q.h) * (1 - Math.exp(-dt * 5)); const h = Math.max(0.05, q.h); q.w.scale.y = h; q.w.position.y = TRAY + h / 2; });
}
const front = () => camera.position.z > 0.5, _lv = V(0, 0, 0);
const inTube = () => S.mode === 'tube' && front();
const lbCol = COLS.map((q, i) => label(['Inlet', 'Contraction', 'Throat', 'Diffuser', 'Outlet'][i], '', '#1d6fe0', () => _lv.set(tX(q.x), TRAY + q.h + 0.1, 0.25), () => inTube(), [3, 6, 1, 7, 4][i]));
label('Pitot tube', 'feels the total pressure', '#d6246e', () => _lv.set(tX(PITX) - 0.6, TCY + 0.1, 0.1), () => inTube() && S.pitot, 2);
label('Total pressure', 'the water does not move', '#d6246e', () => _lv.set(tX(PITX), TRAY + 0.2, 0.25), () => inTube() && S.pitot, 5);
label('Air parcel', 'always the same volume', '#ff9a1f', () => _lv.copy(PKP), () => inTube() && S.parcel, 3);
label('Room air', 'at rest, atmospheric pressure', '#8796ab', () => _lv.set(tX(0) - 1.2, TCY + 1.2, 0), () => inTube(), 8);
label('Higher pressure', 'pushes the parcel on', '#e8590c', () => _lv.copy(pushA.position).setY(TCY + 0.3), () => inTube() && pushA.visible, 1);
label('Lower pressure', 'pushes back less', '#1d6fe0', () => _lv.copy(backA.position).setY(TCY + 0.3), () => inTube() && backA.visible, 2);
