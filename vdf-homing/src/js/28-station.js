// Peilstation in echten Massen (m, Halter mit Massstab 0.001): Gittermast mit Peilantenne, Haus mit Empfänger. Zwei Bauarten: Doppler
// (16 senkrechte Dipole im Kreis von 3 m, einer in der Mitte) und Adcock (zwei Paare im Abstand von 0.6 m, Hilfsantenne in der Mitte).
const G0Y = THR_FT * FTK - 0.003, AH = 9;                                 // Höhe der Peilantenne über Boden (m)
const STG = group(ENV, [STN.x, G0Y, STN.z]); STG.scale.setScalar(0.001);
const AM = { or: mStd('#e4581f', { roughness: 0.5, envMapIntensity: 0.35 }), wh: mStd('#eef0f1', { roughness: 0.55, envMapIntensity: 0.3 }), al: mStd('#aeb6be', { metalness: 0.45, roughness: 0.5, envMapIntensity: 0.5 }), hut: mStd('#d9dcde', { roughness: 0.8, envMapIntensity: 0.15 }), dk: mStd('#454d56', { roughness: 0.7, envMapIntensity: 0.2 }), con: mStd('#a9aba8', { roughness: 0.95, envMapIntensity: 0.1 }) };
const boxG = (l, h, b, x, y, z) => { const g = new T.BoxGeometry(l, h, b); g.translate(x, y, z); return g; };
const cylG = (r0, r1, h, x, y, z, n) => { const g = new T.CylinderGeometry(r0, r1, h, n || 20); g.translate(x, y, z); return g; };
const stab = (a, b, r) => { const d = V(...b).sub(V(...a)), L = d.length(), g = new T.CylinderGeometry(r, r, L, 6); g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a); return g; };
// Metallgitter als Textur
function gridMat(rep, op) { const K = canvasTex(256, 256), g = K.g; g.fillStyle = `rgba(176,184,192,${op})`; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(232,237,242,.95)'; g.lineWidth = 7; for (let i = 0; i <= 256; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } K.t.wrapS = K.t.wrapT = T.RepeatWrapping; K.t.repeat.set(rep, rep); K.t.needsUpdate = true; return new T.MeshStandardMaterial({ map: K.t, roughness: 0.6, metalness: 0.3, envMapIntensity: 0.35, side: T.DoubleSide, transparent: op < 1 }); }
// Mast: vier Stiele mit Streben, Fundament, Haus, Kabel, Zaun
{ const L = [], w = h => 0.55 - 0.32 * h / (AH - 0.9), H = AH - 0.9; for (let i = 0; i < 4; i++) { const sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1; L.push(stab([sx * w(0), 0, sz * w(0)], [sx * w(H), H, sz * w(H)], 0.035)); }
  const n = 9; for (let k = 0; k < n; k++) { const h0 = H * k / n, h1 = H * (k + 1) / n, a = w(h0), b = w(h1), C0 = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const p = C0[i], q = C0[(i + 1) % 4]; L.push(stab([p[0] * a, h0, p[1] * a], [q[0] * b, h1, q[1] * b], 0.016)); L.push(stab([p[0] * b, h1, p[1] * b], [q[0] * b, h1, q[1] * b], 0.016)); } }
  mesh(mergeGeo(L), AM.al, STG); mesh(mergeGeo([boxG(1.8, 0.3, 1.8, 0, 0.12, 0), boxG(4.4, 0.2, 3.2, 5.2, 0.08, 1)]), AM.con, STG); mesh(mergeGeo([cylG(0.07, 0.09, 1.0, 0, AH - 0.5, 0, 14), cylG(0.24, 0.24, 0.06, 0, AH - 0.88, 0, 18)]), AM.al, STG);
  mesh(mergeGeo([boxG(3.6, 2.4, 2.4, 5.2, 1.3, 1), boxG(3.9, 0.14, 2.7, 5.2, 2.56, 1)]), AM.hut, STG); mesh(boxG(0.9, 1.9, 0.06, 4.6, 1.1, 2.22), AM.dk, STG); mesh(boxG(0.7, 0.5, 0.08, 6.1, 1.6, 2.22), AM.al, STG); mesh(mergeGeo([stab([0.5, 0.35, 0.2], [3.4, 0.35, 0.8], 0.05), stab([0.1, 0.35, 0.1], [0.1, AH - 1, 0.1], 0.04)]), AM.dk, STG);
  const F = [], a = 9; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const u = -a + i * a / 4; F.push(boxG(0.07, 1.5, 0.07, u + 2, 0.75, s * a), boxG(0.07, 1.5, 0.07, s * a + 2, 0.75, u)); } for (const h of [0.5, 1, 1.45]) for (const s of [-1, 1]) F.push(boxG(2 * a, 0.02, 0.02, 2, h, s * a), boxG(0.02, 0.02, 2 * a, s * a + 2, h, 0)); mesh(mergeGeo(F), AM.al, STG); }
// Dipol: zwei senkrechte Stäbe mit Speisekopf auf einem Ausleger
const DIP = () => mergeGeo([cylG(0.022, 0.022, 1.1, 0, 0, 0, 10), cylG(0.045, 0.045, 0.14, 0, 0, 0, 12)]);
const RINGG = group(STG, [0, AH, 0]), ADCG = group(STG, [0, AH, 0]), CEN = mesh(DIP(), AM.or, STG, [0, AH + 0.15, 0]);
{ const L = [], D = [], R = RING_D / 2; for (let i = 0; i < NRING; i++) { const a = i / NRING * TAU, x = Math.sin(a) * R, z = -Math.cos(a) * R, g = DIP(); g.translate(x, 0.05, z); D.push(g); L.push(stab([Math.sin(a) * 0.08, -0.35, -Math.cos(a) * 0.08], [x, 0.05, z], 0.018)); } mesh(mergeGeo(D), AM.wh, RINGG); mesh(mergeGeo(L), AM.al, RINGG); const t = new T.TorusGeometry(R * 0.62, 0.014, 6, 48); t.rotateX(Math.PI / 2); mesh(t, AM.al, RINGG, [0, -0.1, 0]);
  const M2 = [], D2 = []; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, x = Math.sin(a) * ADC_D / 2, z = -Math.cos(a) * ADC_D / 2, g = DIP(); g.translate(x, 0.05, z); D2.push(g); M2.push(stab([0, -0.3, 0], [x, 0.05, z], 0.018)); } mesh(mergeGeo(D2), AM.wh, ADCG); mesh(mergeGeo(M2), AM.al, ADCG); }
// Leuchtende Hülle über der gerade abgefragten Antenne: läuft auf die Quelle zu (grün, höhere Frequenz) oder von ihr weg (bernstein)
const glow = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.8 });
const GLO = mesh(cylG(0.075, 0.075, 1.2, 0, 0, 0, 16), glow(CWNT), STG), GPAIR = [0, 1, 2, 3].map(i => mesh(cylG(0.06, 0.06, 1.2, 0, 0, 0, 16), glow(i % 2 ? CVAR : CWNT), STG, [Math.sin(i / 4 * TAU) * ADC_D / 2, AH + 0.05, -Math.cos(i / 4 * TAU) * ADC_D / 2]));

/* ---------- Windrad (Hindernis) ---------- */
// Nabe 120 m über Boden, Rotor 126 m Durchmesser
const WT_O = OBST.turbine, WTG = group(ENV, [WT_O.x, hAt(WT_O.x, WT_O.z), WT_O.z]); WTG.scale.setScalar(0.001);
mesh(cylG(1.5, 2.7, 120, 0, 60, 0, 28), AM.wh, WTG); const NAC = group(WTG, [0, 121, 0]); mesh(boxG(12, 4.2, 4.2, 3, 0, 0), AM.wh, NAC); const ROT = group(NAC, [-4.6, 0, 0]);
{ const g = new T.SphereGeometry(2, 20, 14); g.scale(1.3, 1, 1); mesh(g, AM.wh, ROT); const pr = [[0, 1.0], [4, 1.4], [12, 2.1], [30, 1.5], [50, 0.8], [62, 0.15]], p = [], ix = [];
  for (const [r, c] of pr) p.push(-0.25 * c * 0.5, r, -c, 0.3 * c * 0.5, r, -c * 0.35, 0.25 * c * 0.3, r, c, -0.3 * c * 0.5, r, -c * 0.2); for (let i = 0; i < pr.length - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, a + 4, b, b, a + 4, b + 4); }
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); const m = mStd('#eef0f1', { side: T.DoubleSide, roughness: 0.5, envMapIntensity: 0.3 }); for (let i = 0; i < 3; i++) mesh(b, m, ROT, null, [i * TAU / 3, 0, 0]); }

// Kleine Zeichen für die anderen Peiler (Standort aus mehreren Peilungen): Mast, von weitem grösser gezeichnet
const DFM = DFS.slice(1).map(s => { const g = group(ENV, [s.x, hAt(s.x, s.z), s.z]); mesh(mergeGeo([cylG(0.012, 0.03, 0.5, 0, 0.25, 0, 10), cylG(0.13, 0.13, 0.03, 0, 0.5, 0, 24)]), AM.or, g); return g; });
const antY = () => G0Y + AH / 1000, SP = (x, y, z) => V(STN.x + x / 1000, G0Y + y / 1000, STN.z + z / 1000);
function placeStation(dt) {
  const r = S.ant === 'ring', near = S.view === 'stn', on = near && RX && RX.flag !== 'idle' && RX.flag !== 'los'; RINGG.visible = r; ADCG.visible = !r; WTG.visible = S.obst === 'turbine'; ROT.rotation.x += dt * 0.9; DFM.forEach((g, i) => { g.visible = S.fix > i + 1 && !inCab(S.view); });
  const k = Math.floor(((WT / TAU) % 1) * NRING) % NRING, a = k / NRING * TAU, R = RING_D / 2; GLO.visible = on && r; GLO.position.set(Math.sin(a) * R, AH + 0.05, -Math.cos(a) * R); if (GLO.visible) { const up = RX.d.step ? RX.d.step[k] : 0; GLO.material.color.set(Math.abs(up) < 0.35 ? '#ffffff' : up > 0 ? CWNT : CVAR); } GPAIR.forEach(g => { g.visible = on && !r; }); CEN.visible = r || S.sense;
}
